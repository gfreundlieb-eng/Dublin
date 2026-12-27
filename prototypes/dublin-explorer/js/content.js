// Learning content (English, level A2+/B1 for class 9). Facts checked against official/encyclopaedic sources (Dec 2026).
// Words in [[double brackets]] get a German help popup.
export const SIGHTS = {
  hapenny: {
    title: "Ha'penny Bridge", irish: 'Droichead na Life', icon: '🌉',
    text: [
      "This white [[footbridge]] crosses the River Liffey. It opened in May 1816, so it is more than 200 years old. It is made of [[cast iron]], and the iron parts were cast in Shropshire, England.",
      "Its first name was Wellington Bridge. Today its official name is Liffey Bridge, but everybody calls it the Ha'penny Bridge. Why? People had to pay a [[toll]] of half a penny – a “ha'penny” – to cross it. The toll was stopped in 1919.",
      "It is Dublin's oldest bridge for [[pedestrians]] over the Liffey. In 2012 the city took away lots of “love locks” from it because they could damage the bridge.",
    ],
    facts: ["The Ha'penny Bridge opened in 1816.", "People paid a toll of half a penny to cross it until 1919.", "It is made of cast iron from England."],
    check: { q: 'Why is it called the Ha\'penny Bridge?', a: ['Because people had to pay half a penny to cross it.', 'Because it is only half as long as other bridges.', 'Because it cost half a million pounds.'], correct: 0 },
  },
  templebar: {
    title: 'Temple Bar', irish: 'Barra an Teampaill', icon: '🎻',
    text: [
      "Temple Bar is an area on the south bank of the River Liffey. It is famous for its narrow [[cobbled]] streets, pubs, galleries, restaurants and live music. People call it Dublin's [[cultural quarter]].",
      "The name probably comes from Sir William Temple. He built a house and gardens here in the early 1600s.",
      "The most famous pub is “The Temple Bar” with its bright red front and lots of flowers. A pub has been here since about 1840. Be careful: “Temple Bar” is the name of the area AND of the pub!",
    ],
    facts: ['Temple Bar is called Dublin\'s cultural quarter.', 'The name probably comes from Sir William Temple (early 1600s).', 'The red “Temple Bar” pub dates from about 1840.'],
    check: { q: 'Where does the name Temple Bar probably come from?', a: ['From a church called St Temple.', 'From Sir William Temple, who had a house and gardens here.', 'From a famous Irish singer.'], correct: 1 },
  },
  trinity: {
    title: 'Trinity College', irish: 'Coláiste na Tríonóide', icon: '🎓',
    text: [
      "Trinity College is Ireland's oldest university. Queen Elizabeth I [[founded]] it in 1592. It was [[modelled on]] the universities of Oxford and Cambridge in England.",
      "The main entrance is the Front Gate on College Green. Behind it you find Front Square with its bell tower, the Campanile.",
      "Many famous people studied here, for example the writers Oscar Wilde and Samuel Beckett. Today thousands of students from all over the world study at Trinity.",
    ],
    facts: ['Trinity College is Ireland\'s oldest university.', 'Queen Elizabeth I founded it in 1592.', 'Oscar Wilde and Samuel Beckett studied here.'],
    check: { q: 'Who founded Trinity College?', a: ['Saint Patrick', 'Queen Elizabeth I', 'Daniel O\'Connell'], correct: 1 },
  },
  kells: {
    title: 'The Book of Kells', irish: 'Leabhar Cheanannais', icon: '📜',
    text: [
      "The Book of Kells is one of Ireland's greatest treasures. [[Monks]] made it around the year 800, so it is more than 1,200 years old. It contains the four [[Gospels]] of the Bible in Latin.",
      "Nobody knows exactly where it was made: maybe on the Scottish island of Iona, maybe in Kells in Ireland, or partly in both places. It has 680 pages made of [[calfskin]].",
      "Since 1661 the book has been at Trinity College. You can see it in the Old Library, but only two pages at a time – and no photos are allowed! The Long Room of the library is 65 metres long.",
    ],
    facts: ['Monks made the Book of Kells around the year 800.', 'It contains the four Gospels in Latin.', 'It has been at Trinity College since 1661.'],
    check: { q: 'What is the Book of Kells?', a: ['A modern guidebook about Dublin.', 'A very old book with the four Gospels in Latin.', 'A book of Irish songs from 1916.'], correct: 1 },
  },
  oconnell: {
    title: "O'Connell Street", irish: 'Sráid Uí Chonaill', icon: '🗽',
    text: [
      "O'Connell Street is Dublin's main street. Until 1924 it was called Sackville Street. Then it was [[renamed]] after Daniel O'Connell.",
      "Daniel O'Connell was an Irish [[nationalist]] leader in the 19th century. People called him “the Liberator”. His big [[monument]] stands at the south end of the street, near the river. It was [[unveiled]] in 1882.",
      "In the same year the bridge next to the statue got its new name: O'Connell Bridge. The bridge is wider than it is long.",
    ],
    facts: ["O'Connell Street was called Sackville Street until 1924.", "It is named after Daniel O'Connell, “the Liberator”.", "O'Connell Bridge is wider than it is long."],
    check: { q: "What was the old name of O'Connell Street?", a: ['Sackville Street', 'Grafton Street', 'Liffey Street'], correct: 0 },
  },
  gpo: {
    title: 'The GPO (General Post Office)', irish: 'Ard-Oifig an Phoist', icon: '📮',
    text: [
      "The General Post Office (GPO) opened on 6 January 1818. The architect was Francis Johnston. It has a big [[portico]] with six [[columns]]. On top you can see three statues: Hibernia, Fidelity and Mercury.",
      "The GPO is very important in Irish history. During the Easter [[Rising]] of 1916, rebels led by Patrick Pearse and James Connolly took over the building on 24 April 1916. It became the [[headquarters]] of the Rising, and Pearse read the Proclamation of the Irish Republic outside.",
      "The Rising failed, but it helped Ireland on its way to independence. Look closely: you can still see [[bullet marks]] on the columns!",
    ],
    facts: ['The GPO opened in 1818.', 'It was the headquarters of the Easter Rising in 1916.', 'You can still see bullet marks on its columns.'],
    check: { q: 'What happened at the GPO in 1916?', a: ['The first Irish stamp was printed.', 'It was the headquarters of the Easter Rising.', 'It was turned into a museum about the Spire.'], correct: 1 },
  },
  spire: {
    title: 'The Spire', irish: 'An Túr Solais', icon: '📍',
    text: [
      "The Spire is a huge [[stainless steel]] needle in the middle of O'Connell Street. It is 120 metres tall! It is 3 metres wide at the bottom and only 15 centimetres wide at the top.",
      "Its official name is the Monument of Light. It was finished on 21 January 2003.",
      "Before the Spire, Nelson's Pillar stood here – a stone column with a statue of the British admiral Horatio Nelson. In 1966 a bomb destroyed it. For many years the place was empty. Today the Spire is a great place to meet friends: “See you at the Spire!”",
    ],
    facts: ['The Spire is 120 metres tall and made of stainless steel.', 'It was finished in 2003.', "It stands where Nelson's Pillar stood until 1966."],
    check: { q: 'How tall is the Spire?', a: ['12 metres', '120 metres', '1,200 metres'], correct: 1 },
  },
  castle: {
    title: 'Dublin Castle', irish: 'Caisleán Bhaile Átha Cliath', icon: '🏰',
    text: [
      "In 1204 King John of England ordered the building of Dublin Castle. From 1204 until 1922 it was the [[seat]] of English, and later British, rule in Ireland.",
      "The castle was built next to a dark pool, called “Dubh Linn” (black pool) in Irish. That is where the name Dublin comes from! Today the Dubhlinn Gardens remind us of it.",
      "On 16 January 1922 the last British Viceroy [[handed over]] the castle to Michael Collins and the new Irish government. Today the castle is used for state events, and every new President of Ireland is [[inaugurated]] here.",
    ],
    facts: ['King John of England ordered the castle in 1204.', 'The name Dublin comes from “Dubh Linn” – black pool.', 'The castle was handed over to Michael Collins in 1922.'],
    check: { q: 'What does “Dubh Linn” mean?', a: ['Green island', 'Black pool', 'Old castle'], correct: 1 },
  },
  patricks: {
    title: "St Patrick's Cathedral", irish: 'Ard-Eaglais Naomh Pádraig', icon: '⛪',
    text: [
      "St Patrick's Cathedral was founded in 1191. It is the largest church in Ireland and has a 43-metre [[spire]]. It is named after Saint Patrick, the [[patron saint]] of Ireland.",
      "Jonathan Swift, the author of “Gulliver's Travels”, was the [[dean]] of the cathedral from 1713 to 1745. He is buried here.",
      "The famous cathedral choir was founded in 1432. A local story links the expression “to chance your arm” (to take a risk) to an old [[feud]] in this church.",
    ],
    facts: ["St Patrick's was founded in 1191 – it is Ireland's largest church.", "Jonathan Swift, author of “Gulliver's Travels”, was its dean.", 'A local story links this church to the phrase “to chance your arm”.'],
    check: { q: "Who was the dean of St Patrick's Cathedral?", a: ['Oscar Wilde', 'Jonathan Swift', 'Michael Collins'], correct: 1 },
  },
  // sources: Wikipedia (Guinness Storehouse; St. James's Gate Brewery), ireland.com (Tourism Ireland)
  guinness: {
    title: 'Guinness Storehouse', icon: '🏭',
    text: [
      "The Guinness Storehouse is part of the St James's Gate [[brewery]] in the west of the city centre. A brewery is a factory where beer is made. Guinness is a very dark beer, a [[stout]].",
      "In 1759 Arthur Guinness signed a [[lease]] for an old, unused brewery here. The lease was for 9,000 years, and the [[rent]] was only £45 a year! Many years later the company bought the land, so the lease is not needed any more.",
      "The Storehouse building was built between 1902 and 1904 for [[fermentation]] – the step in brewing when yeast is added. It was the first building in Ireland with many floors and a [[steel frame]].",
      "In 2000 it opened as a museum about the history of Guinness. Its seven floors stand around a glass [[atrium]] in the shape of a giant pint glass. On top is the round Gravity Bar with a 360° view of Dublin. More than a million people visit every year.",
    ],
    facts: ['Arthur Guinness signed a 9,000-year lease in 1759 (rent: £45 a year).', 'The building (1902–1904) was the first multi-storey steel-framed building in Ireland.', 'Since 2000 it has been a museum with seven floors around a pint-glass atrium.'],
    check: { q: "How long was Arthur Guinness's lease?", a: ['99 years', '900 years', '9,000 years'], correct: 2 },
  },
  croke: {
    title: 'Croke Park', irish: 'Páirc an Chrócaigh', icon: '🏑',
    text: [
      "Croke Park is the biggest [[stadium]] in Ireland. It has space for 82,300 people. It is the home of the GAA, the organisation for Irish sports like [[hurling]] and Gaelic football.",
      "The GAA bought the ground in 1913. It is named after Archbishop Thomas Croke, one of the first [[patrons]] of the GAA.",
      "In the game Dublin is playing Galway at hurling. Each player has a wooden stick, the [[hurley]], and a helmet. They hit a small hard ball, the sliotar (say: “slitter”). If the ball goes over the [[crossbar]], the team gets one point. If it goes under the crossbar, it is a goal, and a goal is worth three points.",
      "Hurling is a very old Irish game. Since 2018 it has been on UNESCO's list of living [[heritage]]. At the north end is Hill 16, a [[terrace]] where the fans stand and sing.",
      "There is also a sad story. On 21 November 1920, during the Irish War of Independence, British forces shot into the crowd at a football match here. Fourteen people died. People remember this day as “Bloody Sunday”.",
    ],
    facts: ['Croke Park is the biggest stadium in Ireland: 82,300 places.', 'The GAA bought it in 1913. It is named after Archbishop Thomas Croke.', 'Hurling: over the bar = 1 point, under the bar = a goal = 3 points. On the UNESCO list since 2018.'],
    check: { q: 'How many points is a goal worth in hurling?', a: ['one point', 'two points', 'three points'], correct: 2 },
  },
  fortyfoot: {
    title: 'The Forty Foot', irish: 'Cuas an Ghainimh (Sandycove)', icon: '🎅',
    text: [
      "The Forty Foot is a famous [[bathing place]] on Dublin Bay. It is in Sandycove, south of the city. You can get there by [[DART]], the train along the coast.",
      "People have swum here for about 250 years. In the past only men were allowed to swim here. Today everybody can come in.",
      "On Christmas Day hundreds of people jump into the [[freezing]] sea. Many of them wear Santa hats. Friends and families stand on the rocks and [[cheer]]. After the swim you need a warm [[robe]] and a hot tea!",
      "The round tower is a [[Martello tower]]. It was built to protect the coast from Napoleon. The writer James Joyce stayed there for six nights in 1904. His famous novel “Ulysses” begins in this tower. Today it is a museum.",
      "Now it is your turn: go to the edge of the rocks and jump into the sea!",
    ],
    facts: ['The Forty Foot is a bathing place in Sandycove on Dublin Bay.', 'On Christmas Day hundreds of people swim in the cold sea, many with Santa hats.', "James Joyce's novel “Ulysses” begins in the tower next to it."],
    check: { q: 'What do many people do at the Forty Foot on Christmas Day?', a: ['They swim in the cold sea.', 'They sell fish.', 'They play hurling.'], correct: 0 },
  },
  molly: {
    title: 'Molly Malone', irish: 'Sráid Grafton (Grafton Street)', icon: '🐚',
    text: [
      "This [[bronze]] statue shows Molly Malone. She is the girl from Dublin's most famous song. In the song she is a [[fishmonger]]: she pushes her [[wheelbarrow]] through the streets and sells [[cockles]] and [[mussels]].",
      "“In Dublin's fair city, where the girls are so pretty …” This is how the song begins. The end is sad: Molly dies of a [[fever]], but her [[ghost]] still pushes the wheelbarrow through the streets.",
      "Did Molly really live? Nobody has found any [[proof]]. The oldest known copy of the song was printed in London in 1884. Today people in Dublin sing it at parties and at sports matches.",
      "The artist Jeanne Rynhart made the statue. It was unveiled here at the bottom of Grafton Street in 1988, when Dublin celebrated its 1,000th birthday. In 2014 it moved around the corner to Suffolk Street, because workers were building a new [[tram]] line. In this game she is back in her first place.",
      "Can you hear the [[busker]] next to her? He is playing her song!",
    ],
    facts: ['Molly Malone is the girl from Dublin\'s most famous song. She sells cockles and mussels.', 'Nobody knows if she really lived. The oldest known copy of the song is from 1884.', 'The statue is from 1988. In 2014 it moved from Grafton Street to Suffolk Street.'],
    check: { q: 'What does Molly Malone sell in the song?', a: ['Flowers and fruit', 'Cockles and mussels', 'Bread and cakes'], correct: 1 },
  },
  green: {
    title: "St Stephen's Green", irish: 'Faiche Stiabhna', icon: '🦆',
    text: [
      "St Stephen's Green is a park at the top of Grafton Street. It has a lake with ducks and swans, a stone bridge, flower beds, a [[fountain]] and a [[bandstand]].",
      "For a long time only rich people who lived around the park could use it. Sir Arthur Guinness, from the [[brewery]] family, changed that. He paid for a new park, and in 1880 it opened for everybody.",
      "The big stone gate is called [[Fusiliers]]' Arch. It was built in 1907. It remembers Irish soldiers who died in the Boer War in South Africa.",
      "During the Easter Rising in 1916 there was fighting in the park. But every day both sides stopped shooting for a short time, so that the [[park keeper]] could [[feed]] the ducks!",
      "Go to the edge of the lake and stand still. The ducks will come to you.",
    ],
    facts: ['The park opened for everybody in 1880. Sir Arthur Guinness paid for it.', "Fusiliers' Arch, the stone gate, is from 1907.", 'In 1916 the fighting stopped every day so that the park keeper could feed the ducks.'],
    check: { q: 'Why did the fighting stop for a short time every day in 1916?', a: ['Because it was raining.', 'Because the soldiers wanted to swim.', 'Because the park keeper had to feed the ducks.'], correct: 2 },
  },
  famine: {
    title: 'Famine Memorial', irish: 'An Gorta Mór (The Great Hunger)', icon: '🕯️',
    text: [
      "These thin people of [[bronze]] are walking along the [[quay]] to a ship. They are tired and [[hungry]], and they carry everything they have. A dog is following them. Take a moment here before you read on.",
      "The Great [[Famine]] began in 1845. A plant [[disease]] destroyed the potatoes, year after year. For millions of poor people potatoes were almost the only food. About one million people died, of [[hunger]] or of [[illnesses]].",
      "At least one million others left Ireland. Many of them went to North America by ship. The ships were often [[crowded]], and a lot of people died on the way.",
      "The Irish artist Rowan Gillespie made this memorial. Dublin got it in 1997. In Toronto, in Canada, there is a second group by the same artist. It is called “Arrival” and shows people who have [[survived]] the journey.",
      "The ship at the quay looks like the Jeanie Johnston. She sailed to North America 16 times during and after the Famine, and nobody died on board. Today visitors can go on a [[replica]] here at Custom House Quay.",
    ],
    facts: ['The Great Famine began in 1845. A plant disease destroyed the potatoes.', 'About one million people died, and at least one million left Ireland.', 'The artist Rowan Gillespie made the memorial. It has been in Dublin since 1997.'],
    check: { q: 'What destroyed the potatoes?', a: ['A big fire', 'A plant disease', 'The cold sea'], correct: 1 },
  },
  fourcourts: {
    title: 'The Four Courts', irish: 'Na Ceithre Cúirteanna', icon: '⚖️',
    text: [
      "Look for the big green [[dome]] and you will always know where you are! The Four Courts are a [[landmark]] on the north side of the river. If you walk from your hostel to Temple Bar along the quay, you pass them halfway.",
      "This is the most important [[court]] building in Ireland. [[Judges]] and [[lawyers]] work here every day. The Supreme Court, the highest court in the country, sits here.",
      "The architect James Gandon finished the building around 1800. Why “Four” Courts? In the past there were four different courts under one roof: Chancery, King's Bench, Exchequer and Common Pleas.",
      "In April 1922 a group of armed men [[occupied]] the building. They were against the new treaty with Britain. In June the army of the new state fired at them with big guns. That was the beginning of the Irish [[civil war]]. There was a huge explosion, and hundreds of years of old [[records]] burned.",
      "The building was [[restored]] and opened again in 1932. Look up at the roof! The man in the middle is Moses. Next to him stand [[Justice]] and [[Mercy]].",
    ],
    facts: ['The Four Courts got their name from four old courts under one roof.', 'In 1922 the building was destroyed, and hundreds of years of old papers burned.', 'It opened again in 1932. The Supreme Court of Ireland works here.'],
    check: { q: 'Why is the building called “Four Courts”?', a: ['Because four different courts worked under one roof.', 'Because there are four tennis courts behind it.', 'Because it took four years to build it.'], correct: 0 },
  },
  centre: {
    title: "Stephen's Green Shopping Centre", irish: 'Ionad Siopadóireachta Fhaiche Stiabhna', icon: '🛍️',
    text: [
      "A palace of glass and white [[iron]]! This [[shopping centre]] stands at the top of Grafton Street, right next to St Stephen's Green. It looks very old, but it is not: it opened in November 1988.",
      "Dubliners sometimes call it “the Wedding Cake”. Do you understand the [[nickname]]? Look at the white arches and the round corner with its dome.",
      "Before that, the Dandelion [[Market]] was here. Young people came at the weekend to buy records and [[second-hand]] clothes. In 1979 four teenagers from Dublin played some of their first [[concerts]] at the market. Their [[band]] was called U2. A few years later the whole world knew them.",
      "There are [[plans]] to change the building. Some people like the new ideas, but many Dubliners want to keep the glass and the white iron. What would you do?",
    ],
    facts: ['The shopping centre opened in November 1988.', 'Some Dubliners call it “the Wedding Cake”.', 'U2 played some of their first concerts at the market here in 1979.'],
    check: { q: 'Who played here at the Dandelion Market in 1979?', a: ['Molly Malone', 'The band U2', 'The Dublin hurling team'], correct: 1 },
  },
};

