# Plan: Rose und Jack als Herz des Spiels

Stand 2027-01-01: Einzelpunkte (Iteration 108) und Etappe 1 (Iteration 109) sind gebaut, ebenso der Tagesablauf und Saoirses Konzert (Iteration 110); Jack trifft man schon einmal unerkannt. Der Nutzer hat der Idee zugestimmt; Start erst,
wenn er wieder Nutzungslimit hat und es sagt. Zuerst nur private Testversion, öffentliches Spiel erst nach seinem Ja.

## Warum (Feedback aus dem Test)
- "Warum mache ich das hier alles?" Aufgaben fühlen sich lästig an, man huscht von Ort zu Ort, es bleibt wenig hängen.
- Die Fotogeschichte ist süß, aber zu spät und zu nebensächlich: Rose kommt erst nach Kapitel 3 zurück.
- Alles schon Gebaute muss mit der Geschichte verbunden sein, sonst ist es Beiwerk.
- Sammelstücke und Punkte gefallen und bleiben. Tablet mit "Beautiful" läuft gut. Laptop-Grafik (turbo): gestrichen.

## Regel
Alles hilft, Jack zu finden, Rose zu verstehen oder die beiden zusammenzubringen. Alles hängt zusammen, aber nur 8 bis 10
Stationen sind Pflicht. Immer 2 bis 3 Spuren zur Wahl. Gelesenes wird später an einem anderen Ort gebraucht (selbst folgern,
ohne Pfeil). Nach jedem Fund ein ruhiger Moment. Oben steht die offene Frage, nicht nur ein Ortsname. Keine Kapitel-Sperre.
Rose und Jack sind erfunden, Tafel-Fakten bleiben echt.

## Etappe 1 (zuerst bauen, dann testen)
1. Minute 1: Rose mit rotem Schal steht im Regen vor dem Hostel. "Eight o'clock. He's late. About sixty years late."
2. Sophies Rucksack: darin das fremde Foto. Man erkennt Rose.
3. Man zeigt es ihr: "Only Jack had this photo." Jack war also in Dublin. Rose zieht in wenigen Tagen weg.
4. Rose sitzt ab jetzt immer am Kamin in der Hostel-Lounge, reagiert auf jeden Fund. Pinnwand mit Fundstücken.
5. Sie gibt ihr Notizbuch von 1965 mit: die ersten drei Spuren. Im Hintergrund sieht man ab und zu Jack mit Mütze.
Achtung: Die heutige Geschichte (js/photo.js) widerspricht dem: Rose in Galway, jedes Jahr am 8. März am Spire, Frank kennt
ihren Namen. Neu ordnen. Alte Spielstände müssen weitergehen. Neue Sätze erst als Text, Aufnahmen später (wenig Credits).

## Danach: Verbindungen
**Gebaut in Iteration 112:** Bewley's, O'Donoghue's, Noras siebter Brief und GPO als freiwillige Spuren (TRACES in js/photo.js); jede bringt den nächsten Ausflug näher und kommt im Finale wieder vor. Aufgenommen in 113 und 114.
**Gebaut in Iteration 114:** Croke Park (Coach Mick, Jacks Medaille), Famine Memorial (Touristin Emily hat Jack getroffen), Jack dreimal kurz in der Stadt, immer eine Tür voraus (SEEN in js/photo.js). **Gebaut in Iteration 115:** das Finale am Spire mit allen, denen man geholfen hat (Party in js/photo.js). Offen: Quiz, Postkarte, Rad/Pony/Luas, Kleeblätter/Geschenke.
- GPO, Ha'penny Bridge, Trinity, Stephen's Green: Orte aus dem Notizbuch. Pubs: dort haben sie getanzt, ein Musiker erinnert sich.
- Trommel und Geige: ihr Lied lernen. Bewley's: Roses alte Schicht. Croke Park: Jack hat gespielt, Trainer hat das Mannschaftsfoto.
- Nora: ein nie angekommener Brief von Jack. Famine Memorial: Auswanderung. Touristen: haben Jack gesehen.
- Rad, Pony, Luas: schneller dort, wo Jack gesehen wurde. Kleeblätter, Geschenke: Schmuck für das Wiedersehen.
- Quiz: Rose prüft, ob man ihr Dublin kennt. Postkarte: Aufruf "Wer kennt Jack?", Antwort aus Howth.
- Howth, Glendalough, Moher: Jacks Reise. Finale: alle, denen man geholfen hat, sind da, das Lied wird gespielt.

## Einzelpunkte aus dem Test
1. Mission hat Vorrang: festivals.js take(), Knopf "Show me the next one" weg (lead('fest:0') ersetzt S.target). Alle lead()-Stellen prüfen.
2. Fehler, falsche Tasse: inside.js, jede Bestellung ruft hold(s.hand || 'cup'); GPO-Briefmarke ohne hand. Alle Theken in roomlore.js prüfen.
3. Weglegen: Geschenke (Geige, S.look.prop) zuerst in den Rucksack, schneller Knopf (auch Controller), weggelegt bleibt weggelegt.
4. Spielstand sichern: Code zum Kopieren und Einfügen. Offen: ob Safari den Stand nach dem Schließen behält.
5. Noras Briefe (letters.js): an allen sechs Zielen eine echte Person, "Give the letter" statt "I'm here!". Fehler: in Räumen
   wird mit Raumkoordinaten gemessen, dort klappt es nie. Barmann drinnen an der Theke; vor der Tür Hinweis hineinzugehen; im falschen
   Pub freundlicher Hinweis. "The red pub" und die Wegbeschreibungen bleiben. "I'm lost" gibt einen Tipp.

