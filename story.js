// Cause and effect: every choice changes what happens next.
// who = who else is in the picture. mood = how that person feels after the choice.
const STORY = {
"wake": {"before": "{name} wakes up in the", "after": ".", "place": "bedroom", "options":[
 {"word": "morning", "icon": "🌅", "also": ["mourning", "moaning"], "next": "breakfast", "react": "Good! There is lots of time before school."},
 {"word": "evening", "icon": "🌙", "next": "late", "who": "mum", "mood": "upset", "react": "Oh no! Mum is upset because {name} woke up so late.", "also": ["even", "evenin"]}]},
"breakfast": {"before": "{name} eats", "after": "for breakfast.", "place": "kitchen", "who": "mum", "options":[
 {"word": "bread", "icon": "🍞", "also": ["bred"], "next": "travel", "mood": "happy", "react": "Yum! Now it is time to go to school."},
 {"word": "noodles", "icon": "🍜", "also": ["noodle"], "next": "travel", "mood": "happy", "react": "Slurp! Now it is time to go to school."}]},
"travel": {"before": "{name} goes to school by", "after": ".", "place": "road", "options":[
 {"word": "bus", "icon": "🚌", "next": "pencil", "react": "Beep beep! {name} is on time."},
 {"word": "dinosaur", "icon": "🦖", "also": ["dinosaurs", "dino"], "next": "dino", "react": "Stomp, stomp! That is a very big ride."}]},
"pencil": {"before": "A friend has no pencil, so {name}", "after": "the pencils.", "place": "class", "who": "friend", "options":[
 {"word": "shares", "icon": "✏️", "also": ["share", "shared", "chairs"], "next": "play", "mood": "happy", "react": "The friend smiles and says thank you."},
 {"word": "hides", "icon": "🙈", "also": ["hide", "hid"], "next": "sorry", "mood": "sad", "react": "The friend cannot draw, and feels very sad."}]},
"sorry": {"before": "{name} goes to the friend and says", "after": ".", "place": "class", "who": "friend", "options":[
 {"word": "sorry", "icon": "🤝", "next": "play", "mood": "happy", "react": "The friend smiles. They are friends again."},
 {"word": "goodbye", "icon": "👋", "also": ["bye"], "next": "help", "mood": "sad", "react": "The friend walks away. {name} goes home alone."}]},
"play": {"before": "After school, the two friends play", "after": ".", "place": "road", "who": "friend", "options":[
 {"word": "football", "icon": "⚽", "also": ["ball"], "next": "help", "mood": "happy", "react": "Goal! What a fun game. Now it is time to go home."},
 {"word": "chess", "icon": "♟️", "next": "help", "mood": "happy", "react": "What a good game. Now it is time to go home.", "also": ["chest"]}]},
"help": {"before": "At home, Mum asks for help. {name} says", "after": ".", "place": "home", "who": "mum", "options":[
 {"word": "yes", "icon": "🧺", "next": "night_good", "mood": "happy", "react": "Mum gives {name} a big hug."},
 {"word": "later", "icon": "📺", "next": "cook", "mood": "upset", "react": "Mum is too tired to cook. Now {name} has to do it!"}]},
"night_good": {"before": "It is night time. {name}", "after": ".", "place": "bedroom", "options":[
 {"word": "sleeps", "icon": "😴", "also": ["sleep", "sleeping", "slips"], "next": "recap", "react": "{name} will wake up fresh tomorrow. Good night!"},
 {"word": "plays", "icon": "🎮", "also": ["play", "place", "playing"], "next": "sleepy", "react": "{name} plays all night. The next day, {name} is very, very sleepy!"}]},
"late": {"before": "Mum says, you missed school! {name} says", "after": ".", "place": "home", "who": "mum", "options":[
 {"word": "sorry", "icon": "🙏", "next": "dinner", "mood": "happy", "react": "Mum gives a hug. Let us fix it together."},
 {"word": "why", "icon": "🤷", "next": "dream", "mood": "upset", "react": "Mum says, because you slept all day!"}]},
"dinner": {"before": "Mum cooks", "after": "for dinner.", "place": "kitchen", "who": "mum", "options":[
 {"word": "rice", "icon": "🍚", "next": "catchup", "mood": "happy", "react": "{name} eats it all up. Then {name} remembers the lesson.", "also": ["rise"]},
 {"word": "soup", "icon": "🍲", "next": "catchup", "mood": "happy", "react": "{name} eats it all up. Then {name} remembers the lesson."}]},
"catchup": {"before": "{name} missed a lesson, so {name}", "after": "for help.", "place": "home", "who": "friend", "options":[
 {"word": "calls", "icon": "📞", "also": ["call", "called", "cause"], "next": "night_late", "mood": "happy", "react": "The friend helps. Now {name} knows the lesson."},
 {"word": "waits", "icon": "⏳", "also": ["wait", "weights"], "next": "night_late", "mood": "sad", "react": "Nobody comes. {name} still does not know the lesson."}]},
"night_late": {"before": "It is night time. {name}", "after": ".", "place": "bedroom", "options":[
 {"word": "sleeps", "icon": "😴", "also": ["sleep", "sleeping", "slips"], "next": "recap", "react": "{name} will try to wake up early tomorrow. Good night!"},
 {"word": "plays", "icon": "🎮", "also": ["play", "place", "playing"], "next": "sleepy", "react": "{name} plays all night. The next day, {name} is very, very sleepy!"}]},
"dino": {"before": "The hungry dinosaur eats {name}'s", "after": ".", "place": "road", "options":[
 {"word": "shoe", "icon": "👟", "also": ["shoes", "shoo", "chew"], "next": "pencil", "react": "Now {name} hops to school on one foot!"},
 {"word": "hat", "icon": "🧢", "also": ["hats"], "next": "pencil", "react": "Burp! The dinosaur spits out a soggy hat!"}]},
"dream": {"before": "{name} says, but I dreamed about a purple", "after": ".", "place": "moon", "who": "mum", "options":[
 {"word": "cow", "icon": "🐄", "also": ["cows"], "next": "dinner", "react": "A purple cow on the moon? Mum tries not to laugh.", "mood": "happy"},
 {"word": "alien", "icon": "👾", "also": ["aliens"], "next": "dinner", "react": "A tickly alien? Mum tries not to laugh.", "mood": "happy"}]},
"cook": {"before": "{name} cooks Mum some", "after": ".", "place": "kitchen", "who": "mum", "options":[
 {"word": "spaghetti", "icon": "🍝", "also": [], "next": "night_good", "react": "The spaghetti lands on Mum's head! They both laugh.", "mood": "happy"},
 {"word": "jelly", "icon": "🍮", "also": ["jello"], "next": "night_good", "react": "Wibble, wobble! The jelly fills the whole kitchen!", "mood": "happy"}]},
"sleepy": {"before": "So sleepy! {name} brushes teeth with a", "after": ".", "place": "bathroom", "options":[
 {"word": "banana", "icon": "🍌", "also": ["bananas"], "next": "recap", "react": "Squish, squish! Next time, {name} will sleep early."},
 {"word": "carrot", "icon": "🥕", "also": ["carrots"], "next": "recap", "react": "Crunch, crunch! Next time, {name} will sleep early."}]}
};

// This book's folders, and what is happening in each picture.
const BOOK = {
  id: 'day', audio: 'audio/v2', hints: 'audio/hints',
  draw({id, word, s, opt, evening}){
    const night = id.startsWith('night'), riding = opt && id === 'travel';
    const who = opt?.who || s.who, mood = opt?.mood;
    const sad = mood === 'upset' || mood === 'sad' || (night && word === 'plays');
    return {
      who, mood, sad, place: night ? 'bedroom' : s.place,
      evening: night || (evening && id !== 'sleepy'),
      asleep: (id === 'wake' && !word) || (night && word === 'sleeps'),
      act: !opt || sad ? 'idle' : riding ? 'bounce' : 'cheer',
      dx: who ? -55 : 0, lift: riding ? -25 : 0,
      front: !opt || id === 'wake' ? '' : riding ? emo(opt.icon, 140, 232, 105, 'enter')
        : night ? emo(word === 'sleeps' ? '💤' : '🎮', 250, 130, 60, 'enter party') : emo(opt.icon, 215, 215, 55, 'enter party'),
    };
  },
};
