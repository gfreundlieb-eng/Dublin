// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Seven everyday conversations: ordering a drink, buying a present, asking the way, the doctor, a hotel, lost property, the market. More than one answer can be
// right, and the talk goes on with what the player said. In Challenge some sentences are built word by word.
// A step: say = the person's line, task = what to do, de = the same in German (Easy).
//   opts: { t, re (what the person answers), set (kept for later lines), stay (good, but ask again), no (why it does not work) }
//   nice: a friendly answer; step.if(v) = only when it is true, so that friendly words open other ways (v.nice counts them). gift: what they bring.
//   build + wrong: one sentence; Easy chooses it, Challenge puts its words in order. sum: a price to work out. map: a way to choose.
import { levelOf } from './levels.js';
import { rng } from './math.js';

const eur = n => '€' + n.toFixed(2);
export const CHATS = [
  { id: 'cafe', icon: '☕', title: 'A hot drink', who: 'Ciara', body: 'f', face: '👩', stall: 1, where: 'at the hot chocolate stall in Grafton Street', look: { top: 'jacket', topCol: '#2f6b45', hair: 'buns', hairCol: '#7a3b1e', skin: '#f3d1b8', hat: 'santa' },
    keep: [['Could I have …, please?', 'Könnte ich bitte … haben?'], ["I'd like …, please.", 'Ich hätte gern …, bitte.'], ["That's all, thank you.", 'Das ist alles, danke.'], ['To take away, please.', 'Zum Mitnehmen, bitte.']],
    steps: [
      { say: 'Hiya! What can I get you?', task: 'Order a hot drink. Be polite.', de: 'Bestelle höflich ein heißes Getränk.', opts: [
        { t: 'Could I have a hot chocolate, please?', re: 'One hot chocolate, no problem.', set: { drink: 'hot chocolate', a: 4.2 } },
        { t: "I'd like a cup of tea, please.", re: 'A cup of tea, lovely.', set: { drink: 'cup of tea', a: 3.2 } },
        { t: 'I become a tea, please.', no: '“Become” means “werden”. Say “Could I have …?” or “I\'d like …”.' },
        { t: 'Give me a hot chocolate!', no: 'Ciara raises her eyebrows. That is an order, not a polite question.' }] },
      { say: 'Would you like a mince pie, too? They are still warm.', task: 'You don\'t know mince pies. Ask what is in them.', de: 'Du kennst „mince pies“ nicht. Frage, was drin ist.', build: "What's in a mince pie?", wrong: ['What is a mince pie in?', 'What stands in a mince pie?'], why: 'You want to know what is inside: What is in …?', re: "Dried fruit and spices. No meat! They're sweet, and we eat them at Christmas." },
      { say: 'So, would you like one?', task: 'Yes or no? You decide.', de: 'Ja oder nein? Du entscheidest.', opts: [
        { t: "Yes, please. I'll have one.", re: 'Good choice!', set: { pie: ' and one mince pie', b: 2.5 } },
        { t: "No, thank you. That's all.", re: 'No problem at all.', set: { pie: '', b: 0 } },
        { t: 'No.', no: 'Only “no” sounds rude in English. Add something friendly.' },
        { t: 'Yes, I will one.', no: '“I will” is not “ich will”. Say “I\'d like one” or “I\'ll have one”.' }] },
      { say: 'Is that for here or to take away?', task: 'Tell her where you want to drink it.', de: 'Sage ihr, wo du es trinken möchtest.', opts: [
        { t: 'To take away, please.', re: 'Then you need a lid. There you go.' },
        { t: 'For here, please.', re: 'Lovely. You can stand under the roof, out of the rain.' },
        { t: 'I go away.', no: 'That means: “Ich gehe weg.” Look at the words Ciara used.' }] },
      { say: "One {drink}{pie}. That's {sum}, please.", task: 'You give her a ten-euro note. How much do you get back?', de: 'Du gibst ihr einen Zehn-Euro-Schein. Wie viel bekommst du zurück?', sum: v => 10 - v.a - v.b, off: [1, -0.5], re: 'That\'s right! And here is your change.' },
      { say: 'Here you are! Careful, it\'s hot.', task: 'Thank her and say goodbye.', de: 'Bedanke dich und verabschiede dich.', opts: [
        { t: 'Thanks a million! Bye!', re: "You're welcome! Bye, love!" },
        { t: 'Thank you! Have a nice evening!', re: 'You too! Mind yourself!' },
        { t: 'Please! Bye!', no: '“Please” is for asking. When you get something, you say “thank you”.' }] },
    ] },
  { id: 'shop', icon: '🎁', title: 'A present', who: 'Declan', body: 'm', face: '👨', stall: 2, where: 'at the Christmas gifts stall in Grafton Street', look: { top: 'long', topCol: '#28509c', hair: 'parted', hairCol: '#3a2a1e', skin: '#e8b896', hat: 'beanie', hatCol: '#a51d24', beard: true },
    keep: [["I'm looking for …", 'Ich suche …'], ["I'm just looking, thanks.", 'Ich schaue mich nur um, danke.'], ['Do you have it in another colour?', 'Haben Sie das in einer anderen Farbe?'], ['How much is it?', 'Wie viel kostet es?'], ['Can I pay by card, please?', 'Kann ich bitte mit Karte zahlen?']],
    steps: [
      { say: "How's it going? Can I help you?", task: 'You need a present for somebody in your family.', de: 'Du brauchst ein Geschenk für jemanden aus deiner Familie.', opts: [
        { t: "Yes, please. I'm looking for a present for my sister.", re: 'For your sister? Let me think …', set: { who: 'sister', she: 'she', doesnt: "doesn't" } },
        { t: "Yes, please. I'm looking for a present for my grandparents.", re: 'For your grandparents? How nice of you!', set: { who: 'grandparents', she: 'they', doesnt: "don't" } },
        { t: "I'm just looking, thanks.", stay: 1, re: 'Of course, take your time! … Have you found something?' },
        { t: 'Yes, I search a present for my sister.', no: 'In a shop you are “looking for” something: I\'m looking for …' }] },
      { say: 'I have woolly hats and these lovely candles. Everything is made in Ireland.', task: 'Choose a present.', de: 'Suche ein Geschenk aus.', opts: [
        { t: 'The hat looks warm. I like it.', re: "It is! It's real Irish wool.", set: { item: 'hat', c1: 'green', c2: 'blue', price: 18 } },
        { t: 'The candle is beautiful. I like it.', re: 'It smells of apples. Here, try it!', set: { item: 'candle', c1: 'white', c2: 'yellow', price: 14 } },
        { t: 'The hat likes me.', no: 'You like the hat. The hat can\'t like you! I like …' }] },
      { say: 'This {item} is red.', task: 'You don\'t want a red one. Ask for another colour.', de: 'Du möchtest keine rote Farbe. Frage nach einer anderen.', build: 'Do you have it in another colour?', wrong: ['Do you has it in another colour?', 'You have it in a other colour?'], why: 'A question in the present: Do you have …? And: another colour.', re: 'I do! I have it in {c1} or {c2}.' },
      { say: 'Which one would you like?', task: 'Choose a colour.', de: 'Wähle eine Farbe.', opts: [
        { t: 'The {c1} one, please.', re: 'The {c1} one. Your {who} will love it.', set: { col: 'c1' } },
        { t: "I'd like the {c2} one, please.", re: 'The {c2} one. Good choice!', set: { col: 'c2' } },
        { t: 'I will the {c1}, please.', no: '“I will” is not “ich will”. Say “I\'d like the {c1} one”.' }] },
      { say: 'Anything else you want to know?', task: 'Ask for the price.', de: 'Frage nach dem Preis.', build: 'How much is it?', wrong: ['How much costs it?', 'How many is it?'], why: 'The question for a price is “How much is …?”', re: "It's {price} euro. And the paper is free!" },
      { say: 'Cash or card?', task: 'Tell him how you want to pay.', de: 'Sage ihm, wie du bezahlen möchtest.', opts: [
        { t: 'Can I pay by card, please?', re: 'You can, of course. Just tap here.' },
        { t: "I'll pay cash. Here you are.", re: "That's perfect, thanks." },
        { t: 'I pay with the map.', no: 'A map shows you the way. For your bank card say “by card”.' }] },
      { say: "And here's your receipt. Keep it! If your {who} {doesnt} like the {item}, {she} can bring it back before the seventh of January.", task: 'What can you do with the receipt?', de: 'Was kannst du mit dem „receipt“ machen?', opts: [
        { t: 'You can bring the present back.', re: 'Exactly! Happy Christmas!' },
        { t: 'You can get a second present for free.', no: 'Listen again: what can your {who} do if {she} {doesnt} like it?' },
        { t: 'You can cook something with it.', no: 'You mean a “recipe” (Rezept). A “receipt” is the paper you get when you pay.' }] },
    ] },
  { id: 'way', icon: '🧭', title: 'Asking the way', who: 'Mr Kavanagh', body: 'm', face: '👴', pos: [10, 44], where: 'in Westmoreland Street, near the river', look: { top: 'coat', topCol: '#4a4238', hair: 'buzz', hairCol: '#c9c6be', skin: '#efc9ae', hat: 'cap', hatCol: '#5a4a38', beard: true },
    keep: [['Excuse me, can you tell me the way to …?', 'Entschuldigung, können Sie mir den Weg zu … sagen?'], ['Go straight on.', 'Gehen Sie geradeaus.'], ["It's on your left.", 'Es ist auf der linken Seite.'], ['How far is it?', 'Wie weit ist es?'], ['Could you say that again, please?', 'Könnten Sie das bitte noch einmal sagen?']],
    steps: [
      { say: 'Good evening! Terrible weather, isn\'t it?', task: 'Many Irish people like to talk about the weather. Say something friendly.', de: 'Viele Iren reden gern über das Wetter. Antworte freundlich.', opts: [
        { t: 'Yes, it is! Is it always so rainy here?', re: 'Ah, no. Sometimes we get wind as well!' },
        { t: 'It is, but Dublin looks lovely in the rain.', re: "That's a nice way to see it!" },
        { t: 'I know. Goodbye.', no: 'That ends the talk. But you still need his help!' }] },
      { say: 'Are you all right there? You look a bit lost.', task: 'Ask him the way to Trinity College.', de: 'Frage ihn nach dem Weg zum Trinity College.', build: 'Can you tell me the way to Trinity College, please?', wrong: ['Can you say me the way to Trinity College, please?', 'Where goes it to Trinity College, please?'], why: 'You tell somebody something: Can you tell me …?', re: 'Trinity? No bother!' },
      { say: "You're in Westmoreland Street now. Turn your back to the river and go straight on to the end of the street. Then you'll see the college on your left.", task: 'You are at the black dot. Where is Trinity College?', de: 'Du stehst am schwarzen Punkt. Wo ist das Trinity College?', map: 'B', no: { A: 'That is on the other side of the river. Turn your back to the river!', C: 'That is on your right. Which side did he say?' }, re: "That's it! You can't miss it." },
      { say: 'Do you have any other questions?', task: 'Ask how long the way is.', de: 'Frage, wie weit es ist.', build: 'How far is it from here?', wrong: ['How long is it to here?', 'How wide is it from here?'], why: 'Distance: How far …? (“Wide” means “breit”.)', re: "Only five minutes on foot. You don't need a bus." },
      { say: "So, tell me: where do you have to go?", task: 'Say it in your own words, so that he knows you understood.', de: 'Wiederhole den Weg, damit er weiß, dass du ihn verstanden hast.', opts: [
        { t: "I go straight on, and at the end it's on the left.", re: "Perfect! You'll find it." },
        { t: 'Could you say that again, please?', stay: 1, re: 'Of course! Straight on to the end of the street. Then it is on your left.' },
        { t: "I go over the bridge, and then it's on the right.", no: 'Oh no! Then you are in O\'Connell Street. Think of the map.' }] },
      { say: 'Off you go, then. Enjoy Trinity!', task: 'Thank him.', de: 'Bedanke dich.', opts: [
        { t: 'Thank you for your help. Goodbye!', re: 'Not at all! Bye now!' },
        { t: "Thanks a million. You've been very kind!", re: "You're welcome! Safe home!" },
        { t: 'Thank you for the help me.', no: 'After “thank you for” use a noun: your help. Or: helping me.' }] },
    ] },
  { id: 'doctor', icon: '🩺', title: 'At the doctor\'s', who: 'Dr Nolan', body: 'f', face: '👩‍⚕️', pos: [-34, -64], where: 'at the first-aid point in O\'Connell Street', gift: 'Dr Nolan gives you a warm cup of tea and a sticker: “I was brave!”', look: { top: 'coat', topCol: '#f1efe9', shirtCol: '#6fb7e6', hair: 'buns', hairCol: '#2a1a12', skin: '#8d5a3a', hat: 'none' },
    keep: [['I don\'t feel well.', 'Mir geht es nicht gut.'], ['My throat hurts.', 'Mein Hals tut weh.'], ['I\'ve had it since yesterday.', 'Ich habe das seit gestern.'], ['Get well soon!', 'Gute Besserung!'], ['Should I stay in bed?', 'Soll ich im Bett bleiben?']],
    steps: [
      { say: 'Hello, come in out of the rain. How are you today?', task: 'You feel ill. Tell her.', de: 'Du fühlst dich krank. Sag es ihr.', opts: [
        { t: "Hello, Doctor. I'm afraid I don't feel well.", re: 'Oh dear, you poor thing. Sit down here.', nice: 1 },
        { t: "I'm ill.", re: 'I see. Sit down, please.' },
        { t: 'I feel me bad.', no: 'In English you “feel ill” or “don\'t feel well”, without “me”.' }] },
      { say: "What's the matter with you?", task: 'Choose what is wrong.', de: 'Wähle aus, was dir fehlt.', opts: [
        { t: 'My throat hurts and I have a cough.', re: 'Open your mouth, please, and say “Aah”. Yes, it is very red.', set: { ill: 'throat', cure: 'warm tea with honey' } },
        { t: 'I have a terrible headache.', re: 'Look at my finger, please. Good. I think you are just tired.', set: { ill: 'head', cure: 'a big glass of water' } },
        { t: 'I have head pains in my head.', no: 'One word is enough: “I have a headache.”' }] },
      { say: 'How long have you had this?', task: 'It began yesterday. Choose the right sentence.', de: 'Es hat gestern angefangen.', build: "I've had it since yesterday.", wrong: ['I have it since yesterday.', "I've had it for yesterday."], why: 'It began in the past and is not over: “I\'ve had it”. And “since” for the moment when it began.', re: 'Only since yesterday? That is good news.' },
      { say: "I don't think it is serious. You should drink {cure}, and you shouldn't run around in the rain.", task: 'What did she tell you?', de: 'Was hat sie dir geraten?', opts: [
        { t: 'I should drink something and stay dry.', re: 'Exactly!' },
        { t: 'I should run home in the rain.', no: 'Listen again: “You shouldn\'t run around in the rain.”' },
        { t: 'It is very serious.', no: 'She doesn\'t think it is serious. So it is not so bad.' }] },
      { say: 'There are a lot of people waiting today …', task: 'She looks tired. Do you want to say something nice?', de: 'Sie sieht müde aus. Möchtest du etwas Nettes sagen?', opts: [
        { t: 'You must be tired. Thank you for taking the time.', re: 'Oh, how kind! Nobody has said that to me all day.', nice: 1 },
        { t: 'Can I go now?', re: 'Yes, you can.' },
        { t: 'You look terrible.', no: 'That is not nice at all! Say that she “must be tired”.' }] },
      { if: v => v.nice > 1, say: "You know what? I was going to have a break. Would you like a cup of tea with me? Tell me: what do you like best about Dublin?", task: 'Your friendly words have opened this part! Answer her.', de: 'Deine freundlichen Worte haben diesen Teil geöffnet! Antworte ihr.', opts: [
        { t: 'The people! Everybody is so friendly.', re: "Ah, stop! You'll make me cry. Here is your tea." },
        { t: 'The music in the pubs.', re: 'Me too! I play the tin whistle myself.' },
        { t: 'I like the best Dublin.', no: 'Put it like this: “What I like best is …” or just “The music!”' }] },
      { say: 'Off you go now. Get well soon!', task: 'Say goodbye.', de: 'Verabschiede dich.', opts: [
        { t: "Thank you, Doctor. I feel better already!", re: "That's the spirit! Mind yourself." },
        { t: 'Thanks. Goodbye!', re: 'Bye now!' },
        { t: 'You too!', no: 'She is not ill! “Get well soon” is only for people who are ill.' }] },
    ] },
  { id: 'hotel', icon: '🛎️', title: 'A room for the night', who: 'Mr Fitzgerald', body: 'm', face: '🤵', pos: [44, 346], where: 'in front of the hotel at St Stephen\'s Green', gift: 'You get the room with the best view, for the same price!', look: { top: 'coat', topCol: '#5a1524', shirtCol: '#f1efe9', hair: 'parted', hairCol: '#6b6b6b', skin: '#e8b896', hat: 'cap', hatCol: '#5a1524' },
    keep: [['I have a booking.', 'Ich habe reserviert.'], ['Could you check again, please?', 'Könnten Sie bitte noch einmal nachsehen?'], ["What time is breakfast?", 'Wann gibt es Frühstück?'], ["I'm sorry to bother you, but …", 'Entschuldigen Sie die Störung, aber …'], ['The shower doesn\'t work.', 'Die Dusche funktioniert nicht.']],
    steps: [
      { say: 'Good evening and welcome. Do you have a booking?', task: 'You booked a room for two nights.', de: 'Du hast ein Zimmer für zwei Nächte reserviert.', opts: [
        { t: 'Good evening! Yes, I have a booking for two nights.', re: 'Very good. Let me see …', nice: 1 },
        { t: 'Yes. Two nights.', re: 'One moment.' },
        { t: 'Yes, I have ordered a room.', no: 'You order food. A room you “book”: I have a booking.' }] },
      { say: "I'm terribly sorry, but I can't find your name on my list.", task: 'Stay friendly or get angry? It matters what you say now!', de: 'Bleibst du freundlich oder wirst du sauer? Das hat jetzt Folgen!', opts: [
        { t: 'Oh, no problem. Could you check again, please?', re: 'Of course. You are very patient, thank you.', nice: 1 },
        { t: 'What? I want to speak to the manager!', re: 'I am the manager. … Hm. I will look again.' },
        { t: 'You must search my name!', no: '“You must” sounds like an order. Ask: “Could you check again, please?”' }] },
      { say: 'How do you spell your surname?', task: 'What does he want to know?', de: 'Was möchte er wissen?', opts: [
        { t: 'The letters of my family name, one after the other.', re: 'Exactly. Ah, here it is! It was under the wrong letter.' },
        { t: 'If I can play a game.', no: 'That would be “play”. “Spell” means: say the letters of a word.' },
        { t: 'My first name.', no: 'Your surname is your family name.' }] },
      { if: v => v.nice > 1, say: "You were so patient with me. The best room is still free: on the top floor, with a view of the park. Would you like it for the same price?", task: 'Being friendly pays off! Say yes.', de: 'Freundlich sein lohnt sich! Sag Ja.', opts: [
        { t: "That would be lovely! Thank you very much.", re: 'The pleasure is mine.' },
        { t: "Really? That's so kind of you!", re: 'You are welcome. You can even see the lake.' },
        { t: 'Yes, I become it.', no: '“Become” means “werden”. Say “I\'ll take it” or “That would be lovely”.' }] },
      { if: v => !(v.nice > 1), say: 'Your room is on the ground floor, beside the kitchen. It is a bit noisy, I am afraid.', task: 'That is not great. What do you say?', de: 'Das ist nicht toll. Was sagst du?', opts: [
        { t: "All right. It's only for two nights.", re: 'Thank you for understanding.' },
        { t: 'Is there a quieter room, please?', re: 'I am sorry, not tonight. Maybe tomorrow.' },
        { t: 'Your hotel is bad!', no: 'This will not help you. Ask politely for a quieter room.' }] },
      { say: 'Do you have any questions?', task: 'Ask when you can have breakfast.', de: 'Frage, wann es Frühstück gibt.', build: 'What time is breakfast?', wrong: ['When gives it breakfast?', 'How late is breakfast?'], why: 'There is no “it gives” in English. Ask: What time is …?', re: 'From seven to ten. You have to try our brown bread!' },
      { say: "Breakfast is from seven to ten. Check-out is at eleven, but you can leave your bags here until the evening.", task: 'It is your last day. It is twelve o\'clock. What is right?', de: 'Es ist dein letzter Tag, zwölf Uhr. Was stimmt?', opts: [
        { t: "I have to be out of my room, but my bags can stay.", re: 'That is right.' },
        { t: 'I can still have breakfast.', no: 'Breakfast is over at ten.' },
        { t: 'I have to take my bags with me.', no: 'No, you can leave them there until the evening.' }] },
      { say: 'Here is your key. Have a lovely stay!', task: 'Answer politely.', de: 'Antworte höflich.', opts: [
        { t: 'Thank you! Have a nice evening.', re: 'The same to you!' },
        { t: "Thanks, I'm sure I will!", re: 'I am glad to hear that. Good night!' },
        { t: 'Please.', no: 'When somebody gives you something, say “Thank you”.' }] },
    ] },
  { id: 'lost', icon: '🧳', title: 'Lost property', who: 'Mrs Byrne', body: 'f', face: '👵', pos: [-14, 232], where: 'at the lost property desk near the Trinity tram stop', gift: 'Mrs Byrne finds your bag at once, and there is a chocolate bar in it that was not there before!', look: { top: 'jacket', topCol: '#4a2f6b', hair: 'buns', hairCol: '#c9c6be', skin: '#f3d1b8', hat: 'none', scarf: '#e3b23c' },
    keep: [["I've lost my bag.", 'Ich habe meine Tasche verloren.'], ['I left it on the tram.', 'Ich habe sie in der Bahn liegen lassen.'], ["It's made of leather.", 'Sie ist aus Leder.'], ['It belongs to me.', 'Sie gehört mir.'], ['Has anybody found it?', 'Hat sie jemand gefunden?']],
    steps: [
      { say: 'Next, please! What is it now?', task: 'She has had a long day. What do you say?', de: 'Sie hatte einen langen Tag. Was sagst du?', opts: [
        { t: "Hello! I'm sorry to bother you, but I've lost my bag.", re: 'Oh, you don\'t bother me, love. That is why I am here.', nice: 1 },
        { t: "I've lost my bag.", re: 'You and everybody else today.' },
        { t: 'Give me my bag!', no: 'She doesn\'t have it yet, and that is an order. Be polite!' }] },
      { say: 'Where did you lose it?', task: 'You forgot it on the tram.', de: 'Du hast sie in der Bahn vergessen.', build: 'I left it on the tram.', wrong: ['I have left it in the tram yesterday.', 'I forgot it lying in the tram.'], why: 'With a place you use “leave”: I left it on the tram.', re: 'On the tram. Of course. It is always the tram.' },
      { say: 'What does it look like?', task: 'Describe your bag.', de: 'Beschreibe deine Tasche.', opts: [
        { t: "It's a small brown bag, made of leather.", re: 'Small, brown, leather. I am writing that down.', set: { bag: 'small brown', other: 'big blue' } },
        { t: "It's a big blue bag with a white star on it.", re: 'Big, blue, with a star. I am writing that down.', set: { bag: 'big blue', other: 'small brown' } },
        { t: 'It looks like good.', no: 'She wants to know the size and the colour: “It\'s a small brown bag.”' }] },
      { say: 'I have so many bags here. Look at these shelves! And I am all alone today.', task: 'How do you react?', de: 'Wie reagierst du?', opts: [
        { t: 'Take your time. Can I help you to look for it?', re: 'Would you? You are an angel!', nice: 1 },
        { t: 'I\'ll wait.', re: 'Then wait there, please.' },
        { t: 'Hurry up!', no: 'That is really rude. Try “Take your time.”' }] },
      { if: v => v.nice > 1, say: 'You look on the left, and I look on the right. … Did you find anything?', task: 'You see your bag on the top shelf. Tell her.', de: 'Du siehst deine Tasche ganz oben im Regal. Sag es ihr.', opts: [
        { t: "Yes! It's up there, on the top shelf.", re: 'Well done! That was quick.' },
        { t: "I think that's mine, behind the umbrella.", re: 'So it is! You have good eyes.' },
        { t: 'There over is it.', no: '“Da drüben ist sie” is “It\'s over there”.' }] },
      { if: v => !(v.nice > 1), say: 'Hm. I have a {other} bag. Is that the one?', task: 'That is not your bag! Tell her.', de: 'Das ist nicht deine Tasche! Sag es ihr.', opts: [
        { t: "No, I'm afraid that isn't mine. Mine is {bag}.", re: 'Oh. Then I must look again. … Here!' },
        { t: "That one doesn't belong to me.", re: 'No? Then it must be this one here. … Yes!' },
        { t: 'It doesn\'t hear to me.', no: '“Gehören” is “belong to”: It doesn\'t belong to me.' }] },
      { say: 'Before I give it to you: what is in the bag?', task: 'Why does she ask you that?', de: 'Warum fragt sie das?', opts: [
        { t: 'She wants to be sure that the bag is mine.', re: 'Correct! A camera, a book and a banana. It is yours.' },
        { t: 'She is hungry.', no: 'Maybe! But that is not the reason. Think of people who are not honest.' },
        { t: 'She wants to buy it.', no: 'No. How can she know that the bag really belongs to you?' }] },
      { say: 'There you are. And look after it!', task: 'Thank her.', de: 'Bedanke dich.', opts: [
        { t: "Thank you so much! You've saved my day.", re: 'Ah, go on! Safe home, love.' },
        { t: "I will. Thanks for your help!", re: 'You are welcome!' },
        { t: 'Thank you, I will look for it.', no: '“Look for” is “suchen”. “Look after” is “aufpassen auf”: I\'ll look after it.' }] },
    ] },
  { id: 'market', icon: '🍎', title: 'At the market', who: 'Bernie', body: 'f', face: '👵', stall: 5, where: 'at the first fruit stall in Moore Street', look: { top: 'jacket', topCol: '#1c4a86', shirtCol: '#e9d9c0', hair: 'buns', hairCol: '#c9c6be', skin: '#efc9ae', hat: 'beanie', hatCol: '#b3262e' },
    keep: [['How much are the apples?', 'Was kosten die Äpfel?'], ["I'll take six, please.", 'Ich nehme sechs, bitte.'], ['Are they sweet?', 'Sind sie süß?'], ["That's a bit too much.", 'Das ist ein bisschen zu viel.'], ['Could I have a bag, please?', 'Könnte ich bitte eine Tüte haben?']],
    steps: [
      { say: 'Apples! Lovely Irish apples! What are you looking for, love?', task: 'You need fruit for your friends at the hostel.', de: 'Du brauchst Obst für deine Freunde im Hostel.', opts: [
        { t: "I'm looking for some fruit for my friends.", re: 'Then you came to the right place!' },
        { t: 'I need something healthy, please.', re: 'Healthy? Everything here is healthy, love!' },
        { t: 'I look some fruits.', no: 'You are “looking for” something. And “fruit” has no -s here: some fruit.' }] },
      { say: 'The apples and the oranges came in this morning. Which would you like?', task: 'Choose one of them.', de: 'Suche dir etwas aus.', opts: [
        { t: "I'd like some apples, please.", re: 'Good choice. They are from County Meath.', set: { fruit: 'apples', it: 'apple', n: 'six', price: 2 } },
        { t: 'The oranges look nice. Are they sweet?', re: 'Sweet? Like honey!', set: { fruit: 'oranges', it: 'orange', n: 'five', price: 2 } },
        { t: 'I become the apples.', no: '“Become” means “werden”. Say “I\'d like …” or “I\'ll take …”.' }] },
      { say: 'Here, feel this {it}. Lovely, isn\'t it?', task: 'Ask for the price of the {fruit}.', de: 'Frage nach dem Preis.', opts: [
        { t: 'How much are the {fruit}?', re: "They're {n} for two euro. You won't find better ones in Dublin!" },
        { t: 'How much is the {fruit}?', no: 'There is more than one: How much are the {fruit}?' },
        { t: 'How many are the {fruit}?', no: '“How many” asks for a number. For the price you say “How much …?”' }] },
      { say: 'And look at my strawberries. Six euro a box!', task: 'That is a lot of money. Say so in a friendly way.', de: 'Das ist viel Geld. Sage es freundlich.', build: "That's a bit too much for me.", wrong: ['That is a bit to many for me.', "That's me too much a bit."], why: '“Too much” means “zu viel”. “A bit” makes it friendlier.', re: "Fair enough! Strawberries in December, that's madness. All right, for you: four euro." },
      { say: 'So, will you take a box?', task: 'Yes or no? You decide.', de: 'Ja oder nein? Du entscheidest.', opts: [
        { t: "Go on, then. I'll take one.", re: "You're a star! Your friends will love you.", set: { box: ' and a box of strawberries', b: 4 } },
        { t: 'No, thank you. Just the {fruit}, please.', re: "No bother, love. Maybe in June, when they're Irish.", set: { box: '', b: 0 } },
        { t: 'No, they are too expensive and bad!', no: 'Ouch! Bernie is proud of her fruit. Say no in a friendly way.' }] },
      { say: "That's {n} {fruit}{box}. What does that make?", task: 'You give her a ten-euro note. How much do you get back?', de: 'Du gibst ihr einen Zehn-Euro-Schein. Wie viel bekommst du zurück?', sum: v => 10 - v.price - v.b, off: [2, -1], re: "You're quick! Here's your change." },
      { say: 'My granny sold apples in this street, and her mother did, too. Mind yourself now!', task: 'Say something nice and say goodbye.', de: 'Sage etwas Nettes und verabschiede dich.', opts: [
        { t: 'What a lovely story! Thank you. Bye!', re: 'Bye, love! Come back and see me!' },
        { t: 'That is a long time! Have a nice day!', re: 'It is! You too, pet. Safe home!' },
        { t: 'I am not interested. Bye.', no: 'That sounds rude. She has just told you something about her family.' }] },
    ] },
];
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (m, k) => k === 'sum' ? eur(v.a + v.b) : v[k] ?? '');
/** The way as a small drawing: north is up, the player looks away from the river. */
const MAP = `<svg viewBox="0 0 320 190" role="img" aria-label="Map: A is over the river, B is on the left at the end of the street, C is on the right"><rect width="320" height="190" rx="12" fill="#e9e2d0"/><rect y="38" width="320" height="26" fill="#8fb9cf"/><g stroke="#fff" stroke-linecap="butt"><path d="M160 0V148" stroke-width="26"/><path d="M0 154H320" stroke-width="28"/></g><g font-family="inherit" font-size="11" font-weight="800" fill="#4a554f"><text x="12" y="55">River Liffey</text><text x="180" y="106">Westmoreland Street</text></g><circle cx="160" cy="84" r="7" fill="#1d2421"/><path d="M160 96v22m-6-7 6 8 6-8" stroke="#1d2421" stroke-width="3" fill="none"/>${[['A', 205, 20], ['B', 214, 154], ['C', 90, 154]].map(([k, x, y]) => `<g data-m="${k}" class="mp3" tabindex="0" role="button" aria-label="${k}"><circle cx="${x}" cy="${y}" r="16"/><text x="${x}" y="${y + 6}" text-anchor="middle">${k}</text></g>`).join('')}</svg>`;

