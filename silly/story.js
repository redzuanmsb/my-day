// {name} is the character, Ali.
// The whole story lives here: edit words and sentences, then re-record the voice.
const STORY = {
"wake": {"before":"{name} wakes up in the","after":".","place":"bedroom","options":[
 {"word":"morning","icon":"🌅","also":["mourning"],"next":"breakfast","react":"Cock-a-doodle doo! Even the rooster is still yawning!"},
 {"word":"evening","icon":"🌙","next":"bath","react":"Oh no! {name} slept the whole day away!"}]},
"breakfast": {"before":"{name} eats a giant","after":".","place":"kitchen","options":[
 {"word":"pancake","icon":"🥞","also":["pancakes"],"next":"brush","react":"It is so big, {name} can use it as a blanket!"},
 {"word":"watermelon","icon":"🍉","also":["melon"],"next":"brush","react":"Slurp! Now there are seeds up {name}'s nose!"}]},
"brush": {"before":"{name} brushes teeth with a","after":".","place":"bathroom","options":[
 {"word":"banana","icon":"🍌","also":["bananas"],"next":"ride","react":"Squish, squish! What a yellow smile!"},
 {"word":"carrot","icon":"🥕","also":["carrots"],"next":"ride","react":"Crunch! Oops, {name} ate the toothbrush!"}]},
"bath": {"before":"{name} takes a bath in a tub of","after":".","place":"bathroom","options":[
 {"word":"jelly","icon":"🍮","also":["jello"],"next":"dress","react":"Wibble, wobble! {name} is stuck!"},
 {"word":"spaghetti","icon":"🍝","next":"dress","react":"Slippery noodles in both ears!"}]},
"dress": {"before":"Then {name} puts a","after":"on top of {name}'s head.","place":"bedroom","options":[
 {"word":"sock","icon":"🧦","also":["socks","sok"],"next":"ride","react":"Pee-yew! That sock is very stinky!"},
 {"word":"bucket","icon":"🪣","also":["buckets"],"next":"ride","react":"Clang! Who turned off the lights?"}]},
"ride": {"before":"{name} goes out riding a","after":".","place":"road","options":[
 {"word":"dinosaur","icon":"🦖","also":["dinosaurs"],"next":"jungle","react":"Stomp! Stomp! ROAR!"},
 {"word":"rocket","icon":"🚀","also":["rockets"],"next":"space","react":"Three, two, one, blast off!"}]},
"jungle": {"before":"In the jungle, a cheeky monkey steals {name}'s","after":".","place":"jungle","options":[
 {"word":"shoe","icon":"👟","also":["shoes"],"next":"party","react":"The monkey wears it as a phone! Hello? Hello?"},
 {"word":"nose","icon":"👃","also":["knows"],"next":"party","react":"Honk! Give that back, you silly monkey!"}]},
"space": {"before":"On the moon, {name} meets a purple","after":".","place":"moon","options":[
 {"word":"alien","icon":"👾","also":["aliens"],"next":"party","react":"Bleep bloop! It has seven tickly fingers!"},
 {"word":"cow","icon":"🐄","also":["cows"],"next":"party","react":"Moooo! A cow on the moon?"}]},
"party": {"before":"Then they all have a big","after":"party.","place":"party","options":[
 {"word":"dancing","icon":"🪩","also":["dance","dancin"],"next":"dance","react":"Turn up the music!"},
 {"word":"pizza","icon":"🍕","also":["piza"],"next":"pizza","react":"The pizza is as big as a house!"}]},
"dance": {"before":"Everyone dances like a","after":".","place":"party","options":[
 {"word":"chicken","icon":"🐔","also":["chickens"],"next":"end","react":"Bawk, bawk, ba-gawk!"},
 {"word":"penguin","icon":"🐧","also":["penguins"],"next":"end","react":"Waddle, waddle, whoops!"}]},
"pizza": {"before":"On top of the pizza there is","after":".","place":"party","options":[
 {"word":"chocolate","icon":"🍫","also":[],"next":"end","react":"Yummy! And very, very messy!"},
 {"word":"broccoli","icon":"🥦","also":["brocoli"],"next":"end","react":"The broccoli is doing a little dance!"}]},
"end": {"before":"At the end of the day, {name} feels","after":".","place":"bedroom","options":[
 {"word":"happy","icon":"😄","next":"recap","react":"Hooray! What a super silly day!"},
 {"word":"sleepy","icon":"😴","next":"recap","react":"Yaaawn. Good night, {name}."}]}
};

// This book's folders, and what is happening in each picture.
const ACT = {wake:'stretch', breakfast:'munch', brush:'scrub', bath:'splash', dress:'shake', ride:'bounce', jungle:'run', space:'float', party:'cheer', dance:'boogie', pizza:'jump', end:'wave'};
const VISITORS = ['🐢','🦆','🐝','👻','🦄','🐙','🐸','🛸'];
const BOOK = {
  id: 'silly', audio: 'audio', hints: '../audio/hints',
  draw({id, word, opt, recap}){
    if(!opt) return {};
    const icon = opt.icon;
    let front = '', worn = '', lift = 0;
    if(id === 'wake') front = emo(word === 'morning' ? '🐓' : '🦉', 285, 180, 80, 'enter hop');
    else if(id === 'brush') front = emo(icon, 200, 185, 60, 'brushing');
    else if(id === 'bath') front = '<path d="M75 185h150l-14 50H89z" fill="#fff" stroke="#7b5cd6" stroke-width="5"/>' + [95,125,155,185,205].map((x,i) => emo(icon, x, 195 - i%2*10, 34, 'hop', i*.15)).join('');
    else if(id === 'dress') worn = emo(icon, 150, 108, 62, 'enter wiggle');
    else if(id === 'ride') front = emo(icon, 170, 238, 100, 'hop'), lift = -40;
    else if(id === 'dance') front = emo(icon, 60, 195, 75, 'wiggle') + emo(icon, 285, 195, 85, 'hop') + emo(icon, 355, 195, 60, 'wiggle', .4);
    else if(id === 'pizza') front = emo('🍕', 285, 215, 130, 'enter') + [250,285,315].map((x,i) => emo(icon, x, 160 + i%2*25, 36, 'hop', i*.2)).join('');
    else if(id === 'end') front = [60,290,350].map((x,i) => emo(word === 'happy' ? '🎉' : '💤', x, 170 - i*35, 50, 'party', i*.3)).join('');
    else front = emo(icon, 290, 195, 90, 'enter party');
    // Sometimes a surprise visitor wanders past.
    if(Math.random() < .6) front += `<g class="visitor"><text x="0" y="${60 + Math.random() * 60}" font-size="40">${VISITORS[Math.random() * VISITORS.length | 0]}</text></g>`;
    return {front, worn, lift, grin: true, asleep: word === 'sleepy', act: recap ? 'cheer' : ACT[id]};
  },
};
