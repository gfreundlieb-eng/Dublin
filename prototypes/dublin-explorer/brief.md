# Game Brief: Dublin Explorer

> **Reverse-documented** from `prototypes/dublin-explorer/` (tag `baseline/dublin-explorer`), 2026-12-26.
> Read from the code and screenshots; the record is in `evidence/door.md`.

## In your words
After play: "normal map" (gemeint: Normal Maps für Oberflächen)
After play: "roughness mapping"
After play: "soft shadows"
After play: "Ambient occlusion"
After play: "Stärker machen" (die Ambient Occlusion)
After play: "Volumetric lighting"
After play: "Aces tone mapping"
After play: "Ich würde gerne den Style und von diesem Video für mein Dublin Spiel übernehmen"
After play: "Und den vibe"
After play: "Ich würde gerne noch mehr aus dem Video übernehmen. Ich würde auch gerne, dass die Figuren mehr so aussehen, vom Stil und Kleidung wie die in dem Video. Gerne auch Orte, die noch nicht in dem Spiel drin sind, die dort gezeigt werden, wie Croke Park oder Events wie das mit dem Nikolausmützen da reinspringen ins Wasser oder diese bunten Haustüren würde ich gerne übernehmen und generell, dass ich Dublin halt noch lebendiger mit Leuten, die ähnlich wie die im Video aussehen, aussieht und anfühlt."
After play: "Die Figuren sollen eher aussehen wie die Leute im Video und nicht wie Superhelden, bitte."

**Pitch:** Lauf mit deiner eigenen Figur durch Dublin, lies an zehn Sehenswürdigkeiten kurze englische Texte und wende das Wissen bei Touristen, im Quiz und auf einer Postkarte an. *(guessed)*

**Genre:** 3D-Lernspiel zum Erkunden; Englisch A2+/B1, Klasse 9 *(inferred (strong))*

**Controls:** Joystick oder WASD/Pfeiltasten; Ziehen = umsehen, zwei Finger oder Mausrad = Zoom; RUN/Shift = schneller; JUMP/Leertaste = springen; E/Enter = lesen oder sprechen; M = Karte; N = Notizbuch; Esc = schließen. *(inferred (strong))*

**Question:**

**Hooks:** Was man an einer Infotafel liest, braucht man danach in Gesprächen, im Quiz und auf der eigenen Postkarte. *(guessed)*

**Intent:** soft or no failure *(guessed)*