export const GLOSSARY = {
  'shopping centre': 'Einkaufszentrum', 'iron': 'Eisen', 'nickname': 'Spitzname', 'market': 'Markt', 'second-hand': 'gebraucht', 'band': 'Band', 'concerts': 'Konzerte', 'plans': 'Pläne', 'pull down': 'abreißen',
  'court': 'Gericht', 'judges': 'Richterinnen und Richter', 'lawyers': 'Anwältinnen und Anwälte', 'dome': 'Kuppel', 'landmark': 'Wahrzeichen, Orientierungspunkt', 'civil war': 'Bürgerkrieg', 'occupied': 'besetzte', 'records': 'Urkunden, Akten', 'justice': 'Gerechtigkeit', 'mercy': 'Gnade', 'restored': 'wiederhergestellt',
  'bronze': 'Bronze', 'quay': 'Kai, Uferstraße (sprich: „ki“)', 'hungry': 'hungrig', 'hunger': 'Hunger', 'Famine': 'Hungersnot', 'disease': 'Krankheit', 'illnesses': 'Krankheiten', 'crowded': 'überfüllt', 'survived': 'überlebt', 'replica': 'Nachbau', 'fishmonger': 'Fischverkäuferin', 'wheelbarrow': 'Schubkarre', 'cockles': 'Herzmuscheln', 'mussels': 'Miesmuscheln', 'fever': 'Fieber', 'ghost': 'Geist', 'proof': 'Beweis', 'tram': 'Straßenbahn', 'Luas': 'Straßenbahn in Dublin (irisch: Geschwindigkeit, sprich: „Lu-es“)', 'busker': 'Straßenmusiker',
  'fountain': 'Springbrunnen', 'bandstand': 'Musikpavillon', 'Fusiliers': 'Füsiliere (Soldaten)', 'park keeper': 'Parkwächter', 'feed': 'füttern',
  'footbridge': 'Fußgängerbrücke', 'cast iron': 'Gusseisen', 'toll': 'Gebühr (Brückenzoll)', 'pedestrians': 'Fußgänger',
  'cobbled': 'mit Kopfsteinpflaster', 'cultural quarter': 'Kulturviertel', 'founded': 'gegründet', 'modelled on': 'nach dem Vorbild von',
  'Monks': 'Mönche', 'Gospels': 'Evangelien', 'calfskin': 'Kalbsleder (Pergament)', 'renamed': 'umbenannt', 'nationalist': 'Nationalist (Freiheitskämpfer)',
  'monument': 'Denkmal', 'unveiled': 'enthüllt', 'portico': 'Säulenvorhalle', 'columns': 'Säulen', 'Rising': 'Aufstand', 'headquarters': 'Hauptquartier',
  'bullet marks': 'Einschusslöcher', 'stainless steel': 'Edelstahl', 'seat': 'Sitz (Regierungssitz)', 'handed over': 'übergeben', 'inaugurated': 'feierlich ins Amt eingeführt',
  'spire': 'Turmspitze', 'patron saint': 'Schutzpatron', 'dean': 'Dekan (Leiter der Kathedrale)', 'feud': 'Fehde, Streit',
  'brewery': 'Brauerei', 'stout': 'Stout (dunkles Bier)', 'lease': 'Pachtvertrag', 'rent': 'Miete, Pacht', 'fermentation': 'Gärung', 'steel frame': 'Stahlskelett', 'atrium': 'Lichthof (Atrium)',
  'stadium': 'Stadion', 'hurling': 'Hurling (irischer Mannschaftssport mit Schläger und Ball)', 'patrons': 'Schirmherren, Förderer', 'hurley': 'Hurlingschläger', 'crossbar': 'Querlatte', 'heritage': 'Kulturerbe', 'terrace': 'Stehtribüne',
  'bathing place': 'Badestelle', 'dart': 'Dubliner S-Bahn an der Küste entlang', 'freezing': 'eiskalt', 'cheer': 'jubeln, anfeuern', 'robe': 'Bademantel, Umhang', 'martello tower': 'runder Wehrturm an der Küste',
};

