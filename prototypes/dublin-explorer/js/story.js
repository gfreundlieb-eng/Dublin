// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// The mission "The lost backpack": who stands where, what they say, and what the player can answer.
// say = spoken line, ask = task, a = answers (c = the right one), no = hint after a wrong answer, then = last words.
export const MISSION = {
  title: 'The lost backpack', icon: '🎒',
  steps: [
    { who: 'Sophie', sub: 'from your class', body: 'f', pos: [-760.5, -33], goal: 'Talk to Sophie in Smithfield.', look: { top: 'jacket', topCol: '#f9a825', hair: 'long', hairCol: '#b0442a', skin: '#f3d1b8', hat: 'beanie', hatCol: '#2c3a5a' }, words: ['Thanks a million'], talk: [
      { say: "Oh no! I can't find my backpack! It's dark blue, and there's a yellow duck on it. My phone and my passport are inside!", ask: "What does Sophie's backpack look like?", a: ["It's dark blue with a yellow duck.", "It's yellow with a blue duck.", "It's black with a green duck."], c: 0, no: 'Listen again: which colour is the backpack, and which colour is the duck?' },
      { say: 'I was at the chip shop in Dame Street at one o\'clock. After that I walked to Grafton Street. Can you help me, please?', ask: 'What do you say?', a: ["Of course! Don't worry, we'll find it.", 'Stop crying and give me your phone.', "No idea. That's your problem."], c: 0, no: 'That is not very friendly. Try again.' },
    ], then: '[[Thanks a million]]! Ask the woman at the chip shop first.', hook: 'Without her passport, Sophie cannot fly home. Did she leave it at the chip shop?' },
    { who: 'Maureen', sub: 'at the chip shop', body: 'f', pos: 'chips', goal: 'Talk to Maureen at the chip shop in Dame Street.', look: { top: 'long', topCol: '#7a1f35', hair: 'long', hairCol: '#8a8a8a', skin: '#f3d1b8' }, words: ['Howya', "What's the craic", 'grand', 'love'], talk: [
      { say: "[[Howya]], [[love]]! [[What's the craic]]? What can I get you?", ask: 'Order some chips in a polite way.', a: ['Hello! Could I have some chips, please?', 'I want chips. Quick!', 'Give me chips, I have hunger.'], c: 0, no: 'Use “Could I have …, please?” when you order.' },
      { say: "Chips, [[grand]]! That's four euro fifty. Salt and vinegar?", ask: 'How much are the chips?', a: ['€4.50', '€5.40', '€14.50'], c: 0, no: 'Listen to the price again.' },
      { say: 'A blue backpack? I remember the girl! She had it on her back when she left. She wanted to see the statue of Molly Malone. There is a flower seller beside the statue. Her name is Nuala. Ask her!', ask: 'Who can help you now?', a: ['Nuala, the flower seller beside the statue.', 'Molly, the cook in the chip shop.', 'The busker on the bridge.'], c: 0, no: 'Listen again: who works beside the statue?' },
    ], then: 'Bye now, love! Enjoy your chips!', hook: 'So she still had it when she left. Who saw it last?' },
    { who: 'Nuala', sub: 'flower seller', body: 'f', pos: [-43.6, 205.5], goal: 'Talk to Nuala beside the statue of Molly Malone.', look: { top: 'coat', topCol: '#30483a', hair: 'parted', hairCol: '#4a2f1d', skin: '#e8b896', hat: 'cap', hatCol: '#4a3628', prop: 'bag', propCol: '#e2ded2' }, words: ['lad', 'the guards', 'pet'], talk: [
      { say: "How's it going? Are you lost, [[pet]]?", ask: 'Ask Nuala about the backpack.', a: ['Excuse me, have you seen a dark blue backpack?', 'Excuse me, you have seen a dark blue backpack?', 'Excuse me, did you saw a dark blue backpack?'], c: 0, no: 'Nuala understands you, but the grammar is not right. Look at the verb.' },
      { say: 'I have, yeah! A girl forgot it here, right beside Molly. A [[lad]] wanted to take it, so I gave it to the guards.', ask: 'Who are “the guards” in Ireland?', a: ['the police', 'people who work in a museum', 'football players'], c: 0, no: 'Think: who takes care of lost things?' },
      { say: "Go straight up Grafton Street to the park. Go through the big stone arch and walk past the lake. You'll find Garda Byrne at the fountain.", ask: 'Which way is right?', a: ['up Grafton Street, through the arch, past the lake, to the fountain', 'down Grafton Street, over the bridge, along the river, to the fountain', 'up Grafton Street, past the arch, over the lake, to the bandstand'], c: 0, no: 'Listen again and follow the way on the map in your head.' },
    ], then: 'Off you go! Good luck!', hook: 'A stranger had it in his hands. Is the passport still inside?' },
    { who: 'Garda Byrne', sub: 'police officer', body: 'm', pos: [37, 437.5], goal: "Find Garda Byrne at the fountain in St Stephen's Green.", look: 'garda', words: ['Garda', 'rang', 'Deadly', 'Mind yourself'], talk: [
      { say: "Good evening! I'm [[Garda]] Byrne. Yes, I have a backpack here. But I must be sure that it's the right one. What does it look like?", ask: 'Describe the backpack.', a: ["It's dark blue, and there's a yellow duck on it.", "It's dark blue, and there's a yellow dog on it.", "It's light blue, and there's a white duck on it."], c: 0, no: 'Garda Byrne shakes his head. What did Sophie say?' },
      { say: "That's right! And what's inside?", ask: 'Answer his question.', a: ['A phone and a passport.', 'A phone and a camera.', 'A purse and a passport.'], c: 0, no: '“No,” says Garda Byrne, “I can\'t see that here.” Try again.' },
      { say: "[[Deadly]]! Here you are. Your friend [[rang]] us. She's waiting at the stone arch. Mind yourself now!", ask: 'What does “Mind yourself” mean?', a: ['Take care of yourself!', 'Think about it!', 'Go away!'], c: 0, no: 'He says it to say goodbye in a friendly way.' },
    ], then: 'Bye now! And watch your bags in the city!', hook: 'Strange: the front pocket is open. Did somebody put something in?' },
    { who: 'Sophie', sub: 'from your class', body: 'f', pos: [-34.5, 373.5], goal: "Bring the backpack to Sophie at Fusiliers' Arch.", look: 0, words: ["You're a legend"], talk: [
      { say: "You've found it! [[You're a legend]]! My phone, my passport, everything is here!", ask: 'What do you say?', a: ["No problem! I'm happy I could help.", 'Please! You are welcome in Dublin.', 'Finally. Now give me money.'], c: 0, no: 'What do you say when somebody thanks you?' },
      { say: "I'll buy you a hot chocolate! But first tell me: how did you find it?", ask: 'Choose the correct sentence.', a: ['I went to Grafton Street and spoke to a flower seller.', 'I go to Grafton Street and speak to a flower seller.', 'I have went to Grafton Street and speaked to a flower seller.'], c: 0, no: 'It is in the past: go – went, speak – …' },
    ], then: "What a day! Let's take a photo with the ducks!", hook: 'Then Sophie opens the front pocket, and she stops smiling …' },
  ],
};
/** Words people use in Dublin, with their German meaning; collected in the notebook. */
export const DUBLIN = {
  'Thanks a million': 'Tausend Dank!', 'Howya': 'Hallo! / Na, wie geht\'s?', "What's the craic": 'Was gibt\'s Neues? Wie läuft\'s?', 'grand': 'gut, in Ordnung', 'love': 'freundliche Anrede: „meine Liebe / mein Lieber“', 'pet': 'freundliche Anrede: „Schatz“',
  'lad': 'Junge, junger Mann', 'the guards': 'die irische Polizei', 'Garda': 'irischer Polizist / irische Polizei (irisches Wort, sprich: „Gar-da“)', 'rang': 'rief an (ring – rang – rung)', 'Deadly': 'Super! (nicht „tödlich“)', 'Mind yourself': 'Pass auf dich auf!', "You're a legend": 'Du bist der / die Größte!',
};