## Look and references
- Look: regnerischer Abend im Stil eines PS2-Spiels: oranger bis violetter Himmel, leuchtende Laternen und Fenster, nasser Boden mit Spiegelungen, Regen, gedämpfte Kleidung, kantigere Figuren und leichtes Filmkorn (`evening` 0 bringt den sonnigen Tag zurück); Leute mit normalem Körperbau in Jacken, Mänteln und Kapuzenjacken, mit Mützen, Schirmen und Einkaufstüten, dazu Gardaí und Straßenmusiker mit Gitarre; Merrion Square mit bunten Haustüren, Steintreppen und Herbstlaub; bunte georgianische Häuser, Kopfsteinpflaster, viele Passanten, Himmel mit Wolken; Pflaster, Ziegel, Stein, Fenster und Türen mit Relief und eigenem Glanz (Normal und Roughness Maps, nur im Grafikmodus „beautiful“): Glas spiegelt den Himmel, Putz und Ziegel bleiben matt; weiche Schatten, am Fuß scharf und mit dem Abstand weicher (nur „beautiful“); Ecken, Mauerfuß und Boden unter Figuren deutlich abgedunkelt (Ambient Occlusion, nur „beautiful“); warmer Dunst mit Lichtstrahlen, wenn man zur Sonne schaut (nur „beautiful“); filmische Farben mit mehr Kontrast, ohne überlaufendes Weiß (ACES, nur „beautiful“); Oberfläche in Grün, Gold und Creme. *(inferred (strong))*
- References: kurzes Video des Nutzers, Dublin als PS2-Spiel (Ha'penny Bridge bei Sonnenuntergang, Regennacht mit goldenen Spiegelungen); nur Stimmung und Stil, keine Bilder daraus
- View: 3D · Camera: Verfolgerkamera hinter der Figur, frei drehbar und zoombar. *(inferred (strong))*

## First minute
Man gestaltet seine Figur und gibt einen Namen ein. Danach erklärt eine Willkommenskarte Auftrag und Steuerung. Man steht am Generator Hostel in Smithfield, wo Mateo als erster Tourist eine Frage hat, und wählt auf der Karte ein Ziel, zu dem ein Pfeil führt. *(inferred (strong))*

## Challenge
Man kann nicht verlieren. Eine falsche Antwort kostet nur Punkte, und man darf es noch einmal versuchen. *(inferred (strong))*

## Core loop
- Ziel auf der Karte wählen und hinlaufen → neue Sehenswürdigkeit (+20 Punkte). *(inferred (strong))*
- Text lesen und Kontrollfrage beantworten → Punkte und Einträge im Notizbuch. *(inferred (strong))*
- Touristen mit dem Gelernten helfen → weitere Punkte. *(inferred (strong))*

## Goal & fail state
- Ziel: eine Klassenfahrt in fünf Kapiteln: Sophies Rucksack, Dublin entdecken (6 Sehenswürdigkeiten), Quiz und Postkarte, drei Tagesausflüge (ab 8, 12 und 16 Sehenswürdigkeiten), letzter Abend. Danach bleibt die Stadt offen: 17 Sehenswürdigkeiten, 18 Touristen, Freunde, Briefe, Abzeichen.
- Scheitern: gibt es nicht. *(inferred (strong))*

## Features
- [x] Figur gestalten (Körper, Haut, Haare, Kleidung, Name)
- [x] Dublin zu Fuß erkunden, mit Karte und Zielpfeil
- [x] 10 Infotafeln mit Text, deutschen Worthilfen, Kontrollfrage und Notizbuch
- [x] 11 Touristen mit Fragen
- [x] Quiz mit 18 Fragen
- [x] Fotos, Postkarte mit Checkliste und Urkunde
- [x] Croke Park mit Hurling-Spiel
- [x] Weihnachtsschwimmen mit Nikolausmützen am Forty Foot
- [x] Mehr Leben: Weihnachtslichter, Stände, Taxis, Bus, Postbote auf dem Rad, Pommesbude
- [x] Ton und Musik: Regen, Stadt, Straßenmusiker, Möwen, Stadion, mit Stummschalter
- [x] Statue von Molly Malone, St Stephen's Green mit Enten, Merrion Row
- [x] Antworten in gemischter Reihenfolge, Bildrate im Menü
- [x] Mission „The lost backpack“: fünf Gespräche zum Hören oder Lesen, Dubliner Wörter im Notizbuch
- [x] Luas: Straßenbahn von der O'Connell Street durch die neue Dawson Street zu St Stephen's Green, zum Mitfahren
- [x] Famine Memorial mit Segelschiff am Custom House Quay, 15. Sehenswürdigkeit
- [x] Feste Wände überall, Figuren mit Gewicht, Häuser mit Fenstern und Dächern auf allen Seiten
- [x] Leute aus der Nähe: verschiedene ruhige Gesichter, Hände mit Fingern, erkennbare Stoffe, Schals, Krawatten, Brillen
- [x] Straßenleben: Leute gehen in Läden und Pubs, warten auf die Luas, steigen ein und aus, viele mit Schirm
- [x] Drei Routen für je eine Schulstunde: fünf Orte, Quiz, Schreibaufgabe, Ergebnis für die Lehrkraft
- [x] Weiche, moderne Grafik statt Retro-Look: glatte Kleidung, runde Formen, kein Bildrauschen
- [x] Häuser mit Tiefe: zurückgesetzte Fenster und Türen, Fensterbänke, Ladenschilder; runde Lichterketten
- [x] Vokabeltrainer mit den Wörtern aus den Texten: verstehen, auswählen, schreiben; auch in der Luas
- [x] Zwei Stufen: Easy (kurze Texte, mehr Hilfe) und Challenge (lange Texte, offene Fragen)
- [x] Drei Alltagsgespräche: heißes Getränk bestellen, Geschenk kaufen, nach dem Weg fragen
- [x] Lesehilfen: „Aa“ auf jeder Karte (größere Schrift, mehr Abstand), beim Vorlesen wird der Satz markiert
- [x] Nine famous pubs with fronts of their own near or at their real places, with a pub spotter (iteration 29)
- [x] Clearer city map with zoom, moving, switches and names that never overlap (iteration 30)
- [x] Nineteen rooms to walk into: ten pubs, Long Room, Dining Hall, GPO, castle hall, cathedral, Storehouse with sky bar, cafe, hostel (iteration 31)
- [x] Eighteen shops one finds in Ireland (Irish gifts, Spar, Centra, Supermac's, Eason, Penneys, Butlers, Burdock), five kinds to walk into, shops on the map (iteration 32)
- [x] A real run: easy run, then sprint, with curves, braking and a camera that follows, in the manner of GTA (iteration 33)
- [x] Realistic look: dirt, runs of rain, moss and grain on walls and streets, colours like a photograph (iteration 34)
- [x] Mood of the PlayCanvas test in the game: pink mist, soft glow, stronger mirrors, darker edges (iteration 35)
- [x] Figures: hats that fit the head, hair that fits under them, slimmer shoes; joggers, hurlers and swimmers run properly (iteration 36)
- [x] Running: natural shoulders, straight back, arms that swing from the shoulder (iteration 37)
- [x] Keine unsichtbaren Wände mehr: Höfe, Gassen und Lücken, die offen aussehen, sind begehbar, in der Stadt und in den Häusern (iteration 38)
- [x] Himmel aus echten Aufnahmen (HDRI), Wolken, Nebelschwaden und Pfützen aus berechnetem Rauschen (iteration 39)
- [x] Wasser spiegelt, Haut und Blätter lassen Licht durch, Partikel in der Luft, Bewegungsunschärfe, Farbkorrektur je Ort (iteration 40)
- [x] Füße stehen überall auf dem sichtbaren Boden, Schienen liegen fest auf der Brücke, Grafik selbst wählbar (iteration 41)
- [x] Kein Festsitzen mehr nach der DART-Fahrt, Füße stehen auf der Treppe am Meer (iteration 42)
- [x] Schöne Grafik mit halb so vielen Dreiecken, Schärfe passt sich dem Tempo an, alle Effekte bleiben (iteration 43)
- [x] Reisepass mit Stempeln, Abzeichen, Rängen, Tagesaufgaben und 20 goldenen Kleeblättern (iteration 44)
- [x] Punkte in Läden ausgeben, neue Kleidung und Foto-Safari mit 12 Rätseln (iteration 45)
- [x] Drei Minispiele: Freischläge im Croke Park, Kellnern bei Bewley's, Trommeln mit der Pub-Band (iteration 46)
- [x] Briefe austragen nach englischer Wegbeschreibung, drei Gespräche mit Folgen (iteration 47)
- [x] Kriminalfall: Das Book of Kells ist weg, sechs Verdächtige, jedes Mal ein anderer Dieb (iteration 48)
- [x] Drei Freunde mit eigener Geschichte, Hund Biscuit als Begleiter, Möwen und Robben (iteration 49)
- [x] Wetter und Tageszeit wechseln; Weihnachten, St Patrick's Day mit Parade und Halloween mit versteckten Buchstaben (iteration 50)
- [x] Schnitzeljagd in zwei Teams und Lernübersicht mit Kopie für die Lehrkraft (iteration 51)
- [x] Robin und Alex als fertige Spielfiguren, klare Konturen, lebendigere Augen, bewegliche Haare, Jacken und Rucksäcke (iteration 52)
- [x] Startseite, drei geführte Routen ohne 3D, Stempelkarte, Klassenfahrt und Seite für Lehrkräfte (iteration 53)
- [x] Saoirse, Tadhg, Zuzia und Biscuit im neuen Stil, mit eigenen Gesichtern, Staturen und Gesten (iteration 54)
- [x] Körpergröße und Statur im Editor (iteration 55)
- [x] Lockereres Gehen und Stehen (iteration 56)
- [x] Mehr verschiedene Autos, LOOK LEFT und LOOK RIGHT auf der Straße (iteration 57)
- [x] Die Four Courts am Nordkai (iteration 58)
- [x] Das Glas-Kaufhaus am St Stephen's Green (iteration 59)
- [x] Echte Klänge aus ElevenLabs: Regen, Schritte, Möwen, Kamin, Café, Ladenglocke. (iteration 60)
- [x] Eigene Stimmen für 49 Figuren aus ElevenLabs statt der Computerstimme. (iteration 61)
- [x] Eine irische Erzählstimme liest die Texte der 17 Sehenswürdigkeiten vor (Challenge) (iteration 62)
- [x] Belebte Straßen brauchen rund 40 % weniger Dreiecke pro Bild, das Aussehen bleibt gleich. (iteration 63)
- [x] Leihräder an zehn Stationen und Taschengeld für den Tag (Essen, Souvenirs, Abendgespräch mit Sophie) (iteration 64)
- [x] Leben an den Quays: Kaffeewagen, Angler, Anwälte mit Perücken, freche Möwe, Lucía fragt nach dem Weg; Hostel-Katze, Sophie am Fenster, Souvenirs im Fahrradkorb (iteration 65)
- [x] Aufgenommene Stimmen am Kai; Pangur läuft mit, Fundstücke am Fenster, Musiker im Regen, Rauch und Lichter (iteration 66)
- [x] Fuenf gemuetliche Ecken; Sitzende und Musiker ohne Durchdringen (iteration 67)
- [x] Verlorene Socke, Kerzen in den Fenstern, Rotkehlchen, Postkarte nach Hause, Tee mit Mrs Kinsella (iteration 68)
- [x] Easter Egg: Mr. G sitzt in jedem Pub an der Bar (iteration 69)
- [x] Aufgenommene Stimmen beim Bezahlen, bei Fundstuecken und Pub-Geschichten; Brueckenschild haengt am Laternenbogen (iteration 70)
- [x] Mr. G verschenkt zehn bekritzelte Bierdeckel mit Redensarten; Stammplatz-Schild und Pub-Hund Crisps (iteration 71)
- [x] Eine Überraschung für alle, die alles geschafft haben (iteration 72)
- [x] Foto mit Mr. G über jedem Kamin, ein Zettel, ein Tee aufs Haus, ein Schal und eine eigene Stimme für Mr. G (iteration 73)
- [x] Mr. G spricht nur noch mit seiner eigenen Stimme (iteration 74)
- [x] Schal für Crisps, Spieluhr im Pub, „The usual?“ und ein Gästebuch im Hostel (iteration 75)
- [x] Tagesausflug nach Howth mit Hafen, Robben, Klippenweg und zwei Pubs (iteration 76)
- [x] Howth: Der Gehweg vor den Häusern ist frei, man kommt zu Fuß in beide Pubs (iteration 77)
- [x] Nach dem Neuladen beginnt man an der Tür, durch die man gegangen ist, nicht an der O'Connell Bridge (iteration 78)
- [x] Howth: Hafenkatze, Seemannsknoten, Postkarte fürs Hostel und die Rückfahrt im DART mit der schlafenden Sophie (iteration 79)
- [x] Tagesausflug nach Glendalough: Busfahrt durch die Wicklow Mountains, Rundturm, zwei Seen, Wasserfall und zwei Pubs (iteration 80)
- [x] Glendalough gemütlich: Stempelheft, nasse Socken und Bramble, Kakao unter Sternen, Handschuhe von Breda (iteration 81)
- [x] Tagesausflug zu den Cliffs of Moher: Busfahrt nach Westen, Klippenweg mit Wind, O'Brien's Tower, zwei Pubs in Doolin und Sonnenuntergang mit allen (iteration 82)
- [x] Cliffs of Moher: Kuh auf dem Weg, glatter Stein, Carmels Lied, Postkarte von Hank (iteration 83)
- [x] Hostel-Abende: Finns Drachen, Sophies Scones, gelbe Gummistiefel für Pfützen, Gästebuchseite nach jedem Ausflug (iteration 84)
- [x] Runde 85: Con löscht abends die Lampen bis auf die Lichterkette, Pangur schläft auf der Matte, Snap gegen Freya, Sternschnuppe mit Wunsch auf der Bank. (iteration 85)
- [x] Runde 86: Hinsetzen in Bus und DART; der Becher bleibt nicht mehr in der Hand. (iteration 86)
- [x] Absturzschutz mit Rückkehr an die alte Stelle, weniger Speicher; Bild auf der beschlagenen Scheibe, Bonbon, Decke auf der Heimfahrt, Bredas Strickmuster (iteration 87)
- [x] Breda dienstags bei Mrs Kinsella, Brambles Sockenversteck, Tee für Mossy mit gedimmtem Licht, Bild des Mädchens auf der Scheibe (iteration 88)
- [x] Klassenfahrt in fünf Kapiteln mit einem Vorschlag für den nächsten Schritt (iteration 89)
- [x] Neue Orte: Christ Church mit Dublinia und Windmühlenturm, Merrion Square mit Oscar Wilde, Custom House, Samuel Beckett Bridge, Moore Street Market (iteration 90)
- [x] Westliche Kais, Garden of Remembrance und 13 kleine Orte mit blauer Plakette (iteration 91)
- [x] Phoenix Park als eigenes Gebiet: Hirsche zählen, Laternen anzünden, Wellington-Obelisk, Haus des Präsidenten (iteration 92)
- [x] Thomas Street und James's Street mit Kirchen, Markt, Brunnen und Pilgerpass bis zum Storehouse (iteration 93)
- [x] Kilmainham Gaol: vier Räume und fünf Karten ohne Namen (iteration 94)
- [x] Die beiden Quays: echte Häuserfronten, sieben Orte und ein Liffey-Boot mit Reiseführer-Aufgabe (iteration 95)
- [x] Leere Straßen um St Stephen's Green und Patrick Street: elf Orte, Marsh's Library von innen, Aufgabe „The duck truce“ (iteration 96)
- [x] Merrion Square, College Street und Abbey Street mit elf Orten, Dead Zoo, Sweny's und der Zeitungsgeschichte (iteration 97)
- [x] Sechs leere Straßen mit 13 Orten, Pony-Geschichte zum Reiten und Haus in der Henrietta Street (iteration 98)
- [x] Die letzten leeren Straßen: vierzehn echte Orte (iteration 99)
- [x] Echter Ballflug, Gras das sich unter den Füßen biegt, räumliches Kaminfeuer (iteration 100)
- [x] Licht, Stofffalten, tiefes Pflaster, Nebel, Oberleitungen und neue Häuser nach Bauregeln (iteration 102)
- [x] Das alte Foto: eine offene Frage durch alle fünf Kapitel, Neugierfragen an jeder Sehenswürdigkeit, Taxi vor den Ausflügen (iteration 103)
- [x] Alles vertont, Molly Malone als Leitmusik, irische Lieder und Hintergrundgeräusche (iteration 104)
- [x] Iteration 105: Steuerung mit Xbox-Controller, zuerst nur in der privaten Testversion (iteration 105)
- [x] Iteration 106: Controller-Störungen behoben, zuerst nur in der privaten Testversion (iteration 106)
- [x] Iteration 107: Vollbild-Knopf, zuerst nur in der privaten Testversion (iteration 107)
- [x] Runde 108: Mission hat Vorrang, keine falsche Tasse, Sachen weglegen, Briefe an echte Personen, Spielstand-Code. (iteration 108)
- [x] Runde 109: Neuer Anfang mit Rose, Kaminecke mit Pinnwand, Notizbuch mit drei Spuren. (iteration 109)
- [x] Runde 110: Tagesablauf mit Uhr, Energie und Schlafen; Saoirses Konzert zum Miterleben. (iteration 110)
- [x] Runde 111: dunkle Gasse hinter dem Pub, Taschenalarm als Belohnung, R. K. + J. N. an der Wand. (iteration 111)
- [x] Runde 112: vier Spuren von Rose und Jack (Bewley's, O'Donoghue's, Nora, GPO); Liste der Sätze ohne Aufnahme. (iteration 112)
- [x] Rose und Jack sind vertont (iteration 113)
- [x] Jack ist immer eine Tür voraus; zwei neue Spuren; alle neuen Sätze vertont (iteration 114)
- [x] Finale am Spire: ein Tanz mit allen, denen man geholfen hat, und ein zweites Foto; alles vertont (iteration 115)
- [x] Ausflüge: Jacks Spuren selbst finden; Karte an den Hafen (iteration 116)
- [x] Quiz, Postkarte, Fahrten, Kleeblätter, Geschenke und Versprechen gehören zur Geschichte von Rose und Jack, alles vertont (iteration 117)
- [x] Sattel verschwindet unter der Jacke, helle Mauern werden nachts nicht mehr weiß (iteration 118)
- [x] 119: Gras in der Ferne sauber, Räder am Bordstein, Zurufe vertont, schneller bei beautiful (iteration 119)
- [x] Der Tag wandert weich von einer Tageszeit zur nächsten, endet um 23 Uhr, und Radfahren macht hungrig. (iteration 120)
- [x] Der erste Tag beginnt um 15 Uhr, und jeder Tag endet um 22 Uhr. (iteration 121)
- [x] Alle Leute auf den Ausflügen sprechen von selbst; der Zoo ist rundum eingezäunt (iteration 122)
- [x] Schöne Grafik mit halb so vielen Befehlen an den Grafikchip, gleiches Bild (iteration 123)
- [x] Bild wird nach einem Ruckler von selbst wieder scharf (iteration 124)
- [x] Messung im Menü der Testversion: was kostet auf diesem Gerät wie viel Zeit (iteration 125)
- [x] Knöpfe ohne Unschärfe, Schilder werden nur noch verschoben; Messung zeigt auch, was der Browser kostet (iteration 126)
- [x] Personen brauchen nur noch halb so viele Dreiecke und verdeckte Haut wird nicht mehr gerechnet (iteration 127)
- [x] Häuser und Boden haben eigene, schlankere Farbprogramme; Lichtstreifen, Lampenschein und Spiegel rechnen weniger (iteration 128)
- [x] Spiegelung, Blätter und Eckenschatten rechnen weniger, gleiches Bild (iteration 129)
- [x] Weniger Ruckler beim Laufen: Passanten werden gleichmäßiger berechnet (iteration 130)
- [x] Echte Stimmen auch bei wackliger Verbindung, keine Computerstimme mehr als Ersatz (iteration 131)
- [x] Nuala steht frei neben Molly Malone (iteration 132)
- [x] Richtiges Winken; Wettermeldung erst, wenn es wirklich trocken ist (iteration 133)
- [x] Sitzende Statuen stecken nicht mehr in ihren Bänken (iteration 134)
- [x] Straße ohne Streifen, Minimap, Icons erst in der Nähe (iteration 135)
- [x] Spiegelungen in Pfützen statt Streifen (iteration 136)
- [x] Anzeige oben entschlankt (iteration 137)
- [x] Pflaster endet am Straßenrand (iteration 138)
- [x] Bürgersteig läuft vor dem Pflaster durch (iteration 139)
- [x] Mrs Kinsellas Haus und die Bäckerei sitzen richtig in der Häuserreihe (iteration 140)
- [x] Andere Spieler live sehen (nur als Artifact mit Live-Raum)

## Keep

## Avoid

## Out of scope

## Build order
1. Das Spiel, wie es übernommen wurde: alle Features oben sind gebaut.

---
**Who it's for / what they feel:** Englischklassen der Stufe 9, vor allem auf Tablets. *(inferred (strong))*

**INTENT UNKNOWN:** warum diese Sehenswürdigkeiten gewählt wurden.