// Tourists: each one stands near a station and asks about ANOTHER place
export const TOURISTS = [
  { id: 't1', name: 'Maria', from: 'Spain', at: 'trinity', about: 'kells', look: 'f', q: "Hi! I'd love to see a really old book. Where can I find it?", a: ['Go to the Old Library at Trinity College – the Book of Kells is there.', 'It is in the GPO. They keep it in the post office.', 'You can buy it in a pub in Temple Bar.'], correct: 0, thanks: 'Brilliant, thank you! I\'ll go there right now.' },
  { id: 't2', name: 'Tom', from: 'Canada', at: 'spire', about: 'gpo', look: 'm', q: 'Excuse me, why are there little holes in the columns of that big building?', a: ['They are from an earthquake in 2003.', 'They are bullet marks from the Easter Rising in 1916.', 'The builders forgot to finish the columns.'], correct: 1, thanks: 'Wow, that\'s real history! Thanks a lot.' },
  { id: 't3', name: 'Yuki', from: 'Japan', at: 'templebar', about: 'hapenny', look: 'f', q: 'Why is the white bridge called the Ha\'penny Bridge?', a: ['Because it is only half finished.', 'Because people had to pay half a penny to cross it.', 'Because it was built by a man called Ha\'penny.'], correct: 1, thanks: 'Ah, I understand now. Thank you so much!' },
  { id: 't4', name: 'Lena', from: 'Germany', at: 'oconnell', about: 'spire', look: 'f', q: 'What is that tall silver needle up the street?', a: ["It's a radio tower from 1966.", "It's the Spire. It's 120 metres tall and made of stainless steel.", "It's a statue of Admiral Nelson."], correct: 1, thanks: 'Super, danke! I mean… thank you!' },
  { id: 't5', name: 'Ahmed', from: 'Egypt', at: 'patricks', about: 'castle', look: 'm', q: 'Do you know where the name “Dublin” comes from?', a: ['From an Irish king called Dublin.', 'From “Dubh Linn”, the black pool next to Dublin Castle.', 'From a river called the Dublin.'], correct: 1, thanks: 'A black pool! What a cool story. Thanks!' },
  { id: 't6', name: 'Grace', from: 'the USA', at: 'kells', about: 'patricks', look: 'f', q: 'My teacher says the author of “Gulliver\'s Travels” is buried in Dublin. Where?', a: ["In St Patrick's Cathedral – Jonathan Swift was the dean there.", 'Under the Spire on O\'Connell Street.', 'In the garden of Trinity College.'], correct: 0, thanks: 'Awesome, I\'ll visit his grave. Thank you!' },
  { id: 't7', name: 'Paolo', from: 'Italy', at: 'castle', about: 'oconnell', look: 'm', q: "Was O'Connell Street always called O'Connell Street?", a: ['Yes, since 1592.', 'No, until 1924 it was called Sackville Street.', 'No, it was called Temple Bar before.'], correct: 1, thanks: 'Grazie! I mean… thanks!' },
  { id: 't8', name: 'Chloé', from: 'France', at: 'gpo', about: 'trinity', look: 'f', q: 'Which famous writers studied at Trinity College?', a: ['Oscar Wilde and Samuel Beckett.', 'William Shakespeare and Charles Dickens.', 'J. K. Rowling and Roald Dahl.'], correct: 0, thanks: 'Merci! I love Oscar Wilde.' },
  { id: 't10', name: 'Aoife', from: 'Galway', at: 'guinness', about: 'kells', look: 'f', q: 'Is the Book of Kells older than this brewery?', a: ['No, it was made in 1904.', 'Yes! Monks made it around the year 800 – almost 1,000 years before 1759.', 'No, they are both from 1759.'], correct: 1, thanks: 'Around 800? Amazing! Thanks a million.' },
  { id: 't11', name: 'Mateo', from: 'Mexico', pos: [-771, -38], about: 'guinness', look: 'm', q: "Hi! I want to visit the Guinness Storehouse. Do you know how long Arthur Guinness's lease was?", a: ['It was for 9,000 years.', 'It was for 19 years.', 'There was no lease – he got the brewery for free.'], correct: 0, thanks: '9,000 years?! Gracias – I mean, thank you!' },
  { id: 't9', name: 'Sipho', from: 'South Africa', at: 'hapenny', about: 'templebar', look: 'm', q: 'Is “Temple Bar” a pub or an area of the city?', a: ['Only a pub.', 'Only a street with offices.', 'Both! It is an area, and there is also a famous red pub with that name.'], correct: 2, thanks: 'Both! Ha, that explains a lot. Cheers!' },
  { id: 't12', name: 'Emma', from: 'Australia', at: 'croke', about: 'croke', look: 'f', q: "I don't understand the rules! The ball went over the bar. What does the team get?", a: ['Nothing. The ball was too high.', 'One point. A goal under the bar is worth three points.', 'Ten points and a new ball.'], correct: 1, thanks: 'Now I get it. Come on, the Dubs!' },
  { id: 't13', name: 'Lucas', from: 'Brazil', at: 'fortyfoot', about: 'fortyfoot', look: 'm', q: 'Why are all these people in the sea? It is December!', a: ['They have lost their shoes.', 'It is the Christmas swim. People do it every year on Christmas Day.', 'The sea is very hot in winter.'], correct: 1, thanks: 'In Brazil Christmas is in summer! OK, where is my Santa hat?' },
  { id: 't14', name: 'Anna', from: 'Poland', at: 'molly', about: 'molly', look: 'f', q: 'Who is this woman with the wheelbarrow?', a: ["She was a queen of Ireland.", "She built Grafton Street.", "That's Molly Malone. She is from a famous song about Dublin."], correct: 2, thanks: 'Cockles and mussels, alive, alive, oh! Now I know the song. Thanks!' },
  { id: 't15', name: 'Ben', from: 'England', at: 'green', about: 'green', look: 'm', q: 'What a lovely park! Who paid for it?', a: ['Sir Arthur Guinness. It opened for everybody in 1880.', 'Jonathan Swift. He wrote a book here.', 'The ducks.'], correct: 0, thanks: "Cheers! I'm going to feed the ducks now." },
  { id: 't16', name: 'Emily', from: 'Canada', at: 'famine', about: 'famine', look: 'f', q: 'My family came to Canada from Ireland in 1847. Why did so many people leave?', a: ["Because they didn't like the rain.", "Because the potatoes were destroyed and they had nothing to eat.", "Because they wanted to see the world."], correct: 1, thanks: 'Yes. My great-great-grandparents were two of them. Thank you for telling me.' },
  { id: 't17', name: 'Priya', from: 'India', at: 'fourcourts', about: 'fourcourts', look: 'f', q: 'What a beautiful green dome! Is it a church?', a: ['Yes, it is the biggest church in Ireland.', 'No, it is a court building. Judges and lawyers work there.', 'No, it is a hotel for sailors.'], correct: 1, thanks: 'A court! Now I know. I will use the dome to find my way back.' },
  { id: 't18', name: 'Marco', from: 'Austria', at: 'centre', about: 'centre', look: 'm', q: 'Wow, is this glass building from the time of Queen Victoria?', a: ['Yes, it is almost 200 years old.', 'No, it only looks old. It opened in 1988.', 'No, they built it last week.'], correct: 1, thanks: 'From 1988? My mum is older than that!' },
];

