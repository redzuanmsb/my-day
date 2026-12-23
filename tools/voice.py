"""Record missing voice clips and work out when each word is spoken.

    python3 tools/voice.py            record what is missing, then rebuild timings.js
    python3 tools/voice.py --times    only rebuild timings.js

After editing a line in story.js, delete its old recordings and run this again.
Needs node, ffmpeg and: pip install chatterbox-tts pocketsphinx faster-whisper
New clips copy the voice of the existing ones. Listen to them before publishing.
"""
import difflib, json, re, shutil, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BOOKS = [ROOT, ROOT / 'silly']
REFERENCE = ['wake-morning', 'dinner-rice', 'travel-bus']  # clips whose voice is copied
# Words the aligner's dictionary does not know, in ARPAbet.
SOUNDS = {'sara': 'S AA R AH', 'slurp': 'S L ER P', 'doodle': 'D UW D AH L', 'cock-a-doodle': 'K AA K AH D UW D AH L',
          'wibble': 'W IH B AH L', 'pee-yew': 'P IY Y UW', 'bleep': 'B L IY P', 'bloop': 'B L UW P', 'moooo': 'M UW',
          'bawk': 'B AO K', 'ba-gawk': 'B AH G AO K', 'yaaawn': 'Y AO N', 'burp': 'B ER P', 'squish': 'S K W IH SH',
          'whoops': 'W UW P S', 'tickly': 'T IH K L IY', 'soggy': 'S AA G IY', 'stinky': 'S T IH NG K IY',
          'waddle': 'W AA D AH L', 'wobble': 'W AA B AH L', 'clang': 'K L AE NG', 'yum': 'Y AH M', 'hooray': 'HH UH R EY'}


def book_lines(book):
    """Every recording a book needs: name, words as numbered by app.js, and the text to speak."""
    js = r'''
      const fs = require('fs'), [book, app] = process.argv.slice(1);
      const names = [...fs.readFileSync(app, 'utf8').matchAll(/^  (\w+): \{skin:/gm)].map(m => m[1]);
      const {STORY, BOOK} = new Function(fs.readFileSync(book + '/story.js', 'utf8') + ';return {STORY, BOOK}')();
      const lines = {};
      for(const name of names) for(const [id, s] of Object.entries(STORY)) for(const o of [null, ...s.options]){
        const key = o ? id + '-' + o.word : id, dot = s.after === '.', [a, b] = s.options;
        const file = (s.before + s.after + (o ? o.react : '')).includes('{name}') ? name.toLowerCase() + '/' + key : key;
        const fill = t => t.replaceAll('{name}', name), after = dot ? '' : ' ' + s.after;
        lines[file] = {
          words: fill(o ? `${s.before} ${o.word}${dot ? '.' : after} ${o.react}` : `${s.before}${after} ${a.word} or ${b.word}`).split(/\s+/),
          say: fill(o ? `${s.before} ${o.word}${dot ? '.' : after} ${o.react}` : `${s.before}${dot ? '' : after.replace(/\.$/, ',')} ${a.word}, or ${b.word}?`),
        };
      }
      console.log(JSON.stringify({audio: BOOK.audio, lines}));'''
    out = json.loads(subprocess.check_output(['node', '-e', js, str(book), str(ROOT / 'app.js')]))
    return book / out['audio'], out['lines']


def hint_lines():
    block = re.search(r'const HINTS = \{(.*?)\n\};', (ROOT / 'app.js').read_text(), re.S).group(1)
    return {k: {'say': v} for k, v in re.findall(r"(\w+): '([^']*)'", block)}


def words_of(text):
    return re.findall(r"[a-z]+", text.lower().replace("'", ''))