export class Chats {
  /** ui: the helpers of game.js; ui.S() = the saved game. */
  constructor(ui) { this.ui = ui; }
  done(id) { return !!this.ui.S().chats?.[id]; }
  start(c) { this.run = { c, i: 0, v: { nice: 0 }, first: 0, n: 0, log: [] }; this.step(); }
  /** The next step that fits what was said so far. */
  after(i) { const { c, v } = this.run; do i++; while (c.steps[i]?.if && !c.steps[i].if(v)); return i; }
  step(again = '') {
    const { S, openModal, head, esc, answers, canSpeak, say, sound } = this.ui, r = this.run, { c, i, v } = r, s = c.steps[i], easy = levelOf(S()) === 'easy', hear = canSpeak() && !s.mute, line = again || fill(s.say, v), veil = hear && !easy;
    const build = s.build && !easy, list = s.opts ? s.opts.map(o => fill(o.t, v)) : s.build ? [s.build, ...s.wrong] : s.sum ? [s.sum(v), ...s.off.map(d => s.sum(v) + d)].map(eur) : [], last = i + 1 === c.steps.length, special = !!s.if && v.nice > 1, before = r.log.slice(-2);
    openModal(`${head(c.icon, c.who, c.where)}<div class="body"><div class="prog"><i style="width:${i / c.steps.length * 100}%"></i></div>${special ? '<div class="stamp">💛 Friendly words open doors!</div>' : ''}<div class="duo"><div>
      ${before.map(([me, t]) => `<div class="was${me ? ' me' : ''}">${esc(t)}</div>`).join('')}
      <div class="tour"><div class="av">${c.face}</div><div class="bubble ${veil ? 'veil' : ''}"><span>“${esc(line)}”</span></div></div>
      ${hear ? `<div class="say"><button data-l="1">🔊 Listen again</button><button data-l="0">🐢 Slowly</button>${veil ? '<button id="show">👁 Show the text</button>' : ''}</div>` : ''}</div>
      <div class="q"><h3>${esc(s.task)}${easy ? `<br><span class="de">🇩🇪 ${esc(s.de)}</span>` : ''}</h3>${build ? '<div class="line" aria-live="polite"></div><div class="tiles"></div><p class="small" style="margin:6px 0 0">Tap the words in the right order. Tap a word again to take it back.</p>' : s.map ? `<div class="way">${MAP}</div>` : `<div class="ans">${answers(list, c.id + i)}</div>`}<div class="fb" aria-live="polite"></div>
      <div class="btnrow"><button class="btn hide" id="next">${last ? 'Finish ➜' : 'Go on ➜'}</button><button class="btn sec" data-close>Stop</button></div></div></div></div>`, m => {
      const fb = m.querySelector('.fb'), next = m.querySelector('#next'), show = () => m.querySelector('.bubble').classList.remove('veil'); let over = false, tries = 0;
      const talk = (t, slow) => say(t, { body: c.body, slow }); const again = slow => say(line, { body: c.body, slow, el: m.querySelector('.bubble span') }); if (hear) again();
      m.querySelectorAll('[data-l]').forEach(b => b.onclick = () => again(b.dataset.l === '0')); m.querySelector('#show')?.addEventListener('click', show);
      const good = (mine, re) => { over = true; show(); r.n++; if (!tries) r.first++; sound.play('right', 0.6); r.log.push([0, line], [1, mine], [0, re]); fb.innerHTML = `✓ Good! ${esc(c.who)}: “${esc(re)}”`; if (hear) talk(re); m.querySelector('[data-close].sec').classList.add('hide'); next.classList.remove('hide'); next.focus(); };
      const bad = (el, why) => { tries++; sound.play('wrong', 0.6); el?.classList.add('no'); fb.textContent = '✗ ' + why; };
      m.querySelectorAll('.ans button').forEach(b => b.onclick = () => {
        if (over) return; const k = +b.dataset.i, o = s.opts?.[k]; if (!o) return k ? bad(b, s.why || 'Work it out again: ten euro minus the price.') : (b.classList.add('ok'), good(list[0], fill(s.re, v)));
        if (o.no) return bad(b, fill(o.no, v)); if (o.stay) { r.log.push([0, line], [1, list[k]]); return this.step(o.re); }
        Object.assign(v, o.set); if (o.nice) v.nice++; b.classList.add('ok'); good(list[k], fill(o.re, v));
      });
      m.querySelectorAll('[data-m]').forEach(g => { g.onclick = () => { if (over) return; const k = g.dataset.m; if (k !== s.map) return bad(g, s.no[k]); g.classList.add('ok'); good('I think it is here.', s.re); }; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); g.onclick(); } }; });
      if (build) this.build(m, s, bad, () => good(s.build, fill(s.re, v)));
      next.onclick = () => { if (last) return this.end(); r.i = this.after(r.i); this.step(); };
    });
  }
  /** Challenge: the words of a sentence, mixed; right words at the start stay, the others go back. */
  build(m, s, bad, good) {
    const want = s.build.split(' '), R = rng(want.join('').length * 97 + want.length), pool = want.map((w, i) => ({ w: i ? w : w[0] === 'I' ? w : w[0].toLowerCase() + w.slice(1), i })); for (let i = pool.length - 1; i > 0; i--) { const k = Math.floor(R() * (i + 1)); [pool[i], pool[k]] = [pool[k], pool[i]]; }
    const line = m.querySelector('.line'), box = m.querySelector('.tiles'); let put = [], over = false;
    const btn = (p, f) => { const b = document.createElement('button'); b.textContent = p.w.replace(/[?,.]$/, ''); b.onclick = f; return b; };
    const draw = () => { line.replaceChildren(...put.map(p => btn(p, () => { if (over) return; put = put.filter(x => x !== p); draw(); }))); box.replaceChildren(...pool.filter(p => !put.includes(p)).map(p => btn(p, () => { put.push(p); draw(); if (put.length === want.length) test(); }))); };
    const test = () => { let n = 0; while (n < want.length && put[n].w.toLowerCase() === want[n].toLowerCase()) n++; if (n === want.length) { over = true; line.textContent = s.build; line.classList.add('ok'); return good(); } bad(null, `${s.why} ${n ? 'The words that are right stay.' : 'Try another first word.'}`); put = put.slice(0, n); draw(); };
    draw();
  }
  end() {
    if (this.run.c.friend) return this.run.c.friend(this.run.first, this.run.n);
    const { S, openModal, head, esc, addPoints, tune, save, sound, canSpeak, say } = this.ui, { c, first, log, n, v } = this.run, s = S(), kind = c.gift && v.nice > 1, once = kind && !s.kind?.[c.id], fresh = !s.chats?.[c.id];
    (s.chats = s.chats || {})[c.id] = Math.max(first, s.chats?.[c.id] || 1); if (s.target === 'chat:' + c.id) s.target = null; if (once) { (s.kind = s.kind || {})[c.id] = 1; addPoints(tune.points_kind); } if (fresh) addPoints(tune.points_chat); this.ui.did('chat'); save(); sound.play('found', 0.6);
    const left = this.ui.busy?.() ? [] : CHATS.filter(x => !this.done(x.id)); // during the mission nobody sends the player somewhere else
    openModal(`${head(c.icon, 'Well done!', c.title)}<div class="body">${fresh ? `<div class="stamp">✓ You did it in English! +${tune.points_chat} points</div>` : ''}${kind ? `<div class="stamp">💛 ${esc(c.gift)}${once ? ` +${tune.points_kind} points` : ''}</div>` : c.gift ? '<p class="small">💡 There is another way through this conversation. Talk again and choose friendlier words!</p>' : ''}<p>${first} of ${n} answers were right at once.</p><div class="facts"><b>💬 Useful sentences (in your notebook)</b><ul>${c.keep.map(([e, d]) => `<li>${esc(e)}<br><span class="de">${esc(d)}</span></li>`).join('')}</ul></div>
      <h3 style="margin:14px 0 6px">Your conversation</h3>${canSpeak() ? '<p class="small">Tap a line to hear it. Read it aloud with a partner!</p>' : '<p class="small">Read it aloud with a partner!</p>'}<div class="talk">${log.map(([me, t], i) => `<button class="was${me ? ' me' : ''}" data-t="${i}">${esc(t)}</button>`).join('')}</div>
      <div class="btnrow"><button class="btn" data-close>Back to the city</button><button class="btn sec" id="cR">Talk again</button>${left.length ? `<button class="btn sec" id="cN">${left[0].icon} Next: ${esc(left[0].title)}</button>` : ''}</div></div>`, m => {
      m.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const [me, t] = log[+b.dataset.t]; if (canSpeak()) say(t, { own: !!me, body: me ? (S().look.body || 'f') : c.body, el: b }); });
      m.querySelector('#cR').onclick = () => this.start(c); m.querySelector('#cN')?.addEventListener('click', () => this.ui.lead('chat:' + left[0].id));
    });
  }
  /** The box in the notebook. */
  note() {
    const { esc } = this.ui, n = CHATS.filter(c => this.done(c.id)).length; return `<div class="note"><h3>💬 Everyday English (${n}/${CHATS.length})</h3>${CHATS.map(c => this.done(c.id) ? `<p style="margin:8px 0 2px"><b>${c.icon} ${esc(c.title)} ✓</b></p><ul>${c.keep.map(([e, d]) => `<li>${esc(e)} <span class="de">= ${esc(d)}</span></li>`).join('')}</ul>` : `<p style="margin:8px 0">${c.icon} <b>${esc(c.title)}:</b> talk to ${esc(c.who)} ${esc(c.where)}. <button class="btn sec" data-go="${c.id}">Show me the way</button></p>`).join('')}</div>`;
  }
  bind(m) { m.querySelectorAll('[data-go]').forEach(b => b.onclick = () => this.ui.lead('chat:' + b.dataset.go)); }
}