export const QUIZ = [
  { q: 'When did the Ha\'penny Bridge open?', a: ['1592', '1816', '1916', '2003'], c: 1, s: 'hapenny' },
  { q: 'Which area is called Dublin\'s “cultural quarter”?', a: ['Temple Bar', 'College Green', 'Henry Street', 'Dame Street'], c: 0, s: 'templebar' },
  { q: 'Trinity College is…', a: ['Ireland\'s newest university.', 'Ireland\'s oldest university.', 'a museum for cars.', 'a church.'], c: 1, s: 'trinity' },
  { q: 'Around which year did monks make the Book of Kells?', a: ['around 300', 'around 800', 'around 1204', 'around 1661'], c: 1, s: 'kells' },
  { q: 'In which language is the Book of Kells written?', a: ['Irish', 'English', 'Latin', 'Greek'], c: 2, s: 'kells' },
  { q: "O'Connell Street got its name in…", a: ['1818', '1882', '1924', '1966'], c: 2, s: 'oconnell' },
  { q: 'People called Daniel O\'Connell…', a: ['“the Liberator”.', '“the Builder”.', '“the King of Dublin”.', '“the Monk”.'], c: 0, s: 'oconnell' },
  { q: 'What was the GPO in 1916?', a: ['A hospital', 'The headquarters of the Easter Rising', 'A railway station', 'A university'], c: 1, s: 'gpo' },
  { q: 'The Spire is made of…', a: ['wood', 'glass', 'stainless steel', 'stone'], c: 2, s: 'spire' },
  { q: "What stood where the Spire is today?", a: ["Nelson's Pillar", 'A big church', 'A post office', 'A bridge'], c: 0, s: 'spire' },
  { q: 'Who ordered the building of Dublin Castle in 1204?', a: ['Queen Elizabeth I', 'King John of England', 'Saint Patrick', 'Michael Collins'], c: 1, s: 'castle' },
  { q: "St Patrick's Cathedral is…", a: ['the smallest church in Dublin.', 'the largest church in Ireland.', 'a modern church from 2003.', 'part of Dublin Castle.'], c: 1, s: 'patricks' },
  { q: 'In which year did Arthur Guinness sign his lease at St James\'s Gate?', a: ['1592', '1759', '1904', '2000'], c: 1, s: 'guinness' },
  { q: 'The Guinness Storehouse building was the first one in Ireland…', a: ['with a glass roof.', 'with many floors and a steel frame.', 'with electric light.', 'with a lift.'], c: 1, s: 'guinness' },
  { q: 'What can you watch at Croke Park?', a: ['Ice hockey', 'Horse races', 'Hurling and Gaelic football', 'Theatre plays'], c: 2, s: 'croke' },
  { q: 'What happens at the Forty Foot on Christmas Day?', a: ['A horse race', 'A cold swim in the sea', 'A football match', 'A fish market'], c: 1, s: 'fortyfoot' },
  { q: 'Who is Molly Malone?', a: ['A famous writer', 'A queen', 'The girl from a famous Dublin song', 'The first student at Trinity College'], c: 2, s: 'molly' },
  { q: "When did St Stephen's Green open for everybody?", a: ['1880', '1204', '1988', '2014'], c: 0, s: 'green' },
  { q: 'Why do people call the shopping centre at St Stephen\'s Green “the Wedding Cake”?', a: ['You can only buy cakes there.', 'It is white and looks like a big cake.', 'It has no windows.', 'A king got married there.'], c: 1, s: 'centre' },
  { q: 'What was destroyed at the Four Courts in 1922?', a: ['A ship', 'Hundreds of years of old papers', 'A famous painting', 'A zoo'], c: 1, s: 'fourcourts' },
  { q: 'When did the Great Famine in Ireland begin?', a: ['In 1916', 'In 1592', 'In 1845', 'In 1988'], c: 2, s: 'famine' },
];

export const POSTCARD = {
  task: 'Write a postcard to a friend or your family at home. Tell them about your day in Dublin.',
  phrases: ['Hi …! / Dear …,', 'Greetings from Dublin!', 'Today I visited …', 'First, I went to … Then I …', 'I saw …', 'Did you know that …?', 'My favourite place was … because …', 'It was amazing / interesting / really cool.', 'Tomorrow I want to …', 'Wish you were here!', 'See you soon, / Love, / Best wishes,'],
  pastVerbs: ['visited', 'went', 'saw', 'walked', 'crossed', 'learned', 'learnt', 'was', 'were', 'took', 'found', 'had', 'ate', 'met', 'helped', 'bought', 'heard', 'read', 'liked', 'loved', 'enjoyed', 'looked', 'talked', 'climbed', 'stood', 'watched', 'listened', 'explored', 'discovered', 'did', 'made', 'got', 'spent'],
};
