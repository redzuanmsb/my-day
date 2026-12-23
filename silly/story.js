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