## Idee vom 2026-12-28: die dunkle Gasse (Easter Egg, freiwillig)
**Gebaut in Iteration 111.** Der Taschenalarm kommt erst danach als Belohnung (Entscheidung des Nutzers).
Lange Gasse hinter dem Auld Dubliner am Platz in Temple Bar, wo Saoirse spielt. Wer allein hineingeht: Licht und Musik werden
schwächer, ein aufdringlicher Fremder ("Are you on your own? Come with me, I know a shortcut."). Altersgerecht: nur Unbehagen,
keine Berührung, keine Gewalt, kein Scheitern. Der Spieler wählt: laut "No! Leave me alone!", umdrehen und ins Helle laufen,
Hilfe bei Saoirse, im Pub oder bei der Garda holen, 999 oder 112. Lauter Taschenalarm statt Pfefferspray (in Irland verboten).
Danach: Garda oder Saoirse lobt, nie Vorwurf ("It wasn't your fault"). Belohnung: Abzeichen "Street smart", Taschenalarm.
Vor dem Bau prüfen: Gasse im Spiel ansehen; Notruf und Rechtslage zum Pfefferspray mit Quelle belegen.

## Feedback vom 2026-12-28 (2)
Gut gefunden: Book Exchange (cosy.js), Gespräch mit Garda Byrne. Behalten, davon mehr: ruhige Gespräche mit echten Leuten.
- **Foto in Sophies Tasche wirkt unlogisch.** Aufgelöst wird es erst ganz am Ende (photo.js: Jack hat es auf der Bank neben dem
  Garda in die falsche Tasche gesteckt). Früher andeuten: Garda Byrne erzählt schon beim Rucksack von einem alten Mann mit Mütze,
  der auf der Bank saß und die gleiche blaue Tasche hatte. Sophie: "How did this get into my bag?" als offene Frage.
- **Tagesablauf wie bei den Sims.** Heute ist es immer Abend (config evening fest 1), obwohl es Taschengeld, Mittag- und Abendessen
  (purse.js) und den Abend mit Sophie gibt. Gewünscht: Der Tag vergeht, man muss essen, Schüler sind nicht die ganze Nacht draußen.
  Vorschlag: Morgen, Mittag, Nachmittag, Abend; Wechsel durch Handlungen der Geschichte, nicht durch eine Uhr im Nacken. Leiste
  "Energy": Hunger macht langsamer (nicht mehr rennen), nie Spielende; Suppe im Hostel ist kostenlos. Abends holt Sophie einen heim,
  Schlafen beendet den Tag. Rose' Abreise gibt die Zahl der Tage. Zuerst prüfen, wie Tageslicht heute aussieht und läuft.
- **Notruf für alle (gehört zur dunklen Gasse):** Weil die Gasse freiwillig ist, nennt Garda Byrne den Notruf 112 oder 999 schon im
  Gespräch beim Rucksack (Pflichtweg), mit kurzer Verständnisfrage. Wer später in die Gasse gerät, braucht die Nummer selbst wieder.

## Feedback vom 2026-12-28 (3): Saoirses Auftritt miterleben
Heute springt friends.js von Teil 2 ("Good luck tonight", man kann sogar "I'll be there" sagen) direkt zu Teil 3 "After the concert".
Neu dazwischen: der Auftritt am Abend im Pub (The Auld Dubliner oder ein anderer am Platz), vorhandene Teile nutzen: Pubraum, Band,
Gäste, Musik, Tanz (joinDance), Bodhrán (games.js drum). Ablauf: Saoirse ist nervös, man macht ihr Mut; sie spielt; man klatscht,
tanzt oder trommelt mit; Applaus. Verbindung: Sie spielt das Lied von Rose und Jack aus dem grünen Notenbuch. Der alte Mann, der sie
danach lobt (steht schon in Teil 3), ist Jack mit Mütze: Er geht, bevor man ihn sprechen kann. Teil 3 an "du warst dabei" anpassen.
Allgemein: Was das Spiel ankündigt, muss man erleben können. Alle anderen Versprechen in Dialogen darauf prüfen.

## Stand nach Runde 116
Ausflüge sind Jacks Reise zum Selberfinden: Christy mit dem Buch (Howth), Blumen auf der Bank (Upper Lake), Gästebuch am Turm
(Moher). Wer ohne Fund heimfährt, hört es wie bisher von Sophie. Neue Spur: Karte an den Hafen (Briefkasten am Liffey).

## Stand nach Runde 117
Das Quiz stellt Rose am Kamin, die Postkarte handelt von ihr, nach dem Ende kommt ein Brief von Rose und Jack. Auf Leihrad, Luas und Pony
hört man je einmal von Jack. Gefundene Kleeblätter hängen als Lichter über dem Fest, ein gekauftes Geschenk kann man den beiden geben.
Zuzias Lied und Saoirses Spiel im Pub sind jetzt erlebbar. Im Brazen Head: zwei rote Limonaden. Alle neuen Sätze sind aufgenommen.
Vom Plan ist nichts mehr offen; es fehlt der Test durch Menschen.