def record(jobs):
    import torch
    from chatterbox.tts import ChatterboxTTS
    from faster_whisper import WhisperModel
    model = ChatterboxTTS.from_pretrained(device='cuda' if torch.cuda.is_available() else 'cpu')
    ears = WhisperModel('small.en', compute_type='int8')
    with tempfile.TemporaryDirectory() as tmp:
        ref, wav, best_take = f'{tmp}/ref.wav', f'{tmp}/out.wav', f'{tmp}/best.mp3'
        clips = [ROOT / f'audio/v2/ali/{k}.mp3' for k in REFERENCE]
        subprocess.run(['ffmpeg', '-v', 'error', '-y', *[a for c in clips for a in ('-i', str(c))],
                        '-filter_complex', f'concat=n={len(clips)}:v=0:a=1', ref], check=True)
        model.prepare_conditionals(ref, exaggeration=.5)
        import soundfile
        for path, text in jobs:
            best = None
            for attempt in range(4):  # the model is random: keep the take that is heard most accurately
                torch.manual_seed(attempt + 1)
                audio = model.generate(text)
                soundfile.write(wav, audio.squeeze(0).cpu().numpy(), model.sr)
                heard = ' '.join(s.text for s in ears.transcribe(wav, language='en', beam_size=5)[0])
                want, got = words_of(text), words_of(heard)
                score = difflib.SequenceMatcher(None, ''.join(want), ''.join(got)).ratio()
                if best is None or score > best[0]:
                    best = (score, heard)
                    trim = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05'
                    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af',
                                    f'{trim},areverse,{trim.replace("0.05", "0.12")},areverse,loudnorm=I=-20:TP=-2',
                                    '-ar', '24000', '-ac', '1', '-b:a', '64k', best_take], check=True)
                if score > .97:
                    break
            path.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(best_take, path)
            print(f'{"ok   " if best[0] > .9 else "CHECK"} {best[0]:.2f} {path.relative_to(ROOT)} | {text} | {best[1].strip()}', flush=True)


def align(path, words):
    """Start time, in seconds, of each word."""
    from pocketsphinx import Decoder
    d = Decoder(lm=None, loglevel='FATAL')
    for word, sounds in SOUNDS.items():
        if d.lookup_word(word) is None:
            d.add_word(word, sounds, True)
    parts, owner = [], []
    for i, word in enumerate(words):
        w = re.sub(r"[^a-z'-]", '', word.lower())
        for p in ([w] if d.lookup_word(w) else re.findall(r"[a-z']+", w)):
            if d.lookup_word(p) is None and p.endswith("'s") and d.lookup_word(p[:-2]):
                d.add_word(p, d.lookup_word(p[:-2]) + ' Z', True)
            if d.lookup_word(p) is None:
                sys.exit(f'Add "{p}" to SOUNDS in tools/voice.py')
            parts.append(p); owner.append(i)
    pcm = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(path), '-ar', '16000', '-ac', '1', '-f', 's16le', '-'])
    # A take can swallow its last word or two; time the words that are there.
    for keep in range(len(parts), len(parts) - 3, -1):
        d.set_align_text(' '.join(parts[:keep]))
        d.start_utt(); d.process_raw(pcm, full_utt=True); d.end_utt()
        spoken = [s.start_frame / 100 for s in d.seg() if s.word[0] not in '<[+'] if d.hyp() else []
        if len(spoken) == keep:
            if keep < len(parts):
                print(f'{path.relative_to(ROOT)}: did not hear the last {len(parts) - keep} word(s)')
            return [spoken[owner.index(i)] for i in range(len(words)) if owner.index(i) < keep]
    print(f'No timing for {path.relative_to(ROOT)}: words will not light up')
    return None


def main():
    books = [(b, *book_lines(b)) for b in BOOKS]
    if '--times' not in sys.argv:
        jobs = [(ROOT / f'audio/hints/{k}.mp3', l['say']) for k, l in hint_lines().items()]
        jobs += [(audio / f'{k}.mp3', l['say']) for _, audio, lines in books for k, l in lines.items()]
        jobs = [j for j in jobs if not j[0].exists()]
        # --part 1/2 records every second missing clip, so two copies can share the work.
        # Each copy needs about 5 GB of memory.
        if '--part' in sys.argv:
            n, of = map(int, sys.argv[sys.argv.index('--part') + 1].split('/'))
            return record(jobs[n - 1::of])
        if jobs:
            record(jobs)
    for book, audio, lines in books:
        times = {k: align(audio / f'{k}.mp3', l['words']) for k, l in lines.items() if (audio / f'{k}.mp3').exists()}
        rows = ',\n'.join(f'{json.dumps(k)}:{json.dumps(t, separators=(",", ":"))}' for k, t in times.items() if t)
        (book / 'timings.js').write_text('// Made by tools/voice.py: when each word starts in each recording, in seconds.\nconst TIMES = {\n' + rows + '\n};\n')
        print(book.name, len(times), 'recordings timed')


if __name__ == '__main__':
    main()
