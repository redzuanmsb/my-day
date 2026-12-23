# My Day

Read-aloud stories for children. Say (or tap) a word, and the choice changes what happens next.

- `index.html` is the school day story; `silly/` is the silly one.
- Each story has a `story.js` (its words and pictures) and a `timings.js` (when each word is spoken, so it lights up).
- `app.js` and `app.css` are shared by both, so a fix there reaches both stories.
- The microphone needs Chrome, Edge or Safari over HTTPS. Browser speech recognition may send audio to the browser company.
- The child's place, chosen character and scenes found are kept only in their browser.
- Run locally: `python3 -m http.server`, then open http://localhost:8000

## Changing words or adding a character

1. Edit the sentence in `story.js`, or add a name to `LOOKS` in `app.js`.
2. If you changed a sentence, delete its old recordings.
3. Run `python3 tools/voice.py`. It records what is missing in the same voice and rebuilds `timings.js`. The top of the file lists what to install.
4. Listen to the new clips.

Until a line is recorded, the page reads it with the device's own voice.
