# Brought in: dublin-explorer

- From: `/tmp/claude-0/s/629875037161/scratchpad/dublin-explorer` (folder), 2026-12-26
- Baseline: the tag `baseline/dublin-explorer`, holding only the game's files as they came in
- The original was not changed. Its history, if it had one, stays with it.

| File | Bytes | SHA-256 |
|---|---|---|
| `assets/char_f.bin.json` | 1710545 | `e1c8d875fafb9fe0c545b8448c3bbf5a736c2116dd6f7af914a827cf96f5e052` |
| `assets/char_f.json` | 7781 | `ba2d2d45033f5e20bb55ed8bbea33cc35091c09ff36ffecc9a135797af929f6f` |
| `assets/char_m.bin.json` | 1706777 | `4580de8fd1d245223d1d7f509216bdfc7010f99e654690e3b45674646af500df` |
| `assets/char_m.json` | 7545 | `90aca948beebfda60b7b3ef28a952bc26cfe6c50b4c59e27be706073a804d69b` |
| `assets/eye.jpg` | 2626 | `2a58da155b7e085620b57d174a2e330286f4207957a934ab8448642eebbf3608` |
| `assets/hair1.jpg` | 31083 | `e55dffc308289a7c683d456b1955d84d35d31debe609751f68334600a8636d4a` |
| `assets/hair2.jpg` | 35974 | `c3048c0aca6827e3f31f0e69aa86661618db0bc1480213860b01d3cfe386b8ed` |
| `assets/kenney.bin.json` | 1303968 | `153f4bb83ffcfcb4a94f834d60e22a1b358240aa9d814fb9388b96d28129dd32` |
| `assets/kenney.json` | 4716 | `219ce264e028bfffe785a4ca9bc6e0d5e6cc7111d18de862dfda1771e5db3941` |
| `assets/kenney_colormap.png` | 7113 | `5e9313c9f34ab2fbb9e2c69f73c60b33f7085d4955deb9d4bcdf0809143881ec` |
| `assets/skin_f.jpg` | 51849 | `981f6b9dec1ef04659def79d4001f6fe3d5017f0f0dbaef912acd8ec0179506f` |
| `assets/skin_m.jpg` | 54287 | `12e0a2c7b42d7f97527c3521bed2ebfa95ddeb9df018c762eff9d67c06e7d3e9` |
| `index.html` | 16867 | `acc625962d8bc03fa3dbdf726401ad44b7148c9d052da0dba2b6a1229a2ed45d` |
| `js/assets.js` | 2143 | `430ae40f468e30c1b6b335db80ed743d7c30d2c41e8ac85a9f84e9480bd21ed1` |
| `js/builder.js` | 10455 | `3151100fdb64991a41295213c74517d12566e660829a3df7dccc0bf89338ca44` |
| `js/character.js` | 8094 | `9ba5215f468da036566db9c612d8dd6c266c5a5b7c4076467c285104ce03d6ce` |
| `js/content.js` | 18764 | `e2ff9b6dda62e4c0f72b4c07b1b6ef0ee7d3fd7240e4a9fd6ef36b854755cdfb` |
| `js/crowd.js` | 25802 | `4accb18abe2770d8fd72bad3e7504983d9645c3eb789cbafb3046e1ba34a0f51` |
| `js/game.js` | 53538 | `ccbe97aca3dbcf7d5c0448d60aa4036cd2d75cf4f4291d3bde57560a53e8181e` |
| `js/gl.js` | 19250 | `3e3e0eec719b15a31db194e996979db8095cf7ae363dba2afcae1fa08a9ebf36` |
| `js/landmarks.js` | 34492 | `3f5affce2c6bb25d67d4451843691a4ff740e9506d5680a3eff88d695e4701cd` |
| `js/layout.js` | 8998 | `7591a604588f93529ca5801e0ed5ea4fd6a12df599c23ac8cd3204d2ee2d71fc` |
| `js/math.js` | 6413 | `fd3bb726c6d9154cb5276f1cbed92da73d014b0f4f723806aaf3b80a26131d85` |
| `js/multi.js` | 4991 | `49b75a949357c1c05a476d84a87f3823f18f623cfea2dd57d0250af97346b862` |
| `js/textures.js` | 19274 | `de9605b693968879584d9a2b60e292f9d79db962d29e0f7c0de2d8d57fbd70da` |
| `js/world.js` | 28452 | `9d5baa4e4d79c720ff6f3bc06adcbe86d056e8bebdda1855595931a6361fbcb9` |

- Published source: the claude.ai artifact "Dublin Explorer" (version 1797873346-9339), downloaded file by file on 2026-12-26.

## Screenshots

- `evidence/baseline/`: **NOT ASSESSED.** The door's script opened the page from disk, where the browser blocks its modules. All four pictures show only the loading screen, although the script reported `drawn`. A later `--shots --check` compares only that loading screen and proves nothing about play.
- `evidence/baseline-served/`: the untouched game played through a local web server (Chromium, software rendering, 1280x800), 0 page errors. `first`, `start`, `play-10s`, `play-30s`: click "Start exploring", then `KeyW:3 KeyD:1 KeyW:2 Space` repeated. `extra-sight` was opened through the game's `__dbg` hook, not walked to; `extra-map` with KeyM.

## Read from the game

Read: `index.html`, `js/game.js` (long lines partly cut), `js/content.js` (long lines partly cut), `js/multi.js`; `js/layout.js` and `js/assets.js` in part.

| Feature | Where | Seen in |
|---|---|---|
| Character creator | `js/game.js` `openCreator`, `renderOpts` | `first.png` |
| Walking, map, target arrow | `js/game.js` `updatePlayer`, `openMap`, `updateTarget` | `play-10s.png`, `play-30s.png`, `extra-map.png`; arrow: code only |
| 10 info boards, glossary, check, notebook | `js/game.js` `openSight`, `openNotebook`; `js/content.js` `SIGHTS`, `GLOSSARY` | `extra-sight.png`; notebook: code only |
| 11 tourists | `js/game.js` `openTourist`; `js/content.js` `TOURISTS` | code only |
| Quiz, 14 questions | `js/game.js` `startQuiz`; `js/content.js` `QUIZ` | code only |
| Photos, postcard, certificate | `js/game.js` `takePhoto`, `openPostcard`, `openCert` | code only |
| Shared world | `js/multi.js` | code only |

**Not read:** `js/gl.js`, `js/math.js`, `js/textures.js`, `js/world.js`, `js/builder.js`, `js/character.js`, `js/landmarks.js`; `js/crowd.js` apart from its constants. How it feels was not assessed.

**Network:** the Nunito font from fonts.googleapis.com; the live room exists only inside a claude.ai artifact.

**Tuning values** (`js/game.js`): walk 2.1, run 5.2 (`updatePlayer`); jump 4.1 (`tryJump`), gravity 12 (`updatePlayer`); points: sight 20, check 10 or 5, tourist 15 or 5, quiz 10 per right answer, postcard 30; final tasks from 6 sights (`updateStats`). `js/crowd.js:16-19`: NEAR 70, ANIM_FAR 80, KEEP 118, DRAW_FAR 75.

**Counts:** `Math.random` 1, `Date.now` 0, `performance.now` 1.

## Iteration 1: values in config.js

The 12 gameplay values above now live in `config.js`; the crowd distances stay in `js/crowd.js`.

- Compared with `baseline/dublin-explorer` through a local server with a stepped clock: same positions for walking, running and jumping, same text on all 10 boards, same points for boards, 11 tourists, quiz and postcard, same certificate, 0 errors. This also exercised tourists, quiz, postcard and certificate, opened through `__dbg`.
- One rendered frame differed in 964 of 256,000 pixels; the baseline against itself differed in 441. Read as run-to-run rendering noise.
- `door-in.sh --shots --check` said `same` four times, but compares only the loading screen (see Screenshots): not evidence.

## Iteration 2: normal maps

`js/relief.js` builds them at load from height pictures painted beside each texture; no new asset files.

- Slope directions checked on a test block; in the render, upper edges are lit and lower edges dark.
- Same game logic as the baseline in the stepped-clock comparison, 0 errors, no WebGL error.
- Cost: frames took about 5 to 90% longer in software rendering, measured roughly beside another run. Not assessed on a real tablet.

## Iteration 3: roughness maps

Roughness sits in the normal map's third channel, painted beside each texture in `js/textures.js`; the shader (`mirror` in `js/gl.js`) reads it for the sun's glint and a mirrored sky.

- The mirrored houses are an invented row of roofs, not the real street opposite.
- Same game logic as the baseline in the stepped-clock comparison, 0 errors, no WebGL error.
- Cost: no clear slowdown against gloss_strength 0 in software rendering, but the runs scatter by about 25% and the map is still read at 0. The map now takes four bytes a texel instead of two (about 24 MB instead of 11 to 12 MB of graphics memory, calculated). Not assessed on a real tablet.
- Not covered: the modern Kenney buildings, characters, water.

## Iteration 4: soft shadows

`softShadow` in `js/gl.js`: 12 reads find how far away the blocker is, then up to 16 reads blur the edge by 4.5 cm per metre, at most 45 cm. `shadow_softness` 0 is the old shadow.

- Same game logic as the baseline in the stepped-clock comparison, 0 errors, no WebGL error.
- Known: a fine grain in wide blurs of thin things, such as the top of a lamp post's shadow. In motion it was not looked at.
- Shadows now fade out toward the edge of the shadow map (about 40 to 45 m from the player) instead of stopping at a line.
- Cost: 16% faster to 16% slower than `shadow_softness` 0 in software rendering, within the scatter of the runs. Not assessed on a real tablet, where the extra reads may weigh more.

## Iteration 5: ambient occlusion

`js/occlusion.js`: the view's depth at half size, twelve looks around each spot, a blur that stops at edges. The main shaders darken the ambient light with it, and the sun by 45% of that. First shown at strength 1, radius 0.8 m and without the sun; the user asked for more, so now 2 and 1 m, and no spot goes below 30%. `occlusion_strength` 0 skips all three passes.

- Same game logic as the baseline in the stepped-clock comparison, 0 errors, no WebGL error, also after two changes of window size.
- "Fast" mode: without the people, the picture is pixel for pixel the same as iteration 4. The people move between runs and were not compared.
- Known: it only knows what is on screen, so a dark corner can lighten when the thing beside it leaves the picture. In motion it was not looked at.
- Known: faint streaks on bright paving right in front of the feet, seen when enlarged.
- The window size check was made before it was made stronger.
- Cost: 11% faster to 36% slower than strength 0 in software rendering, within the scatter of the runs. Nearby buildings and people are drawn once more per frame. Not assessed on a real tablet.

## Iteration 6: volumetric light

`js/shafts.js`: at half size, 20 steps from the camera to the surface, at most 45 m, each asking the shadow map whether that air is in the sun; a blur joins them and the shaders add the glow. `light_shafts` 0 is off. It shares the depth picture with the ambient occlusion.

- Same game logic as the baseline in the stepped-clock comparison, 0 errors, no WebGL error, also after two changes of window size and with either effect alone.
- "Fast" mode: without the people, pixel for pixel the same as iteration 4.
- Known: mostly a soft glow with wide shafts at roof edges; narrow beams through leaves do not show. The sky toward the sun gets paler. In motion it was not looked at.
- Cost: 11% faster to 24% slower than `light_shafts` 0 in software rendering, within the scatter of the runs. Not assessed on a real tablet.

## Iteration 7: ACES tone mapping

`js/film.js`: Stephen Hill's fit of the ACES curves, at the end of each main shader, so no extra pass. The input uses 1.9 instead of the exact 2.2, because the game's colours were chosen without this curve and at 2.2 the shady side of Temple Bar went black (17% of the picture below 16 of 255; now 6%, before the change 1%).

- Same game logic as the baseline in the stepped-clock comparison, 0 errors, no WebGL error, also after two changes of window size.
- "Fast" mode and `film_look` 0: without the people, pixel for pixel as before.
- Plain white is gone: from 1.0% and 1.2% of the picture to 0 in the two brightest views.
- Known: sunlit sandstone and paving look paler and flatter, the sky a little greyer. People in the shade get darker.
- Cost: 18% faster to 10% slower than `film_look` 0 in software rendering, within the scatter of the runs. Not assessed on a real tablet.

## Iteration 8: rainy evening, PS2 look

`js/evening.js`, after a short video the user sent; its mood and style only, no picture or sound from it. The user chose "Regenabend" and a medium PS2 look. The street is drawn once more upside down at 40% size for the wet ground. The twelve nearest lamps and shop fronts give light. Which panes glow is painted in `js/textures.js` and kept in the free alpha channel of the normal maps. `evening` 0 is the sunny day.

- Same game logic as the baseline in the stepped-clock comparison, in the evening and by day, 0 errors, no WebGL error, also after two changes of window size and at both ends of every new slider. The comparison now draws at a smaller picture size, because at full size the evening ran into the time limit.
- `evening` 0: without the people, pixel for pixel the same as iteration 7, and in "fast" mode the same as before.
- "Fast" mode now shows the evening too, without the mirrored street and with half the rain.
- First version mirrored nothing on cobbles and pavements: the ground is up to 15 cm higher there and hid its own reflection. Fixed by leaving out the lowest 16 cm, so the reflections of feet are missing.
- Known: on bridges the ground does not mirror the street, because they are higher than the mirror. The river shows sky and lamps, not the houses. Rain also falls under roofs. The day/evening switch is only in the tweak panel. The facets on people are subtle.
- Cost: 9% to 74% slower than `evening` 0 in software rendering, the largest step so far. Not assessed on a real tablet; below 22 frames per second the game turns the effects down by itself. In motion it was not looked at.

## Iteration 9: people as in the video, coloured doors

`js/outfits.js` computes the clothes from the two character models at start: the tight clothes are cut straight and joined into few big facets; jackets, coats, hats and things to carry are added. `js/character.js` narrows the shoulders and neck, enlarges the head by 9% and brings the wide fighting stance to an upright, relaxed one (the user: "nicht wie Superhelden"). `js/terrace.js` builds the houses of the new Merrion Square, east of Trinity College. No outside models.

- Same game logic as the baseline in the stepped-clock comparison, in the evening and by day, 0 errors, no WebGL error, also after two changes of window size.
- Own character: Jacket, Hoodie, Coat, Flat cap, Beanie and Santa hat, each clicked through. Older saved characters still load; other players on an older version see a long-sleeved top instead.
- Statues keep their old shape. The day look is no longer identical to iteration 7, because the people and one street changed.
- Known: hands are always fists, as in the models. Beards and brows still look stern. Long hair can show through a cap.
- Known: Merrion Square lies nearer to Trinity than in reality and is a street without its park.
- Cost: between 20% faster and 1% slower than iteration 8 in two old places, in software rendering. Merrion Square is heavier than other streets; how much was not measured on its own. Not assessed on a real tablet.

## Iteration 10: Croke Park

`js/croke.js` builds the stadium at 60% of its size, `js/hurling.js` plays the match (Dublin v Galway, eight a side), both without outside models. `match_speed` in `config.js` sets the pace. The 22 supporters at the pitch are figures; the thousands in the stands are painted rows.

- Ten minutes of the match simulated: scores keep changing, no player leaves the pitch, the ball never rests for more than a second.
- A walker can get from the hostel to the info board (checked on the walking grid). The pitch and the stands are closed.
- Game logic: the same in the evening and by day, 0 errors. Differences from iteration 9 are the new content: 11 sights, 12 tourists, 15 quiz questions.
- Facts checked in two web searches: 82,300 places, bought by the GAA in 1913, named after Archbishop Croke, 21 November 1920 with 14 dead, UNESCO list 2018. Not found there and written from general knowledge: a goal is worth three points, the ball is called sliotar.
- Known: in reality Croke Park lies much farther from O'Connell Street, and a team has 15 players. No sound.
- Not assessed: a real tablet, motion as seen by a person, several players at once.

## Iteration 11: Christmas swim at the Forty Foot

`js/seaside.js` builds Dublin Bay and Sandycove, `js/swim.js` runs the swim, both without outside models. The DART connects Tara Street and Sandycove. `points_swim` in `config.js` sets the points for the first jump.

- Ten minutes of swimming simulated: 97 jumps, nobody stuck, no invalid positions.
- The player's own swim played through the game loop: run, jump, splash, swim, steps, own clothes back on, points once.
- DART both ways, the arrow to the DART stop, and the way on foot from the stop to the info board, the tourist and the edge: fine.
- Game logic: 12 sights, 13 tourists, 16 quiz questions, 0 errors. Smithfield, Merrion Square and Croke Park take as long to draw as in iteration 10.
- Facts checked in two web searches: about 250 years of swimming, once only for men, hundreds of swimmers at Christmas, Joyce's six nights in the tower in 1904, Ulysses begins there, tower built against Napoleon. Not checked: the Irish name Cuas an Ghainimh.
- Known: the headland is freely shaped, the DART is a jump and not a visible train. No sound.
- Not assessed: a real tablet, motion as seen by a person, several players at once.

## Iteration 12: life in the streets

`js/festive.js` builds lights, stalls, trees and the chip shop, `js/traffic.js` drives taxis, buses and bicycles and places the people, both without outside models. `traffic_speed` in `config.js` sets the pace, 0 stops all vehicles.

- Five minutes of traffic simulated at each of three places: no jam (longest wait 5 s when nobody stands in the lane), routes free everywhere, no invalid positions. Vehicles stop for the player as long as he or she stands in front of them, and nobody can walk through them.
- People and vehicles overlapped briefly 2 to 8 times in five minutes, most at College Green.
- Repaired on the way: about 20 walkers were moving about unseen inside a house in College Street. The last run still found 5 companions there; they cannot be seen from outside.
- Game logic: as in iteration 11, evening and day, 0 errors. A picture takes 16% longer in Grafton Street, 8% in Smithfield, the same in O'Connell Street (software drawing, one run each).
- Known: D'Olier Street ends at a house, so the traffic goes through Westmoreland Street and College Green. Nobody can get into the vehicles. No sound.
- Not assessed: a real tablet, motion as seen by a person, several players at once (each player sees his or her own traffic).

## Iteration 13: sound and music

`js/synth.js` calculates every sound, `js/sound.js` decides what is heard where. No audio files, no network. `sound_volume` and `music_volume` in `config.js` set the volume; the button at the top mutes everything, the menu switches the music alone, both are remembered.

- Measured, not heard: no invalid values, no clipping (peaks up to 0.84 per sound, up to 0.5 mixed in the game), about 1.1 s of calculation spread over the first seconds, about 20 MB.
- Mute button and music switch tried at tablet and phone size, 0 errors. The game gets quieter while a window is open.
- Melodies after O'Neill's collection of 1903 (Sweet Molly Malone, Garryowen, Miss McLeod's Reel) and the carol Deck the Halls.
- Not assessed: how it sounds to a person, a real tablet. On an iPhone or iPad the silent switch may mute it.

## Iteration 14: Molly Malone and St Stephen's Green

`js/green.js` builds the statue, the park and Merrion Row, `js/ducks.js` moves the birds and places people at the water. No outside models.

- Walking routes from Grafton Street to the statue, arch, bridge, fountain, bandstand, all gates and Merrion Square are free. Nobody stood in the lake or inside a house in a minute at each of two places; no bird left the water. After 20 s at the edge 8 of 18 birds were within 6 m.
- Repaired on the way: Merrion Square with its bright doors (iteration 9) could not be reached on foot. Merrion Row now leads there.
- A picture takes 6% longer in Grafton Street, 17% longer at Trinity where the statue stands, the same in Smithfield (software drawing, one run each).
- The statue stands at its first place (1988 to 2014), not in Suffolk Street where it is today; the text says so. The park is smaller than in reality and lies closer to Merrion Square.
- Known: where the bicycles ride in Dame Street 24 points of the route pass closer than 1 m to something; this was so before.
- Not assessed: a real tablet, motion as seen by a person, several players at once.

## Iteration 15: shuffled answers

The right answer used to be the first one almost everywhere. `answers()` in `js/game.js` now shuffles by the player's name, so neighbours see different orders. The menu shows the real number of pictures per second.

- Four player names tried: every check, tourist and quiz question can be solved, the right answers are spread over all places, 0 errors.
- The quiz verdict limits are now 80% and 55% of the questions.
- Not assessed: a real tablet; this is what the speed display is for.

## Iteration 16: the mission "The lost backpack"

`js/story.js` holds the texts, `js/voice.js` reads them aloud with voices already on the device (Irish first, then British). Voices that send text to a server are never used. Points are in `config.js` (`points_talk_first`, `points_talk_later`, `points_mission`).

- Played through with and without a voice: five people, thirteen questions, one wrong and one right answer each, 0 errors. The step, points and words are still there after a reload. Tablet and phone size looked at.
- Without an English voice, or with the sound off, the text is shown at once.
- Sights and tourists got the same Listen and Slowly buttons.
- Repaired on the way: shoes were only painted feet with visible toes. Everybody now wears real shoes; the swimmers at the Forty Foot stay barefoot.
- Not assessed: how the voices sound (the test used a silent stand-in), whether a school tablet has an Irish voice, whether the level fits a real class.

## Iteration 17: the Luas

`js/luas.js` lays the rails, places the stops and drives two trams; Dawson Street is new (`DAWSON` in `js/layout.js`). `tram_speed`, `tram_wait`, `tram_camera` and `points_tram` are in `config.js`. No outside models.

- Five minutes simulated at each of three places: 5 or 6 changes of direction, no tram touched a car or the other tram, longest stop on the line 6 s. In one run a tram passed 10 times closer than 1.1 m to somebody. One run had the test figure standing in a car lane; cars wait there without end, as before.
- Four rides in both directions reached their stop after 32 to 72 s. A button skips the ride.
- The rest of the city stayed the same: outside Dawson Street and Grafton Street only 53 of 8 million ground cells differ (poles, trees in a park). All sights and routes can be reached.
- Shorter than in reality: four stops; the real line has separate stops Dawson and St Stephen's Green, and its trams use different streets in each direction north of Trinity.
- Not assessed: motion as seen by a person, a real tablet, several players at once (each sees his or her own trams).

## Iteration 18: the Famine Memorial

`js/famine.js` builds the bronze figures, the dog, a three-masted ship and house fronts on both quays; the place is `FAMINE` in `js/layout.js`. No outside models. New board, words, check, tourist and quiz question.

- The board can be reached on foot; all sights still can. In the finished package four player names answered all checks, tourists and 19 quiz questions, 0 errors; mission and tram played through there as well.
- A picture takes 2% less time in Grafton Street, 5% more at Trinity, 10% more in Smithfield than before iterations 17 and 18 (software drawing, one run each, so within what one run can tell).
- Facts from a web search; the pages themselves could not be opened from here. Sources disagree on the number of figures (six or seven) and on how many people left Ireland, so the text gives no number of figures and says "at least one million".
- The figures are free inventions in the spirit of the original, not copies. The place lies about 40 m west of the real one, because the game's city ends there.
- Not assessed: a real tablet; whether the tone suits a real class.

## Iteration 19: solid walls, weight, houses on all sides

The user saw people walking through the bridge, and asked for better graphics and movement.

- Cause: the bridge walls ran 7 to 8 m past the river, across the quay pavements. They now end at the water. The Ha'penny and Millennium Bridges no longer reach into the road.
- `js/solid.js` closes the ground under everything solid between knee and head height, once while loading. Squares open although something solid stands there: 14,979 before, 532 after (mostly single squares at edges).
- One simulated minute at O'Connell Bridge: people inside walls 59.8 person-seconds before, 0 after. People standing still about as before (10 to 12%). Sudden jumps where a path ends 27 before, 6 after (another spot at the same bridge).
- Walkers push apart, look at the player for a moment, and turn back when the player blocks them. The player speeds up, runs out, slides along walls and leans; feet follow slopes and kerbs. New values in `config.js`: start_grip, stop_grip, air_grip, body_lean.
- Houses have windows on every side, pitched roofs and chimney pots; trees have uneven crowns with branches. Three lamps on O'Connell Bridge moved out of the lane of the cars.
- Grass blades were tried and taken out again: hardly visible, and they cost drawing time.
- Checks: all sights as reachable as before, mission on a phone size in the finished package, windows, DART and trams, 0 errors. Picture time in software drawing 1335/1133/729 ms before, 1358/1032/738 ms after.
- Not assessed: a real tablet; how the new movement feels in the hand; loading time on a tablet.

## Iteration 20: faces, hands and clothes up close

Close-ups of ten walkers showed angry brows, clenched fists, huge square stitches and a grey bar in place of a tie.

- Brows lie calmer and the furrow in the skin picture is lightened; lips and cheeks have colour. Each walker gets an own width of face, jaw, nose and corners of the mouth, worked out from the look, so the same person always looks the same.
- Relaxed hands with separate fingers are built in `js/outfits.js`; the old fists stay for whoever holds something, sits on a bicycle or plays the guitar.
- Cloth drawn in the shader: knitted, denim, herringbone wool, quilted, checked; finer weave that fades with distance. New: ties, scarves, gloves, thin glasses. No outside models or pictures.
- Checks: mission on a phone size in the finished package (13 correct), menus, DART, swimming, 0 errors. Picture time in software drawing 1271/950/763 ms, before 1358/1032/738 ms (one run each).
- Not assessed: a real tablet. Shoulders and sleeves keep their angular PlayStation 2 cut on purpose.

## Iteration 21: life in the streets

`js/streetlife.js`: walkers near the player take on errands. Nobody is added; whoever goes indoors starts again far away.

- 505 shops and pubs have a door, 458 of them can be reached; pubs got one, the door swings open and somebody goes in or comes out. Umbrellas are closed in the doorway.
- Up to five people wait at every Luas stop, turn towards the coming tram, get on; two to four get off. The tram waits up to five seconds for whoever is on the way.
- More umbrellas (about one walker in three), also in colours. New values: stop_people, shop_visits.
- Found on the way: light spots on dark jackets. First taken for tears in the cloth, which was wrong; folded facets were lit from the wrong side. Fixed in the shader.
- Checks: 45 simulated seconds at the GPO: two trams, 10 on, 6 off; Grafton Street: 6 in, 8 out; Temple Bar 8 in, 6 out. The player's ride Trinity direction, mission on a phone size in the finished package (13 correct), menus: 0 errors. Picture time 1093/912/743 ms, iteration 20 1271/950/763 ms (one run each).
- Not assessed: a real tablet; how busy it feels to a person.

## Iteration 22: three routes, each for one lesson

`js/routes.js`: the player picks a route in the welcome text or the menu. Five places in a row, the quiz questions about these five, four sentences to write with a checklist (past simple / tips and reasons / comparisons), then a result page for the teacher with ten words. Together the routes cover all fifteen sights. Free exploring and the mission are unchanged.

- Choosing a route puts the player in front of the first board. A place counts when its quick check is right; a closed board does not. One route at a time; it is saved and can be continued or stopped. A finished route gives points_route once.
- Fixed on the way: pins and names lay on top of the destination bar; a long name could push the bar off the screen.
- The writing checklist only looks for patterns. It does not check whether the English is right.
- Checks in the finished package: all three routes played by script from the welcome text to the result, on a phone size and a tablet size, with a board closed too early: 0 errors. A way on foot (or by DART) exists between all places: 966, 490 and 2510 game metres. Mission 13 correct, menus 0 errors.
- Not assessed: whether a class really needs 45 minutes. The third route is the longest walk (about 8 minutes at a run).

## Iteration 23: softer picture, no retro look

Asked for: less angular, less retro. This takes back the PlayStation 2 look of iteration 8; evening, rain and colours stay.

- `js/soft.js`: clothes come from the full model instead of a coarse one, cut loosely, ironed smooth; even hems and cuffs; hats, bags, shoes and umbrellas are round. A version with fewer triangles for people far away.
- Off by default: flat facets and film grain (ps2_look 0; 1 brings them back). Clothes stay a little muted.
- Round lanterns and posts, tree crowns lit as one round shape, leaves and railings with soft edges. Fine threads fade out where they would flicker.
- Slow devices: the game used to lower the sharpness first, down to 0.75 of the screen's own size, which looks blocky. Now dark corners, light shafts and mirrors go first, and it never goes below the screen's own size. Very fast devices get full sharpness.
- Found on the way: the soft leaf edges first made the rain almost invisible (fixed); a painted trouser seam looked like a tear; the coarse model for people far away had open seams.
- Checks in the finished package: mission 13 correct, one route, menus, tram ride Trinity direction: 0 errors. Loading: clothes take about 0.4 s here. Picture time 1484/1186/993 ms against 1256/1037/794 before (one run each, computed without a graphics chip).
- Not assessed: a real tablet. Passengers in the tram are still flat shapes, fairy lights still small cubes.

## Iteration 24: houses with depth, round lights, real tram passengers

Asked for: yes to "deeper windows and doors, round off the tram passengers and the fairy lights".

- `js/facade.js`: windows and doors lie 12 to 55 cm behind the wall. The shader works this out for each pixel, so it needs no extra shapes; plaster shows on the inner walls, the sun throws a shadow into the opening. `window_depth` in config.js (0 = flat).
- Real shapes that stick out: window sills, stone hoods, a band above the ground floor, name boards with a cornice and flat columns at shops and pubs. Only on street fronts of the ordinary houses and the terraces.
- Fairy lights, tree lights and stall lights are small balls. Passengers in the tram have rounded shoulders, faces and hair.
- Found on the way: one texture lookup slowed every wall down by a third (now only where a window is); dotted light lines along shop windows (fixed).
- The user measured Speed 53 on a phone with iteration 23.
- Checks: mission 13 correct, music route, menus, places reachable, people entering shops and boarding trams, tram ride: 0 errors. Picture time 1558/1194/1037 ms against 1459/1016/972 before (one run each, computed without a graphics chip).
- Not assessed: a real tablet. With "Graphics: fast" the windows stay flat. Landmarks have deep windows but no sills. Passengers in cars and buses are unchanged.

## Iteration 25: word trainer

Asked for: yes to "word trainer first, then two levels of difficulty".

- `js/words.js`: the green words of the found sights and the Dublin words of the mission, 71 in all, each in the sentence where the player met it. Three steps: understand it (four German meanings), choose it (gap), write it (gap, one spelling mistake gets a second try). Right = one step up, wrong = one step back and again at the end of the round. Known words return after some rounds.
- Six words a round (`words_round`), 2 points for a new step (`points_word`), never twice for the same step.
- Found in the notebook, on the Luas (the tram waits), after the mission and on the result of a route. The progress is saved.
- Found on the way: a dialog moved the focus to its close button after a moment, so a quick Enter could close it (fixed). On low screens the head of all dialogs is smaller now.
- Checks: 20 steps of a played test on 780x360 and 390x844, castle route: errors none.
- Not assessed: typing on the keyboard of a real tablet; whether six words are the right number for a class.

## Iteration 26: two levels, Easy and Challenge

Asked for: yes to "word trainer first, then two levels of difficulty".

- `js/levels.js`: 15 short texts for Easy (40 to 80 words; Challenge keeps the long ones, 73 to 180) and 15 open questions for Challenge. The short texts and examples say only what the checked texts say.
- Easy: German words under the text; after a wrong answer the right paragraph turns yellow; three answers in a quiz, not four; the text of the mission is shown at once; 3 sentences after a route, 40 words on the postcard.
- Challenge: an open question at every sight with two ways to start; from 10 words on it is saved in the notebook (5 points, once) next to an example to compare. The game does not judge the answer. 5 sentences after a route, 60 words on the postcard.
- The level is chosen on the start screen (Easy is set), changed in the menu, kept by "Start again". A saved game from before goes on with the long texts. The word trainer asks only about words of the level's texts (56 or 71).
- On the way: the start screen shows more on a phone held sideways.
- Checks: every sight and the whole quiz in both levels on 780x360 and 390x844; mission, freedom route, menus, tram ride, creator: errors none.
- Not assessed: whether the short texts are right for the user's weaker pupils.

## Iteration 27: three everyday conversations

Asked for: yes to "three real everyday conversations: cafe, shop, asking the way".

- `js/chats.js`: Ciara (hot drinks) and Declan (Christmas gifts) take the place of the sellers at two stalls in Grafton Street, Mr Kavanagh stands in Westmoreland Street near the river. 6, 7 and 6 steps.
- Several answers can be right, and the talk goes on with what was chosen (drink, price and change, present, colour). Wrong answers are typical German mistakes (become, map, receipt, "I will"), each with its own hint.
- Easy: the task in German too, sentences to choose. Challenge: two sentences of each talk are built word by word; right words at the start stay.
- Asking the way has a small map; the way fits the real streets and the ones of the game (Westmoreland Street to the end, Trinity on the left).
- At the end: useful sentences for the notebook and the whole talk to read aloud. 20 points, once (`points_chat`).
- Low screens show the talk and the task side by side.
- Checks: all three talks in both levels with every wrong answer on 780x360 and 390x844; mission, music route, menus, both levels, street life: errors none.
- Not assessed: how the voices sound on a real tablet. There is no voice in the test browser, so listening was not tested here.

## Iteration 28: Lesehilfen

- Asked: "Ja" to larger letters, more space between lines, and marking the sentence that is read aloud.
- New `js/reading.js`: the "Aa" button at the top of every card opens two switches, larger letters and more space (lines, letters, words). They are saved in `S.read` and stay after "Start again".
- `js/voice.js` takes a list of sentences and reports which one begins. The same split is used for reading and for marking, so both always agree; a dot inside a number no longer ends a sentence.
- Marked: sight texts, mission, tourists, the three conversations. Links to words inside a sentence still open.
- Checked on 780x360 and 390x844 with a stand-in voice: 119 sentences in Easy and 165 in Challenge are marked one by one, the marked sentence is in view, no card is wider than the screen, conversations still 16 ok.
- Not checked: a real voice on a real tablet (the test browser has none).

## Iteration 29: Pubs

- Asked: more iconic pubs with their beautiful fronts, where they really stand.
- New `js/pubs.js` (fronts), `js/pubsigns.js` (name boards, tiles, coloured glass, wall picture, mosaic; all drawn by code), `js/publore.js` (nine cards with a short text and one question, `points_pub` 5), places in `PUBS` in `js/layout.js`. Houses at these places are left out, their shop doors move to the pub.
- At their real street: The Palace Bar, Oliver St. John Gogarty, The Auld Dubliner, The Quays, The Brazen Head, The Cobblestone, The Oval. Only near, and the card says so: The Stag's Head (Dame Court does not exist in the game), O'Donoghue's (Merrion Row does not exist).
- Assumed, not found in a source: colours of O'Donoghue's; the Oval on the north side; the oval window; what the wall pictures show; the exact number of windows. Gogarty's: sources say yellow, the buildings survey says red brick above; built yellow.
- Sources (read as search summaries, the pages themselves were not reachable): buildingsofireland.ie 50020224, 50020228, 50080525, 50010405, 50910216, 50100283; irishtimes.com; visitdublin.com; cobblestonepub.ie; archiseek.com; Wikipedia (The Brazen Head, The Cobblestone, The Stag's Head, O'Donoghue's, James Joyce Tower); thedublinpublopedia.com; theirishroadtrip.com; travelwithintent.com. The Oval: destroyed 1916 in all sources, rebuilt 1917-18 in most, one says open again 1922.
- Checked on 780x360 and 390x844: all nine reached on foot, the yard of the Brazen Head too; card, wrong and right answer, points once, arrow to a pub, notebook, reset; conversations 16 ok, mission, one route, tram, street life, menus. Triangles 1,136,251 -> 1,148,317 (+1 %); no clear difference in drawing time in the test browser.
- Not checked: the speed on a real phone.

## Iteration 30: Karte mit Zoom

- Asked: "Die Karte etwas uebersichtlicher mit Zoom Funktion machen".
- New `js/map.js` in place of the fixed drawing in `js/game.js`: zoom 1 to 12 (`map_zoom_max`), moving, "where am I" and "whole city". Names are placed by importance and left out where there is no room; pubs, people and street names appear as you zoom in.
- Switches for sights, pubs, people and transport, saved in `S.map`; they also take the place of the legend. A tap on a sign shows what it is, with "Show me the way" (before, a tap set the destination at once).
- On a tall screen the map opens close to the player, on a wide one with the whole city.
- One finger scrolls the card while the whole city is shown, and moves the map once it is zoomed in.
- Checked on 780x360 and 390x844: 28 checks each ok (buttons, dragging, wheel, two fingers, limits, tapping, arrow, switches, keys, list). Found and fixed on the way: a style name of the new switches also changed the character editor.
- Not checked: a real touch screen.

## Iteration 31: Innenräume

- Asked: as many pubs and other buildings as possible to walk into; people have fun, it looks like a pub; Trinity, the Book of Kells, Guinness, wherever it makes sense.
- New `js/rooms.js` (room tools and 19 rooms), `js/roomlore.js` (texts), `js/inside.js` (doors, people, cards), `js/roomart.js` (books, bottles, pictures, glass, pages; drawn by code). A room is built when its door is opened; the last three stay in memory.
- Rooms: the nine pubs, The Temple Bar Pub, Long Room, Dining Hall, GPO, St Patrick's Hall, St Patrick's Cathedral, Guinness Storehouse, Gravity Bar (by lift), Bewley's Cafe, hostel lounge.
- To do inside: 51 finds (short texts with a question, Dublin expressions, ordering politely), `points_find` 3 each, once; choose a song, dance. The player orders no alcohol; guests have dark stout on the tables.
- New sounds: a pub band (guitar, fiddle, bodhran) plays Miss McLeod's Reel and Garryowen, calculated when first needed.
- From sources: Long Room about 65 m, roof raised 1860, harp 15th century (tcd.ie, Wikipedia); Storehouse pint-shaped atrium, 14 million pints, lease 1759 for 9,000 years at 45 pounds (Wikipedia Guinness Storehouse, ireland.com, guinness-storehouse.com); Cuchulainn statue in the GPO 1935, GPO open again 1929 (irishtimes.com, ria.ie, Wikipedia); Door of Reconciliation 1492, Swift dean 1713-1745 (stpatrickscathedral.ie); presidents since 1938 in St Patrick's Hall (dublincastle.ie, gov.ie); Dining Hall 1760s (tcd.ie, archiseek.com); Bewley's 1927, windows by Harry Clarke (visitdublin.com, Wikipedia); under-18s in pubs until 9 pm, 10 pm May to September (citizensinformationboard.ie).
- Invented or simplified: all floor plans, pictures, colours of most pub rooms, notes on the wall of the Brazen Head (the card says so), the pages of the Book of Kells (free drawings), harp and book standing in the Long Room itself, the choir, the dance in the castle, the hostel lounge. The door of Bewley's is placed about halfway along Grafton Street.
- Not claimed: whether the Old Library is open at the moment (sources disagree).
- Also fixed: on tall phones the numbers at the top overlapped and the sign below covered two buttons.
- Checked on 780x360 and 390x844: 18 doors reached on foot, every room and every card, lift, dance, walls, camera, map and notebook inside, reset; older tests: pubs 10 ok, conversations 16 ok, map 28 ok, mission 13, tram. Drawing time inside not above the street in the test browser (442-737 ms against 732 ms, software drawing).
- Not checked: a real phone; how the music sounds to people.

## Iteration 32: Läden

- Asked: Irish gift shops here and there, Spar, Supermac's and typical shops one finds in Ireland, so that the city feels more alive.
- New `js/shops.js` (18 shop fronts on houses that were there already, each at the house nearest to a point), `js/shopart.js` (name boards in ordinary letters, no logo copied; things to buy; all drawn by code). Five new rooms in `js/rooms.js`: gift shop, corner shop, Supermac's, Eason, Leo Burdock; 16 new finds. Shops with several doors share one room, one comes out where one went in. Map: a switch for shops.
- At their real street: Supermac's 2 Westmoreland Street and 45-46 O'Connell Street Lower (just-eat.ie, inyourpocket.com); Carrolls 57 Upper O'Connell Street, 37 Grafton Street, Dame Street, first shop in Westmoreland Street (inyourpocket.com, discoverireland.ie, carrollsirishgifts.com); Eason O'Connell Street; Penneys, really in Mary Street, stands at the end of Henry Street because Mary Street is not in the game (primark.com, buildingsofireland.ie); Butlers Henry Street and first shop Grafton Street 1989 (butlerschocolates.com, Wikipedia; one source says cafes closed in 2025); Leo Burdock 2 Werburgh Street (leoburdock.com, dublin.ie).
- Assumed: where the four Spar and two Centra shops stand. Invented: The Lucky Sheep, all interiors, prices, front designs.
- Facts in the texts: Pat McDonagh, teacher, Ballinasloe 1978 (irishtimes.com, Wikipedia); Burdock since 1913, coal fire until 1991 (leoburdock.com, dublin.ie); chicken fillet roll known since Spar made it popular about 2002 (charfoodguide.com). From general knowledge, not looked up again: Aran jumper, shamrock, marked sheep, Bloomsday, "one and one".
- Checked on 780x360 and 390x844: 33 doors on foot, in and out of all 15 shop doors at the same place, 67 finds; older tests: pubs 10 ok, map 28 ok, conversations 16 ok, mission 13, one route, tram; no page errors. Drawing time in the shops below the street (software drawing).
- Not checked: a real phone.

## Iteration 33: Rennen

- Asked: the running of the player is not fast and not real enough; more in the style of GTA.
- Found: the jog clip lifted the hips by 25 cm at every step, took strides of 5 m, and its feet slid 1.4 m/s over the ground.
- New `js/run.js`: the pose is calculated from tables of hip, knee and foot angles over a stride (my own numbers, from general knowledge of running), between easy run and sprint. Used for the player and for other players seen live; joggers in the crowd keep the clip.
- Run 6 m/s at once, sprint 9 m/s after about 1.5 s; wider curves, brakes before turning back, about 1 m to stop; inside houses at most 3.8 m/s. Camera widens, falls back a little and swings behind. Step sounds follow the length of the steps. Seven values in config.js.
- Checked: both bodies; feet slide 0.2 m/s; 507 m of running against walls at 20 pictures a second, never through one; 16 checks of the rooms, map, route, tram and mission as before, no page errors.
- Not checked: how it feels on a real phone.

## Iteration 34: realistischer Stil

- Asked: test pictures of the street in three styles (realistic, comic, painted); chosen: the realistic one.
- New `js/wear.js`: uneven colour, fine grain close by, dark runs of rain, dirty foot of the wall, moss; glass, leaves and moving things stay clean, inside houses only a third of it and no runs. `js/film.js`: calmer colours, deeper shadows, a trace of grain. `wear` and `photo_look` in config.js, 0 = the look before. Only with Graphics: beautiful.
- Calculated, no photographs; photographed textures would look more real still.
- Tried outside the game (not in this repository): the PlayCanvas engine in place of `js/gl.js`, with the rest of the game unchanged. Streets, park, two pubs, people, rain and wet ground worked; open were spots on some walls, window depth, faces, shadows inside houses, and the speed on phones. The bundle was 2.8 MB instead of 0.9 MB of code.
- Checked: as in iteration 33, both together; drawing time in software about the same as before (1.3 to 1.9 s a picture at 1280x720, before and after).
- Not checked: speed on a real phone.

## Iteration 35: Stimmung wie im PlayCanvas-Test

- Asked: build the mood of the PlayCanvas pictures into the present game.
- New `js/glow.js`: bright windows, lamps and sky glow into the picture (copy of the finished picture, small copies as blur), darker edges, a light veil of mist; weaker inside houses. `js/evening.js`: a second evening with pink mist and pastel sky, softer and stronger mirrors on wet ground; floodlights of Croke Park weaker, because players were too bright. `mist_mood`, `soft_glow`, `dark_edges` in config.js, 0 = as before.
- Glow and edges only with the richest picture; slower devices leave them out by themselves.
- Checked: streets, park, sea, stadium, pub; the glow costs about 15 to 30 % of the drawing time in software (1.85 to 2.2-2.4 s a picture at 1280x720).
- Not checked: speed on a real phone.

## Iteration 36: Hüte, Frisuren, Schuhe, alle rennen

- Asked: the proportions look wrong with hats and some hair; go over the figures in more detail. And: do what was still open.
- Found by measuring the heads: half as wide as 7.8 cm, but hats up to 13.5 to 15.8 cm; hair came through hats; the short hair on the woman's head sat under the skin at the back.
- New `js/hats.js`: knitted hat, flat cap, Santa hat, police cap and hurling helmet drawn round the measured skull, rim higher in front than behind. Hair is lifted out of the skin and pressed flat under a hat; two buns become long hair under a hat; grey hair is not worn in buns.
- Shoes a fifth narrower and a little shorter.
- Joggers, hurlers and swimmers use the run of iteration 33, joggers with smaller steps.
- A mistake found and mended on the way: the run wrote its speed into `pace`, which hurlers use for their top speed, so the match stood still; it is `runAt` now.
- Checked: five hats and six kinds of hair on both bodies from the front, side and back; the match and the swim run; 16 checks of the rooms, map, route, chats, tram, mission; no page errors. Loading takes about half a second longer on the test computer.
- Not checked: a real phone.

## Iteration 37: Schultern beim Rennen

- Asked: speed is good, but the shoulders look very strange; more natural.
- Found: in `js/run.js` the step that carries the new pose over to the skin of the body stood behind a comment sign. The arms followed the new pose, the body kept the stooped one of the old clip, and the sleeves were torn into points at the shoulders.
- Now back, shoulders, arms and head are calculated together, from the pose the body was made in: shoulders turn against the legs, hang loose, arms swing from the shoulder, elbows bent, the head stays calm; more lean in a sprint.
- Checked: both bodies in six moments of a stride from behind, the side and the front; speed, braking and walls as before; the match; 16 checks of the rooms; no page errors.

## Iteration 38: no more invisible walls

Asked: check everything for bugs; in some places that look open one cannot walk through.
Found: only streets and squares had been declared walkable, all ground beside them was closed. 279 places, about 33,500 m2 of visible free ground. Also: the arcade of the Old Library, the paving round Croke Park and free corners of L-shaped houses were closed; feet sank 33 cm into the steps of the GPO; in the Dining Hall one arrived in the middle of a group of people and could not move; one could walk through the kitchen counters of the two chip shops; a corner of the burger restaurant was shut off by the queue.
Changed: free ground beside the streets is opened when the city is built (`js/solid.js`), gaps of 0.7 m and more between houses are measured ways (`js/gaps.js`), the other places one by one.
Checked: visible geometry compared with the walking grid on 25 cm squares: 372 m2 left, of it 125 m2 flower beds, the rest slits and bushes. The same comparison for all rooms: only stages, the altar and similar stay closed, every spot can be reached. 17,900 random runs in the city: never inside a wall, nobody trapped. Picture: before (red = closed) and after.

## Iteration 39: photographed sky and procedural noise

Asked: procedural noise, HDRI sky (first two of a list of seven).
Changed: `js/sky.js` two photographed skies with their full range of light, day and dusk; behind the houses, in glass and water, and as the colour of the light from each direction. `js/noise.js` layers of bent noise: drifting clouds, banks of mist, puddles with ragged edges. Tuning: photo_sky, noise_detail. Also: the rings of raindrops had been behind a comment and never showed; they do now.
Checked: the same eight places before and after, day and evening; the sunset first burned out to white and was brought back to gold.

## Iteration 40: reflections on water, skin, particles, motion blur, colour grade

Asked: PLANAR REFLECTION, SUBSURFACE SCATTERING, PARTICLES, MOTION BLUR, COLOR GRADE
Changed: Water mirrors houses and bridges (js/evening.js, evidence/it40-mirror-lake.png); warm light through skin and leaves (js/skin.js); breath, smoke, steam, leaves, splashes, dust, sparks (js/particles.js); motion blur with a sharp player (js/blur.js); colour grade per place (js/grade.js); the dark holes under the arms of jumpers are gone; knobs water_mirror, skin_depth, particles, motion_blur, colour_grade
Checked: runtest, in32 in both formats, miss, three routes, map, tram, chat, pub without errors; also without the sky file and with both weaker graphics levels; about 0 to 30 percent more work per picture in the software renderer, not measured on a phone

## Iteration 41: feet on the ground, rails on the bridge, graphics by choice

Asked: Feet vanish in the bridge; the bed of the rails on O'Connell Bridge is there and not there; graphics must not switch by itself, beautiful as an option (tablet: 8 pictures per second at first, 34 on fast)
Changed: The height for the feet is read off the ground as drawn (js/feet.js), the rails are laid on it (layRails); bridge ends without a step, kerbs on stone bridges, asphalt in Dawson Street; menu: automatic, beautiful, medium, fast, remembered, a choice never loses effects (only sharpness below 20 pictures per second); automatic reacts in real time; near things are drawn first, the sky last
Checked: feet.js over the whole city: ground within 4.5 cm on 257,000 of 260,500 m2, before 162,500 within 3 cm; runtest, in32, miss, three routes, chat, tram, graphics menu without errors; 9 to 25 percent less work per picture in the software renderer; not measured on a tablet

## Iteration 42: way out of the station, feet on the steps by the sea

Asked: After the swim in Sandycove the feet vanish in the steps; back in Dublin by DART one is stuck between houses and cannot get out
Changed: Yards without a way out are closed while loading (closeYards in js/solid.js), so the DART arrives in the street in front of Tara Street; climbing out of the sea the feet follow the real steps (js/swim.js, js/character.js)
Checked: isle.js: 18 closed-in places before (960 m2), none now, every sight, stop, door and speaker can be reached; dart.js: swim, DART, run to the Spire in 44 s, before: no way out; a game saved in the yard starts at Smithfield; feet at most 9 cm in a step while swinging, before 66 cm; runtest, in32, miss, two routes, chat, tram without errors

## Iteration 43: the beautiful graphics run more smoothly on a tablet

Asked: Make the beautiful graphics smoother on the tablet (8 pictures per second)
Changed: People in shadows, mirrors, the depth picture and far away are drawn with a coarse shape (js/coarse.js); solid things and leaves have their own programs, so hidden points cost nothing; mirrors are redrawn every second picture and looked up where they were; noise comes from a small picture; motion blur and glow are one step with one copy (js/finish.js); no shadow search on sides away from the sun; chosen by hand: at most 1.5 million points at the start, sharpness aims at 27 pictures per second or more, never below 0.85
Checked: Triangles for one picture in Smithfield 1,898,000 before, 950,000 on average now; software renderer 4 to 9 percent less time at equal size; pictures of six places before and after look the same except where puddles lie; runtest, in32, miss, castle route, chat, tram, graphics menu without errors; not measured on a tablet

## Iteration 44: passport, ranks, tasks of the day, golden shamrocks

Asked: Ideas 1, 3, 4 and 5 of the list, the user wants all of them one after the other
Changed: js/passport.js: stamps, 18 badges, 6 ranks that unlock waving and dancing, an arrow to the shamrocks, a faster sprint, higher jumps and a star; three tasks a day chosen by the date, days in a row; js/clovers.js: 20 golden shamrocks in corners, each with a fact (general knowledge about Dublin, not looked up again today: Dubh Linn, Messiah 1742, Bram Stoker 1847, Beckett Bridge 2009, zoo 1831, Oscar Wilde 1854, U2 1976 and others)
Checked: Test of pickup, ranks, tasks, streak and arrow; rooms and talks still work; pictures on tablet and phone size

## Iteration 45: spend points in the shops, photo safari

Asked: Ideas 2 and 9 of the list
Changed: js/wardrobe.js: 11 things in three shops, asked for in English; new clothes (Aran jumper, shamrock shirt, Dublin jersey), green top hat, flag of Ireland, scarf, glasses; other players see them; the points of the rank stay. js/safari.js: 12 riddles solved with the camera, album with small pictures
Checked: Buying, taking off, wrong answer; all 12 riddles can be solved from a place one can stand on; pictures

## Iteration 46: three small games

Asked: Idea 7 of the list
Changed: js/games.js: free shots at Croke Park with a coach who says what to do, serving six guests in Bewley's, the drum with the pub band; only a better score than before gives points
Checked: All three games played to the end by the test, rooms and doors tested again

## Iteration 47: letters without an arrow, talks with consequences

Asked: Ideas 8 and 10 of the list
Changed: js/letters.js: six letters, the way is told in English and there is no arrow. js/chats.js: doctor, hotel, lost property; friendly answers open other parts
Checked: All six ways checked on the walking grid with their left and right turns; the three talks played politely and impolitely, in both levels

## Iteration 48: the Book of Kells is gone

Asked: Idea 6 of the list
Changed: js/case.js: a detective story with four witnesses, six suspects and a thief who changes from case to case; case file with crossing out, accusation and confession
Checked: Seven cases played by the test: each time exactly one suspect fits the clues, wrong accusations explained, all six thieves met

## Iteration 49: friends with a story, a dog, gulls and seals

Asked: Ideas 13 and 14 of the list
Changed: js/friends.js: Saoirse, Tadhg and Zuzia, three parts each, something to find, a present; js/animals.js: Biscuit the dog follows the player and understands six orders, 32 gulls fly up and come back, five seals in the bay; two new photo riddles
Checked: All nine parts played; the dog keeps to the way of the player, walking and running; orders, rooms, gulls and seals; rooms and riddles tested again; pictures it49-friends.png and it49-animals.png

## Iteration 50: changing weather and time of day, three festivals

Asked: Ideas 11 and 12 of the list
Changed: js/weather.js: rainy evening, dry evening, clear night with stars, misty morning, sunny day, heavy rain, changing by themselves or fixed in the menu; js/festivals.js: Christmas, St Patrick's Day with a parade and Halloween with pumpkins, ghosts and witches, seven hidden letters each
Checked: All 21 letters found, all six kinds of weather, people get their own clothes back after a festival, the way of the parade is free; rooms, tram and conversations tested again; picture it50-festivals.png

## Iteration 51: team scavenger hunt and learning overview

Asked: Ideas 15 and 16 of the list
Changed: js/hunt.js: two teams, eight clues, ten minutes, ready-made sentences for the team, alone against the clock; js/multi.js sends and checks it; js/learn.js: five skills, hard words and hard questions, text for the teacher; a festival find no longer hides the conversation with Ciara
Checked: Hunt played to the end with made-up other players, bad data ignored, time over; overview, copying, practising hard words; older tests again; not tried with real other players; picture it51-hunt-learn.png

## Iteration 52: Robin and Alex, contours, moving hair and backpacks

Asked: character design: warm faces and details of direction A with the clear shapes and lines of direction B; expressive eyes, moving hair, jackets and backpacks, a bigger character editor
Changed: js/figures.js: two finished characters, hair in locks (ponytail, curls), open parka, backpacks, rolled-up trousers, freckles, earrings; three extra bones that swing; dark line round people nearby, bigger eyes with a light in them, blinking, lifted heads; the arrows in the editor now turn the character (they turned the city), a button shows the face
Checked: t52 (editor, other players, saving, teleport, swimming) and t44 to t51 without new errors; t45 seal/album and t44 fail in the same way before the change; drawing time +1 to +4 %; pictures from the front, behind and while running; not tried on a real tablet

## Iteration 53: start page, guided routes, stamp map, class trip, page for teachers

Asked: take over the start page, the three routes and the stamp map from the version made with another AI, and keep multiplayer, old saved games and the beautiful graphics
Changed: js/shell.js and js/shellcss.js in a shadow root in front of the city; the city loads when it is opened and rests while the start page is open; a tourist helped in the city is a stamp on the map; result and plan can be copied (claude.ai blocks printing and downloads); links for teachers go to the public game; fonts are own files, nothing is loaded from outside; more careful wording of three facts; colours and headings of that version for the menus
Checked: all 3 routes, 15 stamps, class trip, teacher page, into the city and back, old saved game, deleting everything, at 1024x700 and 390x780: no errors, no requests outside; t47 t50 t52 pass; not tried on a real tablet

## Iteration 54: Saoirse, Tadhg, Zuzia and Biscuit in the new style

Asked: take over the other characters of the person's own character study as well
Changed: js/cast.js: long red waves, loose knots, white hair and full beard, cable jumper, navy coat with brass buttons, wide corduroy trousers, round glasses, scarf, fiddle and bow, notebook; own face, height, build and gestures for each friend; Saoirse plays while nobody is near; Zuzia holds her notebook once it is found; mouths move in a talk; Biscuit has rough fur; long waves and loose knots can be chosen for the player; faces in bright light keep their features
Checked: f6 (story things, talking, new hair), t44 to t52, chat, tram2, miss, gfx, in32 and the shared copy with old and new players pass, after the out-of-date expectations of t44 and t45 were corrected; loading time unchanged; not tried on a real tablet

## Iteration 55: height and build in the character editor

Asked: go on with height and build in the editor
Changed: five heights and four builds (slim, medium, strong, round) in the editor; shoulders, arms, belly and hands follow the build; steps, camera and name tags fit the height; other players see it, older saved games stay medium; breath in the cold no longer covers faces
Checked: t55 (sizes, saving, other players, swimming), t44 to t52, chat, tram2, miss and the shared copy with an old saved game pass; pictures of standing, running, jumping, dancing, umbrella and guitar looked at; not tried on a real tablet

## Iteration 56: looser walking and standing

Asked: make the movements looser
Changed: js/move.js: hips turn and drop with the steps, shoulders turn against them, straighter back, arms swing like pendulums, the foot in the air is lifted less; standing people shift their weight from leg to leg and breathe; a soft lean when somebody starts, stops or takes a curve; loose_walk and loose_stand in config.js
Checked: measured: feet on the ground stay where they were; no jumps between frames, teleport and stopping fine; 18 microseconds more per person within 20 m; t44 to t52, t55, chat, tram2, miss and the friends test pass; pictures before and after compared (above before, below after); not tried on a real tablet

## Iteration 57: more kinds of cars, LOOK LEFT and LOOK RIGHT on the road

Asked: more varied cars, and the words for tourists on the ground
Changed: js/cars.js: small cars, saloon, estate, SUV, two vans with signs and a Garda car, all calculated; 32 vehicles instead of 14, new one-way traffic along both quays; crossings with studs, LOOK RIGHT and LOOK LEFT with an arrow at 22 places; a short hint when somebody walks over them
Checked: no way of the cars is blocked, nobody is stuck in two minutes of traffic, cars stop for the player; t44 to t52, t55, t57, chat, tram2 pass; pictures looked at; not tried on a real tablet

## Iteration 58: the Four Courts on the north quay

Asked: an iconic court building on the long way from the hostel to Temple Bar, as a landmark for the pupils
Changed: js/courts.js: portico with six columns, drum and green dome, two screens of arches with courtyards and Christmas trees, wings, five statues; sight number 16 with info board, texts for both levels, a visitor with a question, quiz question, treasure hunt clue, pin on both maps
Checked: one can walk from the hostel to the board, onto the steps and past the building; t44 to t52, t55, t57, t58, chat, tram2, miss pass; pictures looked at; facts from a web search (discoverireland.ie, buildingsofireland.ie, courts.ie, gov.ie), pages themselves not reachable from here; not tried on a real tablet

## Iteration 59: the glass shopping centre at St Stephen's Green

Asked: the iconic glass department store next to St Stephen's Green
Changed: js/mall.js: shop windows behind iron columns, arches of glass, balcony, round corner with a glass dome, long glass roof, all lit from inside; in place of some houses; sight number 17 with info board, texts, visitor, quiz question, clue and pins
Checked: 2.5 percent more triangles in the whole city than before iteration 57; the board is reachable; t44 to t52, t55, t57 to t59, chat, tram2, miss, friends pass; shared copy: an old saved game goes on, 4 players online, no errors; opening day, nickname, plans and the U2 concerts from a web search; not tried on a real tablet

## Iteration 60: recorded sounds for rain, city, steps, bells, animals and fire

Asked: Use ElevenLabs for sound effects that are better and more realistic
Changed: 28 sounds made with ElevenLabs (assets/sounds.bin.json): rain, city, voices, cafe, stadium, sea, engine, tyres, fire, cheer, groan, gull, splash, bells, tram bell, bark, quack, train, shop bell, four dry and four wet steps. js/sound.js unpacks each one when it is first heard; the calculated sounds stay as a fallback. New: a shop bell when entering, a cafe with cups, a fire that crackles, a tram bell of its own. Music stays calculated. Credits name ElevenLabs.
Checked: 28 of 28 sounds decode; no jump where loops start again; steps never repeat; cafe, pub, shops and fire play the right sound; tests t44-t52, t55, t57-t60, chat, tram2, f6 without errors. Not listened to by ear; not tested on real devices.

## Iteration 61: own recorded voices for the people of the city

Asked: better voices from ElevenLabs instead of the computer voice, a different one for each person
Changed: 49 AI voices (ElevenLabs eleven_v4) speak 386 lines: friends, everyday talks, mission, tourists, pubs, shops, post, the case, the hurling coach. Stored per person, fetched when the player comes near; the sentence being spoken is marked; Slowly stretches the time and keeps the pitch; the voice of the device stays for signs, sights, words and cafe guests, and steps in if a recording does not come
Checked: all 386 recordings found and decoded; cuts compared with word times; marks, Slowly, stop, fallback, thief's voice; t44-t52, t55, t57-t61, chat, tram2, f6, miss, m2, pub on dist without errors. Not listened to, no real device

## Iteration 62: a narrator reads the sights

Asked: yes, record a narrator for the sights
Changed: all 17 Challenge texts are read by one Irish voice (Connor, ElevenLabs), one recording per paragraph; the sentence being read is marked; Listen, Slowly and Stop; the guided routes use the same recordings; 3 extra sentences for the routes; the yellow mark no longer covers the punctuation before it; Easy texts keep the voice of the device
Checked: all 20 texts found, 68 recordings decoded, levels even, cuts compared with the word times of the tool; Listen to the end, Slowly, closing, Easy; routes with Listen, Stop, leaving; t44 to t52, t55, t57 to t62, chat, tram2, f6, miss, m2, public copy pass; nobody has listened to the recordings yet; not tried on a real device

## Iteration 63: less to draw in the busy streets

Asked: beautiful graphics fall from 27 to 10 pictures a second depending on the place
Changed: simple far forms for model houses, lamps, window sills and bulbs (js/far.js, detail_far); pieces of the city behind houses are not drawn (js/hidden.js, hide); ground strips instead of single squares; shadows and mirrors use the simple forms
Checked: triangles per picture about 1,006k to 612k at the GPO, 1,026k to 588k at St Stephen's Green; eight walks with fast turning compared against drawing everything: nothing missing; all game tests pass; not measured on a real tablet

## Iteration 64: a bike to rent and pocket money for the day

Asked: Yes to: rental bike and pocket money in the test version (the long way from the hostel must not feel like a walking simulator).
Changed: js/bikes.js: ten stations, riding, getting off anywhere; js/purse.js: 25 euros a day, food and souvenirs with prices, polite orders, change to check, an evening talk with Sophie in the simple past, soup for free when the money is gone; two badges; map, markers, help; other players see one on the bike.
Checked: t64 on the folder and on dist: rent, ride from the hostel to Temple Bar (53 s, up to 14 m/s), free from walls at five places in four directions, meals, change, evening, no money, old saves. All earlier tests pass. Not checked: real tablet, two real players.

## Iteration 65: life on the quays, a hostel cat and Sophie in the window

Asked: Life on the way along the river (coffee cart, gull, angler, barristers, a visitor who asks the way), then souvenirs in the bike basket, a cat at the hostel and Sophie at the window with cocoa.
Changed: New js/quays.js and js/place.js. A coffee cart on Smithfield Square, an angler with a small fishing game, two barristers with wigs at the Four Courts, a boy whose chips a gull steals, a visitor with a small map. A bay window at the hostel with a sleeping cat; Sophie sits there after lunch and dinner. The last five souvenirs lie in the bike basket. Two badges. Also fixed: in a narrow gap a passer-by and the player could block each other for good; now people make way after 0.6 s (let_through).
Checked: t65 and j65 (new), t44-t52, t55, t57-t62, t64, f6, chat, tram2, gfx, miss, m2, g62, shell, pub pass, no errors. Looked at in 1024x700 and cards in 390x780. Not tested: a real tablet, two real players; the new lines have no recorded voices.

## Iteration 66: voices on the quays and the cosy ideas

Asked: Record the people on the quays; build the other cosy ideas
Changed: 32 recorded lines for Mick, Fiona, Ms Hegarty, Oisin, Lucia and Cormac (pack quays); Pangur walks along once a day and goes home; keepsakes of Mick's catches on the sill; Cormac plays under Merchant's Arch in the rain, a coin costs 1 euro; more chimney smoke; lights go on one after the other
Checked: t66, v66, t65, j65, t44-t52, t55, t57-t62, t64, f6, chat, tram2, gfx, miss, m2, g62, shell, pub on the dist copy; pictures at 1024x700. Found and fixed: the last line of Ms Hegarty was cut off. The picture tool wrongly left out houses, because it answered the question for hidden pieces with an empty picture; repaired in the tool, the game was right

## Iteration 67: five cosy corners, and nobody sits in the furniture

Asked: Build the five cosy ideas; people on the hostel sofa vanish into it; the guitarist's arm goes through the guitar.
Changed: Mrs Kinsella and her window boxes that grow day by day, a bakery with six jokes, a book-swap shelf with six Dublin books, Sophie's yellow umbrella, raindrops that Pangur follows; 23 recordings. Seats: sitters moved forward in all rooms, on park benches and in the bay window, new sofas; arms at the guitar, drum and fiddle.
Checked: t67 (six flows), sit (187 seated people in 16 rooms, 70 were wrong before, 0 now), t68 (arms and instruments, 43 on benches), all earlier tests on the shared copy, the artifact shell.

## Iteration 68: a lost sock, candles, a robin, a postcard and tea

Asked: Build the five new cosy ideas one after the other.
Changed: Washing line with Nuala and three lost socks, a candle that lights the windows along the river house by house with a soft light around each flame, a robin that comes when you stand still with a scone, postcards home into the green post box with an answer the next day, tea with Mrs Kinsella when all flowers bloom; 16 recordings, five badges. Fixed on the way: a cosy label hid every new action, a talk nearby hid the sock.
Checked: t69 (six flows and the recordings), counts in t61 and t65 raised after checking, all earlier tests on the shared copy, the artifact shell, cards at phone size.

## Iteration 69: Mr. G at the bar of every pub

Asked: Build me into the game from photos as Mr. G, who sits at the bar of every pub; moustache down to the lip, no chin beard, a mullet with a middle parting.
Changed: js/mrg.js: his figure (hair, moustache, open hooded jacket over a striped shirt without real logos, wide jeans, boots), a slow sip every few seconds, ten talks, one per pub, the last one in the last pub. No marker, no entry in help or notes: one has to notice him. The photos are not in the repository. No voice yet.
Checked: t70 (all ten pubs: reachable, talks, glass in the hand, saved), sit, the earlier tests on the shared copy, the artifact shell.

## Iteration 70: no tablet voice at the till, and the bridge sign hangs on its arch

Asked: no computer voice when paying or when picking up the present near Temple Bar; the Ha'penny Bridge sign floated in the air
Changed: recorded prices, orders, bike rental, evening talk and cafe guests (pack till), festival facts, shamrocks, sayings and pub stories (pack facts); recordings are fetched when a letter or shamrock is near; the sign hangs from a bar in the first and last lamp arch
Checked: t71 opens every counter, wardrobe item, letter, shamrock and pub story: each has a recording by the right person; ten regression tests, chat, gfx, miss and shell on the shared copy; nobody has listened to the recordings; signs in rooms still need a tablet voice

## Iteration 71: beer mats, a reserved seat and a dog under the stool

Asked: the cosy ideas around Mr. G: beer mats with doodles to collect, a sign for his seat, a pub dog
Changed: ten beer mats, each with a drawn English saying to explain (js/mats.js), collected in the notebook; a RESERVED sign and the mat on the bar; Crisps, a wheaten terrier who sleeps beside the stool and lifts his head when stroked (js/pubdog.js); the tufts of fur of both dogs face outwards now, before they were lit from the wrong side
Checked: t72 plays all ten pubs: dog placed free, Mr. G reachable from the door, ten different mats kept, notebook; t70, t71, t49, sit, t62, gfx, miss and shell on the shared copy

## Iteration 72: one more evening with Mr. G

Asked: a surprise for those who have done everything
Changed: a separate evening mode with its own small games, traffic one can take part in and a chase; nothing of it is written into the normal save except that it was reached
Checked: chase, driving, games, leaving at any moment and the untouched normal game by script on the shared copy; existing checks repeated without errors; the pictures looked at

## Iteration 73: a photo over the fireplace, and a voice for Mr. G

Asked: four small cosy ideas around Mr. G and a voice of his own
Changed: a note in the hostel lounge, a tea on the house, writing on a wall, a photo with Mr. G over the fireplace of every pub once all ten beer mats are there, a scarf for him; all his lines recorded (voices_mrg)
Checked: each part played through in all ten pubs in the shared copy, pictures looked at, sixteen older tests again, no errors; nobody has listened to the recordings yet

## Iteration 74: Mr. G never speaks with the voice of the tablet

Asked: after the right answer about a beer mat the tablet voice was heard
Changed: his recordings are fetched soon after the start, and if they come late he speaks later instead of the tablet
Checked: a held back download played through: no tablet voice, his own afterwards; ten older tests again, no errors (picture: from iteration 73, nothing visible changed)

## Iteration 75: a scarf for Crisps, a music box, the usual and a guest book

Asked: Build the four cosy ideas one after the other.
Changed: js/homely.js: Mrs Kinsella knits a scarf for the dog under the stool; a music box over the fireplace of every pub plays Molly Malone, one verse with a question each; barmen remember the last order and every third usual is on the house; a guest book in the hostel lounge takes one sentence a day and somebody writes back. New recordings in assets/voices_home.bin.json.
Checked: t90 (all four), t93 (window boxes, recordings), t70-t73, t79, t80, t81 on the shared copy, no errors (t79 failed once while three tests ran at the same time and passed alone); pictures looked at. Nobody has listened to the recordings.

## Iteration 76: a day trip to Howth

Asked: Day trips once Dublin is finished, Howth first: cliff walk, harbour, seals; as beautiful, cosy and lively as Dublin, with one or two pubs and Mr. G in them, who must not count for Dublin.
Changed: New open-air world Howth (js/howth.js, js/triplore.js, js/trips.js, js/tripart.js) reached by DART from the hostel once all sights are visited (config trips_need); fifteen things to find, seals, packed lunch, a stone to take home; December dusk with lit windows, garlands, lobster-pot Christmas tree, storm lanterns on the cliff path; two pubs to enter (js/rooms.js), their guest is kept apart from the Dublin list; recordings in assets/voices_howth.bin.json.
Checked: t95 (all paths reachable), t96 (whole day out), t97 (both pubs in and out, cards, menus, Dublin list unchanged), t98 (recordings, draw cost: harbour 488-687 calls against 801 in Dublin), and t70-t73, t79-t81, t90, t93, miss on the shared copy; errors none. Not heard by a person, not tried on a real tablet.

## Iteration 77: the way to the pubs of Howth

Asked: The player could not get into the Abbey Tavern.
Changed: The pavement in front of the houses of Howth had never been marked as ground one can walk on, so an invisible wall stood 3.75 m before both pub doors. It is open now. The earlier test had put the figure straight at the door.
Checked: A new test walks: all 33 doors in Dublin and both doors in Howth are reached on foot from the start; the figure walks over the pavement, the button appears, the Abbey opens. Every spot in Howth is still reached; the whole day out still works.

## Iteration 78: the game begins where one stopped

Asked: The test did not begin at the hostel but near O'Connell Bridge.
Changed: Closing the page inside a house or in Howth stored the place in that room as if it were a place in the city, and the middle of every room is the middle of the city map: O'Connell Bridge. Now the door stays stored. An old save with this mistake is brought to the hostel once.
Checked: New test: reload after Howth begins at the door of the hostel, an old wrong save begins at the start, a reload in the street begins where one stood.

## Iteration 79: a cat, a knot, a postcard and the train home

Asked: Four cosy ideas for Howth: a harbour cat that follows, a postcard for the hostel wall, Sophie asleep on the train home, a fisherman's knot.
Changed: New: the harbour cat Skipper walks behind the player to the chip shop and gets a little fish; Christy teaches the bowline in three steps; a rack of postcards, the chosen card hangs in the lounge beside the rope; the way back from Howth is a DART carriage with the lights of the bay outside, nine stations, announcements, and Sophie asleep at the window. New recordings for all of it.
Checked: New test: the cat follows on foot to the shop, knot, card, all stations, card on the wall, every line recorded. All earlier tests of the trip and the regression pass. Nobody has listened to the recordings.

## Iteration 80: a day trip to Glendalough

Asked: After Howth the second day trip: a bus level and the valley of Glendalough, as beautiful, cosy and lively as Dublin, with two pubs whose guest does not count for Dublin.
Changed: New: a bus ride into the Wicklow Mountains (js/bus.js, js/journey.js) with a driver who hums a tune to guess, a neighbour who shares sandwiches and sheep that block the road; the valley (js/glendalough.js, js/glenlore.js, js/glenart.js) with gateway, round tower, Saint Kevin's Kitchen, wishing cross, two lakes, waterfall, cave, miners' village and goats; twelve things to find, the blackbird that needs a still hand, skimming stones; two pubs to enter. The open-air code of Howth became a shared base. Recordings in assets/voices_glendalough.bin.json.
Sources: https://en.wikipedia.org/wiki/Glendalough ; https://en.wikipedia.org/wiki/Kevin_of_Glendalough ; https://glendalough.ie/heritage/monastic-city/ ; https://glendalough.ie/heritage/glendalough-mines/ ; https://quod.lib.umich.edu/a/aict/x-irm144/irm144 ; https://www.megalithicireland.com/Glendalough%20Round%20Tower.html ; https://www.dublincity.ie/library/blog/two-crosses-glendalough ; https://www.irishtimes.com/news/environment/glens-of-lead-exploring-wicklow-s-rich-mining-heritage-1.4128270 ; https://glendaloughbus.com/about-us.aspx ; https://www.theirishroadtrip.com/glendalough-waterfall-walk/ ; https://www.atlasobscura.com/places/writers-room-at-the-wicklow-heather ; https://www.discoverireland.ie/accommodation/glendalough-hotel
Invented: all people and what they say, the sheep on the road, boots and dog in Casey's, the band there, all distances (the Wicklow Heather stands in Laragh, not in the valley).
Checked: On the shared copy: t102 (every spot and door reached on foot, no wet feet), t103 (both pubs, back at the door, Dublin list unchanged), t104 and t105 (bus, tune, sandwich, sheep, blackbird, stones, way home, notes), t106 (all 56 lines recorded; 245-569 draw calls against 800 in Dublin), and t70-t73, t79-t81, t90, t93, t95-t101, miss; errors none. A goat first blocked the way to the miners' village and was moved. Nobody has listened to the recordings; not tried on a real tablet.

## Iteration 81: stamps, socks, stars and gloves

Asked: Four cosy ideas for Glendalough: a stamp book, wet socks by the fire, hot chocolate under the stars, a sleeping bus.
Changed: New (js/comforts.js): the ranger gives a stamp book with one Irish animal for each of fifteen places, also shown in the notes; in Casey's wet socks hang by the fire until the dog Bramble runs off with one; on a bench by the Upper Lake one sits down with hot chocolate, the evening turns to night, the rain stops and the stars come out, with the Swan upright in the west as it stands on a December evening; on the bus home everybody sleeps and Breda knits gloves in a colour one chooses, which the figure then wears. Nine new recordings in assets/voices_comfort.bin.json. Lists of finds are unchanged.
Sources: https://earthsky.org/tonight/northern-cross-stands-upright-on-december-evenings ; https://en.wikipedia.org/wiki/Northern_Cross_(asterism)
Invented: Bramble, the stamp book and which animal stands for which place, Breda's knitting.
Checked: On the shared copy: t107 (all four from beginning to end), t108 (nine lines recorded, starry night draws no more than the evening, evening comes back), t102 (fifteen spots reached on foot), and t70-t73, t79-t81, t90, t93, t95-t106, miss; errors none; pictures looked at. Nobody has listened to the recordings; not tried on a real tablet.

## Iteration 82: a day trip to the Cliffs of Moher

Asked: the third day trip: the long bus ride west with a break, the cliff path with wind and O'Brien's Tower, birds, one or two pubs in Doolin with music, and a sunset with the people one has met; for the private test copy first
Changed: coach right across Ireland with three stops, a tea for the driver, Hank and his photo, three things to spot and the best part on the way home; Doolin and the cliff path with 14 places, a kite to fly, a telescope, wind in hair, jackets and grass; two pubs with their guest, one with a tin whistle to play by ear; a bench where six people gather while the sun sinks into the sea. 28 lines recorded, the others stand as text and stay silent.
Sources: https://en.wikipedia.org/wiki/Cliffs_of_Moher https://en.wikipedia.org/wiki/O%27Brien%27s_Tower https://www.cliffsofmoher.ie/about-the-cliffs/history/ https://www.cliffsofmoher.ie/about-the-cliffs/geology/ https://www.cliffsofmoher.ie/nature/ https://www.cliffsofmoher.ie/faqs/ https://burren.ie/?p=10574 https://en.wikipedia.org/wiki/Micho_Russell https://www.clarelibrary.ie/eolas/coclare/places/doolin.htm https://en.wikipedia.org/wiki/Aran_Islands https://en.wikipedia.org/wiki/Moneygall https://www.ucc.ie/en/bees/outreach/geogarden/rock9/ https://www.rome2rio.com/s/Dublin/Cliffs-of-Moher
Invented: the bus line and its stops, all people, Hank's family house, the kite, the pictures inside the pubs; the way from Doolin to the tower is much shorter than in reality. The Shannon as the longest river is from general knowledge, not from a source above.
Checked: every place and both pub doors reached on foot, running and jumping at the edge wall in 24 places (70 jumps) never leads over it, bus out and home, all quizzes, kite, whistle, sunset, notebook; earlier tests of Dublin, Howth and Glendalough again without errors; recordings found with the right text. Not listened to by anybody, not tried on a real tablet.

## Iteration 83: a cow, a stone, a song and a postcard

Asked: "Beides" (put the Cliffs of Moher into the public game and build the four cosy ideas)
Changed: A brown and white cow stands across the cliff path and only makes room when one asks her politely (let / leave, in / on my way); a hint says so when one comes near. Three stones on the shore of Doolin (as flat as a pancake, as white as snow, as black as night); the chosen one lies on the window sill in the hostel. On the way home everybody sleeps and Carmel hums a slow tune of the six notes of the tin whistle. Some visits to the hostel later there is a postcard from Hank with a picture of the house, read aloud, on the wall beside the window. Two walkers start behind the cow. Eight new recorded lines. New: js/moherhome.js, cow_walk in config.js. Invented: Bridie the cow, the lullaby, Hank's cousin. Sources: none needed.
Checked: Played with real clicks: cow, stone, song, post, question (t113); walked against the cow: one stops, hint and button come (t114); 36 recorded lines found, no computer voice; everything reachable once the cow has moved; nobody runs over the edge; all earlier tests. Found and mended on the way: the card overlapped the window frame, walkers went through the cow, the player was stuck when standing where she goes. Not checked: nobody has listened to the recordings or the humming, no real tablet.

## Iteration 84: a kite, scones, wellies and three pages

Asked: Put the four Moher details into the public game and build the next four cosy ideas (kite, scones, wellies, guest book)
Changed: New (js/lounge.js): Finn gives away his old kite (sure / safe) and it hangs from the ceiling of the lounge (from the ceiling / blanket). Sophie bakes scones once she has her backpack back and three sights are visited; she, the night porter and an undecided guest argue about jam or cream first, one takes a side (What's the matter?, I'd rather have), one scone a day. Yellow wellies stand on a mat and can be borrowed for a day (fit / pass); then it rains hard, and every jump into a puddle that can be seen splashes and counts, passers-by complain. The guest book, which was there already, asks for one more sentence after each day trip; an answer appears later. Five lines recorded, the others stand as text and stay silent.
Sources: https://en.wikipedia.org/wiki/Cream_tea (Cornwall usually jam first, Devon cream first; not everybody keeps to it)
Invented: Con the night porter, the argument, the kite, all answers in the guest book.
Checked: Played with real clicks (t115, 19 checks); puddles of the calculation marked in the picture and compared with the drawn ones; wellies on both bodies, with shorts and while running; all earlier tests and miss: no errors. Found and mended: trousers showed through the boot, the splash was hardly visible in heavy rain because the list of drops was full, the place under the kite was blocked. Nobody has listened to the recordings; not tried on a real tablet.

## Iteration 85: lights out, a cat on the mat, Snap and a shooting star

Asked: "ja und ja" - to iteration 84 in the public game and to the four ideas: Con goes round at night and switches off lamp after lamp until only the fairy lights are on; Pangur falls asleep on the mat when the wellies are gone; a shelf of games in the lounge with Snap against Freya from Denmark; a shooting star and a wish for those who sit on a bench at night for a long time.
Changed: New (js/night.js): after the second meal of the day Con walks from lamp to lamp in the lounge, waits politely when somebody stands in his way, and leaves the fairy lights on if one asks him to (could you leave). One can ask for light again. Pangur walks to the mat when the wellies are taken, sleeps there, and moves only when asked (would you mind moving). A shelf with games stands under the window; Snap: a picture and its word are a pair, first to five. Fourteen benches in the city are free: whoever sits down at night sees the sky clear and then a shooting star, and writes a wish (I wish I could). The camera looks up over the roofs. Seven tuning values. Two more recordings, five lines. Invented: Con's round, Freya, the cards.
Checked: On the shared copy: t116 (22 checks) and 36 earlier test runs without a failure or an error, plus the walk through all missions. Looked at in pictures, also at phone size. Nobody has listened to the recordings; not tried on a real tablet.

## Iteration 86: a seat in the bus, and the cup stays behind

Asked: "Ich fände cool, wenn man sich im Bus auch hinsetzen kann wie die anderen Leute." And: after the hot chocolate at sunset the cup stayed in the hand, in Glendalough and in the hostel.
Changed: In both buses and in the DART every free seat can be taken (Sit down / Get up, or simply walk away); the window seat first, never on somebody's lap or on Breda's basket; the camera turns to the window. The cup is put away when one gets up from a bench and when one goes on to the next place.
Checked: On the shared copy: t117 (seats in all three, both directions, getting up, getting off while seated, the cup in every order) and 25 earlier test runs without a failure or an error. Looked at in pictures. Not tried on a real tablet.

## Iteration 87: back to where you were, and a blanket on the way home

Asked: The test version stopped suddenly at the Upper Lake with the graphics on beautiful. Build in the protection, and the four cosy ideas: a nap with a blanket, a picture on the misty window, a sweet from the neighbour, Breda's pattern in the gloves.
Changed: js/rescue.js notes every few seconds of a day trip where one is; after a sudden stop or a normal end one can go back there, also with lighter graphics, and it says where it stopped; when the device takes the picture away there is a page with one button instead of a dead screen. Less memory: normals and indices packed small, calculated sounds let go when the recorded ones are there, at most 12 packs of voices, and graphics chosen by hand never get sharper than at the start. js/seatside.js: on a seat in both buses and the train one draws on the misty window and the picture stays there, the neighbour offers a lemon sweet, and on the way home one nods off and wakes up under a tartan blanket. Mrs Kinsella knows Breda's pattern and one carries the message between them. Invented: all people and what they say.
Checked: The stop could not be repeated here, so the cause (memory) is likely and not proven; never tried on a real tablet. t118 (11 checks) and t119 (19 checks) pass, 37 test files and miss.js without a failure or an error; pictures looked at. The new sentences have no recording yet and stay silent.

## Iteration 88: Tuesday at the window, a nest of socks, tea for Mossy

Asked: Build in the four ideas: Breda sits with Mrs Kinsella on Tuesdays, Bramble's hiding place behind the chimney, tea for the driver who turns down the light, a second picture on the misty window from the girl.
Changed: js/visits.js: once the message is carried Breda sits at the small table and both knit, the first time as soon as one comes back to the quay, later on real Tuesdays; behind the chimney of Casey's Bar lies a heap of socks and one finds three by their description; on the bus home a cup of tea for Mossy turns down the lamps, the fairy lights stay on. js/seatside.js: on the next ride a girl has drawn something in the window next to one's own picture. The driver is called Mossy everywhere now (the reading book said Patrick). Invented: all people and what they say.
Checked: t120 (14 checks) and t119 pass, 38 further test files and miss.js without a failure or an error; the first run found a crash in the hostel (one name used twice), fixed before this commit. Pictures looked at. The new sentences have no recording yet; never tried on a real tablet.

## Iteration 89: one story in five chapters, always one next step

Asked: Make logic, structure, motivation and connection of the whole game right: a red thread, the class trip in chapters, day trips tied in, fewer things at once.
Changed: New js/thread.js (chapters worked out from the saved game, one suggestion in the bar at the top, short tips at the first meeting, overview of what is still open) and js/farewell.js (last evening with Sophie, one last sentence with because, the yellow duck). Welcome card 100 words instead of 697; full help grouped in the menu. Day trips open at 8, 12 and 16 sights; four new badges, their words in the word trainer, six quiz questions, a place on certificate and postcard check. The big quiz only asks about visited sights. Two new ranks at 1700 and 2400 points with a real advantage. Map starts with sights, tourists and transport; tourists one can answer are orange. Menu and notebook in groups. Start again keeps the graphics setting. Old saved games get no flood of cards. Invented: the last evening, the duck as a present, all of Sophie's lines.
Checked: t121 (whole story from welcome to last evening, start again, old saved game) at 300x170 and 1180x760, 44 older test files and the voice check on the shared build, screenshots of every new card. Nobody has played it for real yet; the new lines have no recordings.

## Iteration 90: Christ Church, Oscar Wilde, the Custom House, the harp bridge and Moore Street

Asked: "ja" to the list: Christ Church with Dublinia and the windmill tower, Merrion Square with Oscar Wilde, the Custom House and the Samuel Beckett Bridge, Moore Street Market; one after another in the test version. Reason: streets with nothing in them, icons that were missing.
Changed: Cleared plots and later streets (layout.js PLOTS and LANES, world.js): houses in the way are taken out after all have been placed, so that the rest of the city, its shops and pubs stay where they were. New files js/sites.js and js/sitesart.js. Christ Church Cathedral with crossing tower, stone bridge over the new Winetavern Street and Dublinia; the windmill tower in Thomas Street with a plaque; the park of Merrion Square with Oscar Wilde on his stone and two pillars; the Custom House; the Samuel Beckett Bridge, which can be walked over; Moore Street with six stalls and a talk with Bernie. Four new sights (21 now) with text in two levels, words, quiz question, open question, tourist and riddle. Chapters and day trips need no more sights than before. Invented: Bernie, Ingrid, Noah, Mei, Finn, the prices, the exact places and sizes (all smaller than in reality; Wilde's park gate, Moore Street as a dead end). Sources (search results, corrected after the first commit): Dublinia, St Patrick's Tower, the Wilde memorial and Moore Street from en.wikipedia.org, buildingsofireland.ie and visitdublin.com; the Custom House (finished 1791, burned 25 May 1921) from gov.ie; the Samuel Beckett Bridge (2009, turns 90 degrees) from visitdublin.com and graham.co.uk; Oscar Wilde (1854, Merrion Square, prison 1895) from poets.org and dublincityofliterature.ie. From general knowledge, no source read: The Happy Prince, Beckett's Nobel Prize 1969, marriage for everybody in Ireland since 2015.
Checked: All places can be reached on foot from the hostel; each board opened and answered; the talk played to the end; shops, pubs and Bewley's at the same places as before; nobody inside a wall except one police officer who stood there before; 43 older tests without a failure; pictures looked at. New texts have no recordings yet.

## Iteration 91: The west quays, the Garden of Remembrance and thirteen little places

Asked: go on with the dead space, above all the places named before (western quays, empty streets), and the small places of the list; Phoenix Park later. Test version first.
Changed: New files js/places.js, js/placesart.js, js/small.js. Three sights (24 now) with text in two levels, words, quiz, open question, tourist and riddle: Collins Barracks with lawn and yard, the James Joyce House with the James Joyce Bridge that can be walked over, the Garden of Remembrance. Thirteen little places with a round blue plaque, two short paragraphs, one question and 5 points (config points_small), with marker, group on the map, list in the notebook and a badge: Heuston Station, the Guinness barge, St Audoen's, St Michan's, Parnell, Larkin, the Meeting Place, the Abbey Theatre, George's Street Arcade (open, with stalls), Phil Lynott, MoLI, St Patrick's Tower, the Poolbeg chimneys. Chapters, day trips and the reward need no little place. Invented: Pavel, Giulia, Aylin, the posters, exact places and sizes (all smaller than in reality; the arcade and Lynott stand a few steps from their real place, which their cards say). Sources (search results): en.wikipedia.org for James Joyce Bridge, Garden of Remembrance, Heuston, St Michan's, St Audoen's, George's Street Arcade, Collins Barracks; irishtimes.com and archiseek.com (Joyce Bridge), museum.ie (barracks), heritageireland.ie (garden), dublin.ie (Lynott, Poolbeg), visitdublin.com (Larkin, Meeting Place, MoLI), abbeytheatre.ie, mariner.ie and plaquesofdublin.ie (barges), nps.gov (Parnell). From general knowledge, not looked up: the plot of The Dead and Ulysses, Whiskey in the Jar, Lynott's grandmother, the name MoLI and Molly.
Checked: All places reachable on foot from the hostel; each board and each plaque opened, answered wrong and right; tram and cars drive through nothing; nobody inside a wall; shops, pubs and old sights at the same places; 43 older tests and the voice check without a failure; pictures looked at. Way without anything near: 55 % of the streets (6231 of 11361 m), before 63 %. New texts have no recordings; not tried on a real tablet.

## Iteration 92: The Phoenix Park, with its deer, the Wellington Monument and the home of the President

Asked: Start with the Phoenix Park in the test version, with the deer, the Wellington obelisk and the house of the President.
Changed: A gate at the west end of the north quays leads into the park, an area of its own as big as a day trip: the avenue with gas lamps, monument, fort, papal cross, phoenix column, pond, tea rooms, zoo entrance, Áras an Uachtaráin and the pub at the wall. Thirteen things to read or people to talk to, three herds to count for the ranger (they run if one comes too close and come back later), six dark lamps to light with the lamplighter; bikes to rent inside; map sign, notebook page, badge. The tea rooms use a voice that has recordings. Invented: names and lines of the people, numbers of the herds, the dark lamps, the distances (everything is much closer together), bikes inside, the exact place of the gate. Sources: phoenixpark.ie/what-to-see, phoenixpark.ie Visitors Guide (PDF), heritageireland.ie/places-to-visit/phoenix-park, gov.ie Phoenix Park deer, en.wikipedia.org Wellington Monument (search extract), archiseek.com, heritageireland.ie Áras an Uachtaráin, president.ie Tilley lamp, comeheretome.com papal cross, visitdublin.com lamplighters and The Hole in the Wall, dublinzoo.ie history, irishtimes.com, heritageireland.ie Magazine Fort, logainm.ie.
Checked: Played from the gate to 22 of 22 by script: every spot reachable, herds run and return, lamps, bike, pub and back, back in the city, map, notebook, badge, saved place. 45 tests on the shared copy; one found silent lines in the tea rooms, fixed and run again. Not tried on a real tablet; new texts have no recordings.

## Iteration 93: Thomas Street and James's Street, and the pilgrim way to the Storehouse

Asked: Start with Thomas Street and James's Street, in the test version.
Changed: New files js/liberties.js, js/libertiesart.js, js/pilgrim.js. Thomas Street: John's Lane Church with the twelve apostles, a market yard with six stalls, St Catherine's with the stone for Robert Emmet. James's Street: St James's Gate, St James's Church with the shells of the Camino, the church with the glass spire, the fountain with four sundials. Two new sights (26) with text in two levels, tourist and riddle; four little places (17). A pilgrim passport joins them: five stamps for five small tasks (count, understand an order, put a story in order, three laps round the fountain, know the saint's sign), then the arrow leads to the Guinness Storehouse; page in the notebook, line in the goals, badge. Invented: the people, the tasks, the wall picture, the way signs, the lights over the street, the look of the brewhouse, sizes and exact positions; Liberty Market stands on Meath Street in reality. Sources: en.wikipedia.org St Catherine's Church, John's Lane Church, St James's churches, Thomas Street; buildingsofireland.ie 50080611, 50080563, 50080307; irishtimes.com on Emmet, the Dublin Camino and the funeral custom; irishcentral.com on Emmet and the Camino; visitdublin.com John's Lane and Pearse Lyons; archiseek.com 1790 fountain; totallydublin.ie and go-to-ireland.com Liberty Market.
Checked: Whole way 0 to 5 played by script, answers wrong and right, the three laps with the player moved round the fountain; everybody and every board reachable on foot; both streets have no stretch longer than about 60 m without anything. 49 older test parts on the shared copy; the only failure is the old notebook check in t125, known from before. After it the map pin of Emmet was moved and three tests run again. Not tried on a real tablet; new texts have no recordings.

## Iteration 94: Kilmainham Gaol, and five cards that lost their names

Asked: Take Thomas Street and James's Street into the public game, then start Kilmainham Gaol in the test version.
Changed: The gaol stands at the west end of James's Street, with the chained snakes over the door. Inside are four rooms: the East Wing with 96 doors on three floors and a stair up to the platform, the dark old west wing, the chapel and the Stonebreakers' Yard. The guide has five cards without names; one reads a place, picks its card, finishes a sentence with who, which, whose or where, and at the end writes in the visitors' book. New sight, visitor, badge, notebook page, map pin, riddle and easy text. Invented: Orla, Emma's line in the book, the cards of the boy and of the family (the game says that they stand for many), which cell belonged to whom, the place in the town (the real gaol is further west). From general knowledge: the spyholes, Plunkett as a poet, the change of mood after May 1916. The first painting in Grace Gifford's cell is not copied; the picture in the game is an own simple one. Sources: https://www.kilmainhamgaolmuseum.ie/?p=681 (1796) ; https://www.kilmainhamgaolmuseum.ie/online-tour/ and https://en.wikipedia.org/wiki/Kilmainham_Gaol (East Wing) ; https://historyireland.com/?p=22962 (snakes) ; https://www.atlasobscura.com/places/kilmainham-gaol and https://www.kilmainhamgaolmuseum.ie/prison-life (children, Famine) ; https://www.rte.ie/centuryireland/articles/the-men-women-of-1916-the-executed (the fourteen men) ; https://en.wikipedia.org/wiki/Anne_Devlin ; https://en.wikipedia.org/wiki/Grace_Gifford and https://www.cso.ie/en/releasesandpublications/ep/p-1916/1916irl/cpr/cwr/gg/ (wedding, ring) ; https://historyireland.com/?p=1297 (over three hundred women in 1923) ; https://historyireland.com/?p=9737 (volunteers, museum).
Checked: All spots in the four rooms and the door reachable on foot; the whole task played with wrong and right answers up to the badge; back through the doors to the right place. The regression found a crash in Howth, Glendalough and at the Cliffs (a light name used twice): fixed, and the seven failing parts pass again. One older notebook check still fails, as before. Not tried on a real tablet; the new texts have no recordings.

## Iteration 95: The two quays: real houses, seven places and a boat with a job

Asked: Take Kilmainham Gaol into the public game, then go on in the test version with the empty South Quays and North Quays.
Changed: An old mistake had left both quays without house fronts: they now have shops and doors along the whole river (world.js). New files js/riverside.js, js/riversideart.js: the Winding Stair, Liberty Hall, the Convention Centre, the Diving Bell, Sunlight Chambers, Wood Quay, Adam and Eve's, each with a plaque, two short paragraphs and a question (24 little places). Stone bridges have real arches one can go through (landmarks.js). New file js/liffeyboat.js: five stages, a boat that goes up and down the river, Orla who has lost her voice, ten questions of the passengers about ten places (passive, since and for, had to), notebook, map, badge. New config values boat_speed, boat_camera, points_boat. Invented: Orla, the name of the boat, four of the five stages (the real tour starts at Bachelor's Walk), the free trip; buildings are smaller than in reality. From general knowledge, not looked up: the year of the Custom House, the ship in the grass at Wood Quay, the toll of the Ha'penny Bridge until 1919, the barges of the brewery. Sources: [boat tour](https://dublindocklands.ie/node/14695), [Liberty Hall](https://en.wikipedia.org/wiki/Liberty_Hall), [Sunlight Chambers](https://en.wikipedia.org/wiki/Sunlight_Chambers,_Dublin), [Wood Quay](https://en.wikipedia.org/wiki/Wood_Quay), [Diving Bell](https://dublinport.ie/?p=5132559), [Adam and Eve's](https://en.wikipedia.org/wiki/Church_of_the_Immaculate_Conception,_Dublin), [Convention Centre](https://en.wikipedia.org/wiki/Convention_Centre_Dublin), [Winding Stair](https://www.dublincityofliterature.ie/literary-city/discover-literary-dublin/the-winding-stair); read as search results only.
Checked: All stages, plaques and people reachable on foot; the ten questions answered wrong and right during real rides, badge, notebook, getting off early; the boat keeps to the middle of every arch (the first run found it nearly a metre off at O'Connell Bridge, fixed, t131 and two more run again). 45 test parts on the shared copy; one older notebook check in t125 still fails, as before. Drawn triangles at three places on the quays between the same and 7 % more. Not tried on a real tablet; new texts have no recordings.

## Iteration 96: St Stephen's Green and Patrick Street: the duck truce, Marsh's Library and eleven places

Asked: Take the quays into the public game, then go on in the test version with the empty streets round St Stephen's Green and Patrick Street.
Changed: New files js/greenside.js, js/greensideart.js, js/marsh.js, js/ducktruce.js. Buildings: Royal College of Surgeons, Shelbourne Hotel, Huguenot Cemetery, Wolfe Tone, the Three Fates, the keeper's cottage, Iveagh Trust houses, the play centre in Bull Alley, St Patrick's well, Marsh's Library, St Werburgh's; eleven little places (35 now). St Patrick's Park can be seen and entered from Patrick Street. Marsh's Library can be entered: five things to read or say. The duck truce: street players of 1916, the player carries messages (reported speech, five answers, badge, notebook page), then all ducks come. Invented or simplified: the players Donal, Aoife and Hugh and their messages, the Major, the names chosen for the sign at the cemetery, the look of the well, the place and look of the cottage, sizes and distances; the game says that the truce may be only a good story. Sources: irishtimes.com (duck truce, Wolfe Tone, books hit in 1916, St Werburgh's), irishexaminer.com, patrickcomerford.com, nli.ie, rcsiheritage.blogspot.com, theshelbourne.com, en.wikipedia.org (Shelbourne, Iveagh Trust, Huguenot Cemetery, Poddle, St Werburgh's), buildingsofireland.ie, marshlibrary.ie, rte.ie, historyireland.com (play centre), hmdb.org.
Checked: The whole task played with wrong and right answers up to the badge and the ducks; library entered, all five spots reachable; every plaque and person reachable on foot. 55 test parts on the shared copy; one older notebook check in t125 still fails, as before; t71 did not know lines marked as recording only, the check was corrected and the silence tested in the game. Way without anything near: Patrick Street 280 to 213 m, ring of the Green 400 to 148 m. Drawn triangles at five places there between 4 and 34 % more (most in the north-east corner of the Green). Not tried on a real tablet; new texts have no recordings.

## Iteration 97: Merrion Square, College Street and Abbey Street: the Dead Zoo, Sweny's and the front page

Asked: Yes to going on in the test version with the empty streets Merrion Square, College Street and Abbey Street.
Changed: College Street was buried under the north range of Trinity: it has its own line, houses, trees and a crossing now. Eleven little places (46 now): Natural History Museum, National Gallery, Sweny's, coloured doors, Garda station with four stone heads, Long Stone, Independent House, Wynn's Hotel, Busáras, Chariot of Life, St Mary's Abbey. Two rooms: the Dead Zoo and Sweny's. A story in ten steps, The front page: the player works for a small newspaper, asks questions (question words, also as the subject) and writes the front page (past passive). Invented: the newspaper, its people, the missing hedgehog. Legend marked as such: the queen and the coloured doors. Sources: en.wikipedia.org/wiki/National_Museum_of_Ireland_%E2%80%93_Natural_History, polarbearprotection.org/skin-tracker, dublin.ie (Sweny's), litcharts.com/lit/ulysses/episode-5-lotus-eaters, dublininquirer.com (heads at Pearse Street), irishtimes.com (Collins 1919, coloured doors), archiseek.com/?p=15115, wynnshotel.ie/1913.html, en.wikipedia.org/wiki/Bus%C3%A1ras, nationalgallery.ie/node/2066, en.wikipedia.org/wiki/Steine_of_Dublin, buildingsofireland.ie 50010300 (Chariot of Life), heritageireland.ie (St Mary's Abbey), nhm.ac.uk (basking shark, giant deer). New sentences have no recordings and stay silent.
Checked: The story played from start to end with right and wrong answers; both rooms entered, every spot reached; every plaque reachable; College Street walkable from end to end; longest empty stretch before and after: Merrion Square 270 to 0 m, Abbey Street 180 to 27 m, College Street 173 to 48 m; whole test set passes except the old known check t125 notes. Not tested on a real tablet.

## Iteration 98: Six empty streets: a runaway pony, 14 Henrietta Street and thirteen places

Asked: Yes to going on in the test version with Queen Street, Liffey Street, Bridgefoot Street, Church Street, Winetavern Street and Jones's Road.
Changed: Thirteen little places (59 now): Blue Coat School, Mellows Bridge, Bridgefoot Street Park, Dirty Lane, the explosion of 1597, the Hungry Tree, Henrietta Street, Church Street 1913, The Church, the Volta, the Royal Canal with a lock and a barge, Brendan Behan, Hill 16. One room: a tenement house in Henrietta Street, 1750 on one side and 1911 on the other. A story, The runaway pony: the player follows clues with modals of deduction (must have been, can't have been) and may ride the pony through Dublin afterwards, with points and a badge. Fixed: passers-by could begin inside the corner of a house and walk on through the wall; the button Get off was hidden under another one. Invented: the horse yard, the pony Duchess, all six people and the story, the wine house, the mural, the statue of the wooden boy. Moved nearer than in reality: Blue Coat School, Henrietta Street, The Church, Volta, Behan. Sources: dublincity.ie (Smithfield horse fair bye-laws 2013), irishtimes.com 2023/09/10, en.wikipedia.org/wiki/Mellows_Bridge, buildingsofireland.ie 50080522, historyireland.com/?p=9679 and rte.ie/news/2013/0902/471761 (Church Street 1913), en.wikipedia.org/wiki/Hungry_Tree, 14henriettastreet.ie, thechurch.ie/about/history, historyireland.com (dublins-great-explosion-of-1597), dublininquirer.com and worldlandscapearchitect.com (Bridgefoot Street Park), en.wikipedia.org/wiki/Bridgefoot_Street, en.wikipedia.org/wiki/Royal_Canal, lawsociety.ie (Blue Coat), en.wikipedia.org/wiki/Volta_Cinematograph, gallipoli.rte.ie/guides/hill-60-and-croke-park. New sentences have no recordings and stay silent.
Checked: The story played from start to end with right and wrong answers, riding, galloping and getting off; room, streets, people and plaques reachable; whole test set on the shared copy passes. The one check that had failed for several iterations (t125, notebook) was wrong itself: it looked for the page of the Phoenix Park before anything was done there, while the game shows it from the first find on; it now checks both cases and passes. Way without anything near, before and after: Queen Street 208 to 71 m, Winetavern Street 141 to 70, Liffey Street 207 to 64, Jones's Road 138 to 47, Church Street 155 to 40, Bridgefoot Street 192 to 16. Triangles of the whole world 2.5 % more. Not tested on a real tablet; other online players see a rider on the pony as a cyclist.

## Iteration 99: The last empty streets: fourteen real places

Asked: fill the last empty stretches; after this no new places
Changed: Fourteen places with a card each: Capel Street, Read's Cutlers, the Joyce statue, Tailors' Hall, the Iveagh Market, the National Concert Hall, the Gas Company building, Swift's birthplace, the Last Supper mural, St Paul's, the Croppies' Acre, the hurdle ford, the Linesman, the Father Noise plaque (js/lastgaps.js, js/lastart.js, texts in js/small.js). Invented: exact house fronts between them and the figures standing there. Sources: irishtimes.com 1.4884011, 1.3714851 and 1.1207239; en.wikipedia.org Capel_Street, Marjorie_Steele, Tailors'_Hall, Iveagh_Market, National_Concert_Hall, Dublin_Gas_Company_Building, Jonathan_Swift, Dublin, Dony_MacManus, Croppies'_Acre, Fr._Pat_Noise_plaque; walkingtours.ie; heritage.rcpi.ie; buildingsofireland.ie 50020031; waymarking.com WMQY36; rte.ie archives 2018/0924/995738, 2023/1103/1414475, 2016/0508/786420; archiseek.com p=16750, p=13220; dublininquirer.com; nch.ie; hmdb.org m=307816; dublin.ie; transportforireland.ie; inyourpocket.com; historyireland.com p=5419
Checked: new test t136 (all fourteen can be reached and read, streets stay walkable); whole set on the shared copy without errors; pictures of all fourteen

## Iteration 100: Real flight, grass you walk through, fire with depth

Asked: The person sent a list of techniques to try out, then: use this only where it makes sense.
Changed: Used: procedural grass (blades bend under feet), projectile physics (sliotar, free shots), raymarched fire in ten pubs, dust and bits of grass under running feet. Already there: skeleton animation, inverse kinematics. Left out: photoscanned assets (hosts not reachable), Voronoi fracture (nothing in this story breaks).
Checked: New test for flight, bar, post, goal, grass and fires; whole test set passed; pictures of cliffs, valley, park and pubs looked at.

## Iteration 102: Light, cloth, wet cobbles and houses built by rules (iterations 101 and 102)

Asked: Two lists of light and surface techniques (colour temperature, practical lights, bounce light, contact shadows, depth of field, refraction, wet reflections; cloth folds, shape grammar, parallax occlusion, catenary cables, forward scattering, physically based materials, volumetric fog), used only where it makes sense.
Changed: 101: warm and cold lamps, bounce light, contact shadows, rain drops that bend the light on bus windows, depth of field on benches and in portraits. 102: folds in clothes, deep cobbles, rough and shiny materials, mist that lamps light up, tram wires that hang like real wires (46 masts), and houses in five streets built by a grammar of doors, bays, gables and roofs (js/grammar.js) instead of the toy models, which were removed (1.3 MB less). Invented: the exact order of the new house fronts and the places of the masts.
Checked: New test t138; whole set on the shared copy (61 tests) without a failure; before and after pictures. About 9 per cent more computing time on the software renderer (measured before the new houses).

## Iteration 103: The old photo: one open question through the whole story

Asked: Look at the whole story for what keeps players going, with four steps: somebody to root for with a stake and a deadline; make them wonder; a real detail that changes what they expect; answer one question and open the next. Keep the facts. Also the complete play-through that was still open.
Changed: A story in eight pieces through all chapters (js/photo.js): a photo of 1966 in Sophie's backpack, two people who wanted to meet at Nelson's Pillar on the evening after the night in which it was blown up. Every step of the backpack mission ends with a question and says what is at stake. Under every board stands the question of the nearest new sight (js/curious.js). Play-through finding: 1.4 to 1.7 km back to the hostel before each day trip, so Sophie now offers a taxi. Invented: Rose, Jack, Frank, their letters, the fishing book, the guest book page. Sources (search results only, the pages could not be opened from here): dublincity.ie/library/blog/onthisday-1966-nelsons-pillar-destroyed, irishtimes.com 1.2560650 and 2026/12/16 (time, crowds round the stump), en.wikipedia.org Nelson's_Pillar and Arthur_Fields_(photographer), irishexaminer.com arid-20461291.
Checked: New tests t139a to d and t140 without a failure; a simulated play-through that always follows the suggestion (70 steps); pictures looked at. The whole set was still running when this was saved; its result is in the next entry. New sentences have no recordings yet.

## Iteration 104: Everybody speaks, and Molly Malone as the theme

Asked: Record everything that was still silent; more cosy background sound and music where it makes sense; Molly Malone as the constant theme, more beautiful; other Irish tunes that are free to use.
Changed: 87 minutes of new recordings (896 clips): all side stories, day trips, hostel, visitors' questions, people in the street, and the narrator for rooms, small places, easy texts, riddles and quiz questions. Cards and short messages speak by themselves; passers-by are heard only when near and never over somebody else. Music (js/music.js): an arrangement of Molly Malone that returns after every other tune, a piano version for the quiet lounge, six slow airs, four sets of dances for the pubs, a busker version, all played by FluidSynth with FluidR3 GM (MIT licence); silence between pieces, quieter while somebody speaks. Six background sounds: birds, water at the quays, brook, wind, harbour, clock in the hostel. Fruit seller Bernie had never been recorded and is now. Changed so that recordings fit: Sophie no longer says the distance in the taxi message, the hint in the gaol names the rooms outside the speech. Sources: imro.ie/faq (traditional songs), pdinfo.com, imslp.org (O'Neill, Music of Ireland), trillian.mit.edu/~jc/music/book/ONeills, cambridge.org (provenance of the Londonderry Air).
Checked: Every cut compared with an offline speech recogniser; new tests t141 and t142; whole set on the shared copy (68 test parts) passes, with a stand-in for the voice of the device: nobody speaks with it any more. The two checks that failed in iteration 103 (t115, t121) were disturbed by the new photo page; the checks were adapted and pass. Loudness was measured, not judged by ear. Not voiced on purpose: answers to choose from, tasks, German, explanations of mistakes. Not tested on a real tablet.

## Iteration 105: Play with a game controller

Asked: One tester wants to play on the television with an Xbox controller connected to an iPad. First only in the private test version.
Changed: New file js/pad.js: the sticks walk and look, A acts, B goes back, X jumps, RT runs, Y opens the map; on cards, in the shops, on the map, in the small games, on the start page and in the character editor a golden frame goes from button to button. The finger buttons disappear while a controller is used and come back at a touch. Without a controller nothing changes. Five values in config.js, help in the menu and on the start page. Invented: the layout of the buttons and the golden frame. Sources: none in the game.
Checked: With a pretended controller (no real one was available): start page, editor, walking, running, looking, jumping, map, sight, tourist, notebook, pub, bike, hurling, cafe, drum: no failures at 960x540, no page errors. Not checked: a real controller, a real iPad, and streaming to a television. The whole older test set (68 parts, no controller) ran afterwards: no failures, no page errors.

## Iteration 106: A steadier controller

Asked: The controller works on the tablet, but there were disturbances: it drops out, or the character walks on by itself.
Changed: js/pad.js: buttons are looked at every 8 ms and not only once for each picture, so short presses count at a low frame rate; a gap in the signal of up to 2 seconds only stops the player; without the focus the last value is not repeated; a finger on the joystick no longer steers on after the controller has taken over; larger dead zone for worn sticks (0.16 to 0.22). The help shows how often the signal was lost. Invented: none. Sources: none in the game.
Checked: With a pretended controller: 37 checks, six of them new for these disturbances, no failures. 17 older test parts without a controller: no failures. Not checked: a real controller and a real iPad, so which of these causes the tester met is not known.

## Iteration 107: Full screen

Asked: A tester plays on a laptop in the browser and would like full screen.
Changed: New file js/full.js: a full screen button beside the menu on computers, and one in the settings of the menu on every device whose browser can do it. If the browser says no, a message names F11. Invented: none. Sources: none in the game.
Checked: Button and menu, on and off, refused, one row of buttons at 1280 and 1000 pixels: no failures; map with a controller and 8 older test parts: no failures. Not checked: inside claude.ai on a real laptop.

## Iteration 108: What the tester found

Asked: Feedback from a play test: the mission gets lost after a present, a cup in the hand after buying a stamp, the fiddle cannot be put away, letters are given to nobody, and will the game still be saved tomorrow?
Changed: After a small thing on the way the arrow goes back to the mission; presents no longer lead to the next present. Only who orders a drink gets a cup. Gifts go into the backpack and come out with one button. Letters are given to people, in the red pub also inside at the bar; 'I'm lost' helps in three steps. A save code to copy and to load. Invented: the people who wait for the letters. Sources: none.
Checked: New tests t146, t146b, t147 and the older parts that touch these things; three older checks fail in the same way with iteration 107 (a count of sounds, two recordings that are quiet, one line without a recording). Not checked on a real tablet.

## Iteration 109: A new beginning with Rose

Asked: The testers asked why they do all this. Rose and Jack are to be the heart of the game from the first minute, with leads to choose from and Rose always at hand.
Changed: Rose stands in the rain when one arrives. An old man looks for a photo on the way to the park. The photo in the backpack leads to Rose, who sits by the fire in the lounge from now on; over the fire hangs a pinboard with everything one has found. Her notebook of 1965 opens three places in any order, then the story goes on to Howth, Glendalough and the cliffs, and each clue names the next place. The guard tells everybody about the old man and the emergency numbers. Saved games go on without losing a piece. New lines are only text so far. Invented: Rose, Jack, the notebook, what Frank and the guard have seen. Sources: https://www.gov.ie/en/service/89da6-how-to-contact-emergency-services-in-ireland and https://112.ie/common-questions/ for 112 and 999.
Checked: New tests t148 to t148e: the whole story from the rain to the Spire, nine kinds of older saved games, the talk with the guard. 38 older test parts: t45, t58, t59 and t67 still fail (t45 in the same way with iteration 107, t67 is a known line without a recording, t58 and t59 expect an older number of sights). Not checked on a real tablet, and not yet played by a person.

## Iteration 110: A day with a clock, and Saoirse's concert

Asked: The testers wished for days as in The Sims, with food and sleep, and they wanted to be there when Saoirse plays.
Changed: After the backpack is found a clock runs. Morning, midday, afternoon, evening and night have their own light and weather. Walking takes energy, food gives it back; who is exhausted runs slowly and may ring Sophie, and the soup is free. In the evening one goes to bed, sees what one has found out, and chooses a lead in the morning. Rose is leaving in five days, but nobody is ever too late. Trips take time. Saoirse plays in the Auld Dubliner in the evening: one gives her courage, hears the whole song, and the old man with the cap is there. Rose knows the song. New lines are only text so far. Invented: the words of the song, the concert, Rose and Jack; the tune is the traditional The Parting Glass, already in the game.
Checked: New tests t149 (clock, energy, night, morning, old saved games) and t150 (the concert before and after the end of the story, leaving too early) pass. 31 older test parts: all pass apart from t67 (one known line without a recording), the welcome check in t148 (the test reads the card too early) and one check in t73 that expects nothing at all to change while the clock now runs. t50, t65 and t71 were adapted to the clock. Not checked on a real tablet, not yet played by a person; the length of a day is a first guess.

## Iteration 111: The dark lane behind the pub

Asked: An optional scene in a dark lane behind the Auld Dubliner: a pushy stranger, and how one gets out of it. The pocket alarm is the reward afterwards.
Changed: After six in the evening the lane behind the pub gets dark and quiet. A stranger offers a shortcut. One says no, short and loud, walks back to the lights, tells Saoirse or the barman or rings 112 or 999 oneself. He never touches or follows anybody and nobody can lose; turning round at once is praised, too. Garda Roche says that it was not your fault and gives a pocket alarm, which sounds from the emoji button; badge Street smart. On the back wall of the pub one can now see R. K. + J. N. 1965, and Rose knows the story behind it. Once only, by chance, no marker. Invented: the scene, Garda Roche, the letters. Sources: pepper spray is prohibited (gov.ie, Firearms, your questions answered); walk where there are lights and people, ring 112 or 999 (garda.ie, personal safety and Campus Watch).
Checked: New test t151 passes: nothing by day, quiet at night, turning round, polite and loud answers, the call, reward, never again, alarm. Eight older test parts pass (concert, clock, hostel, pubs). Looked at on a laptop picture. Not yet played by a person.

## Iteration 112: Four traces of Rose and Jack in the city

Asked: Connect Bewley's, the GPO, Nora's letters and the pubs with the story, and find out which new sentences need recordings.
Changed: Four optional traces. At Bewley's the waitress has the order book of 1965. The barman at O'Donoghue's asks for something one has read there and speaks of a green book, which is Saoirse's. Nora has found a letter of 1966 without a proper address; Rose reads it by the fire and sends one to the GPO, where Jack has been asking for a letter every year. Each trace brings the next day trip one step closer, like a green board, is pinned on the board, and comes back on the last evening: her four words, a cherry bun, the fiddle. Nora's six letters now have a reason. Characters in the quiz cards are never read by the voice of the tablet any more. New list evidence/voices-todo.md: 67 pieces without a recording. Invented: Rose, Jack, the order book, the letter and all the talks.
Checked: New test t152 passes (order, arrows, wrong answers, letter to Rose before the GPO, closer to the trip, last evening). 13 older test parts pass. Looked at on laptop pictures. Not yet played by a person.

## Iteration 113: Rose and Jack can be heard

Asked: Record the new sentences now
Changed: All sentences of Rose and Jack and the first one of Sophie about the photo are recorded with the same voices as before; recordings that nobody uses any more are gone. At the second concert Jack comforts Rose. Invented: the sentences. Sources: none needed
Checked: Every cut compared with speech recognition; in the game every line uses the right voice and never the one of the tablet; the earlier tests of the traces and the concert pass

## Iteration 114: Jack is always one door ahead

Asked: Go on with the plan and record all missing sentences.
Changed: Two more traces: Coach Mick in Croke Park (Jack's medal) and the tourist Emily at the Famine Memorial, who met Jack. Jack is seen three times in the city (bookshop, Bewley's, Auld Dubliner) and has always just left by another door. The medal and the plane ticket return in the last scene. 45 sentences recorded with 17 voices, so every spoken line of the iterations 108 to 114 has a recording; Saoirse's song text stays text over the music. The letters can be read aloud again. Invented: Coach Mick, Emily's meeting with Jack, the medal. Sources: none new.
Checked: t154 (new scenes, 24 ok), t155 (every new recording is found with the right voice and can be decoded, 2 ok), t150 to t153 and eleven older tests without a failure. Cuts checked by speech recognition and word times. Not checked: how the recordings sound to a person, a real tablet.

## Iteration 115: One dance at the Spire

Asked: Go on with the plan, and record everything that is spoken
Changed: The ending can now be played. After the last card the player can stay for one dance: Rose and Jack dance at the Spire, and everybody the player has helped stands around them and says one line. Rose asks, the player answers and dances too, and Frank takes a second photo. It hangs beside the old one in the notebook. Saved games that are already finished get a hint to it, and Jack starts it again at any time. The photo stays out of the save code. 16 sentences recorded with 13 voices. Invented: Rose, Jack, the guests, all sentences.
Checked: the whole scene played through in the browser (15 checks), all new recordings found with the right voice, older checks of 110 to 114 again, distance to the cars measured, pictures looked at; recordings compared with the text by speech recognition only, not heard by a person

## Iteration 116: The day trips follow Jack

Asked: Work through the rest of the plan without waiting for tests in between.
Changed: Jack's traces can be found on the day trips themselves: Christy shows his father's book in Howth, flowers and a card lie on a bench at the Upper Lake, and a guest book stands at O'Brien's Tower. Whoever goes home without them still hears it from Sophie. New trace: a card to the harbour in Howth from the green post box. Invented: the book, the card, the guest book. Sources: none needed.
Checked: t161 in four parts, t162 pictures, t150, t152, t153, t154, t156, t148b without a failure; t139c is out of date (written for five pieces).

## Iteration 117: Everything belongs to Rose and Jack

Asked: Go on until everything of the plan is done; new sentences may be recorded.
Changed: The quiz is asked by Rose at the fire, the postcard is about her, and a letter from Rose and Jack comes after the end. Riding a bike, the tram or the pony brings one sign of Jack each. Golden shamrocks that were found hang as lights over the party, and a bought present can be given to the two. Zuzia's song and Saoirse's music in the pub can now be seen and heard. New trace in The Brazen Head: two red lemonades. 26 new recordings. Invented: Rose, Jack, all they say. Sources: none new.
Checked: Flow tests for quiz, rides, party, pub, trips and card: all ok, no page errors. Every new recording is found with the right voice and can be decoded; speech recognition hears the right start and end of each.

## Iteration 118: Saddle under the coat, lamps that do not blind

Asked: The saddle pokes through the jacket; some things are overexposed (two photos)
Changed: Smaller saddle, long coats are pulled up while riding, the rear light sits on the mudguard; the light of many lamps on one wall levels off (lamp_most), so pale stone keeps its joints, a little also inside houses
Checked: Pictures before and after: five kinds of jacket, pedal positions, side and back; three stops of the Luas in night, rain, dusk and storm; hostel, GPO, Howth, day; bike and way tests

## Iteration 119: Clean grass, wheels on the ground, calls in the street

Asked: The grass in the distance looks odd; can beautiful run faster; the wheel of the bike sinks into the pavement; is really everything spoken?
Changed: Dull surfaces stay dull (single shiny rows of points in the grass are gone). Faster: people far away, in shadows and in the depth pass have fewer triangles, the soft shadow and the lamps calculate less, the picture may have a little fewer points and is sharpened. Both wheels of the bike follow the ground, it tips at a kerb. 44 short calls (stalls, ducks, Croke Park, bell, pony) have recordings, most with a man's and a woman's voice. Invented: none
Checked: Software renderer, St Stephen's Green at dusk: 1723 to 1359 ms at the lowest sharpness; not measured on a real tablet. 40 kerbs: wheels at most 1 mm in the ground (before 14 cm at the front). New recordings decoded and with the right voice. Flow tests t152, t163, t147, t143c, t61 as in 118

## Iteration 120: The day turns slowly and comes to an end

Asked: Cycling should use energy, too; the day must not go on for ever; the times of day should change smoothly, not suddenly.
Changed: Light, sun, sky, fog, rain, lamps and windows now move from one part of the day to the next in about one hour of the game instead of behind a black page (js/weather.js, js/evening.js, js/gl.js). Cycling costs 1.5 times the energy of walking, fast cycling twice, standing half; a tired cyclist is slow. At eleven o'clock the day is over: Sophie rings and sends a taxi, or the last bus or train leaves from a trip, then the talk about the day, bed and a new morning. The clock also runs in houses and, half as fast, on trips; before it stood still there. Four new spoken lines by Sophie. Invented: the closing time of the hostel, the last bus and train at eleven.
Checked: Six pairs of scenes in steps: 2 % of the change moves the picture by 1 to 2 %, no jump in the middle; energy for each way of moving; the end of the day in the city, in Howth, at the Cliffs of Moher and in Phoenix Park; earlier tests as before. Not measured on a real tablet.

## Iteration 121: One arrives at three, and the day ends at ten

Asked: The first day is shorter, because one arrives at the hostel at about three; the evenings end at ten, as pupils should not be out later.
Changed: The clock of the first day starts at 3 pm, also in old saves before the backpack is found. Sophie warns at nine and closes the door at ten; it gets dark at eight. A trip that starts late reaches its place by half past six if possible, so that there is time before the last bus. Garda Byrne says Good afternoon, and Con the night porter no longer says it is nearly eleven; six lines recorded anew. Invented: the closing time.
Checked: The clock and the sky at the start and through the first day; the end of the day in the city, in the hostel and at the Cliffs of Moher; all six recordings found with the right voice; earlier tests as before. The picture shows the light halfway between day and evening.

## Iteration 122: Everybody on the trips speaks, and the zoo is fenced all round

Asked: People in the Phoenix Park (jogger, Garda, Mr. G in the pub) should say their sentences themselves at once; the zoo looks unfinished, one can walk round half of it; it need not be walkable.
Changed: Recorded everything that was silent in the Phoenix Park, the Hole in the Wall, at the Cliffs of Moher and in Doolin (people, signs, Mr. G and his answers, people chatting), and the chats in Howth and Glendalough; the whole sentence is spoken as soon as the card opens (js/inside.js), no new file, packs comfort, moher, howth, glendalough, mrg. The zoo has one fence all the way round: rails at the front, boards at the sides and behind (js/phoenix.js YARD).
Checked: t197: every card in eleven places of the trips speaks a recorded sentence in the right voice; nobody can walk inside the zoo. t198: Mr. G in seven pubs, first and second visit. t124, t126. Words of the new recordings read back by a speech recogniser. Not heard by a human ear.

## Iteration 123: The same picture with half the work

Asked: Make beautiful faster on the tablet (18 pictures per second), without making it uglier.
Changed: Commands that only repeat what already holds are no longer sent to the graphics chip (js/gl.js thrifty). People who stand in a piece of the city that the houses hide are not drawn (js/game.js). The chip is asked less often what is hidden, and once for a whole round (js/hidden.js). Small things on people are left out where only distances are drawn (js/character.js). Colour of the lamps worked out once (js/evening.js); the mirror in the wet ground is a little smaller. The menu shows how long the program itself needs for a picture. One more recorded answer.
Checked: t199: commands per picture 4301 -> 1992 (rain), 4424 -> 948 (day). t201: the same moment with and without the hidden people, nine places: no point differs beyond the noise. Pictures side by side with iteration 121 in nine places (left old, right new). t116, t125, t137, t141, t163, t186, t191, t197, t198: no errors. Not measured on a real tablet.

## Iteration 124: Sharp again after a stutter

Asked: Speed on the phone at beautiful: 29 to 45 pictures per second, picture only 283 x 532.
Changed: With graphics chosen by hand every change of sharpness is now a trial (js/game.js sharper): softer only stays if it makes the game faster, sharper comes back from 28 pictures per second on and stays if it is smooth. Before, a stutter blurred the picture until 50 per second were reached.
Checked: sharper() with seven made-up devices: settles in all of them. t204: 16 s at 12 per second, then 38: before 283 points wide for good, now back to 590 (left before, right now). t116 no errors. Not measured on a real phone.

## Iteration 125: A speed test for the tablet

Asked: 15 pictures per second on the tablet at beautiful, program 10 to 20 ms, picture 898 x 602: the points cost the time, not the commands.
Changed: js/rescue.js gauge: draws the same moment again and again, each time without one part, and lists the milliseconds. Button in the menu only with speed_test 1 (config.js), which is set in the test version alone.
Checked: t205: runs through all 29 lines without errors, and the game goes on afterwards. Real numbers have to come from the tablet.

## Iteration 126: Nothing around the picture slows it down

Asked: Speed test on the tablet: one picture at 1496 x 1003 takes 38 ms, but while playing it is 66 ms at 898 x 602. So something outside the drawing costs time.
Changed: index.html: the buttons on top no longer blur what is behind them (a blur the browser had to do anew for every picture), they are a little less see-through instead. js/game.js: signs and speech bubbles are only moved, not laid out anew. js/rescue.js gauge: also measures as in the game, with and without glass buttons, buttons, drawing; the whole picture is timed anew before every line.
Checked: t202 side by side with iteration 121: looks the same. t206: signs in four places at most one pixel off. t116 without fails. t205 runs through. The gain on the tablet is not measured yet.

## Iteration 127: People with half the triangles

Asked: Speed test on the tablet at 898 x 602: 15 per second, drawing 48 to 58 ms, people 12 ms of it although they fill little of the picture.
Changed: People were 517,000 triangles in one picture, all houses together 24,000. js/gl.js skinMesh: triangles in order of the part of the body, js/character.js draws only the parts that are not hidden under clothes. js/coarse.js fine: a middle form for hair, hats, bags and heads where one cell is at most two points of the picture, and always in shadows. js/gl.js skinFS: two programs, only people in mirrors can throw points away, so that the chip skips what is hidden; one value less from corner to point. js/rescue.js gauge: two control lines.
Checked: t200 near Temple Bar in the rain: people 517k to 235k triangles, depth 115k to 66k, shadow 95k to 55k. Without the middle form 0.2 per cent of the points differ. Side by side in the park, in the rain and in the lounge (picture: left before, right after) no difference to be seen. t116 without fails. The gain on the tablet is not measured yet.

## Iteration 128: Houses and ground with less work

Asked: Make the houses and the ground faster. Third speed test on the tablet (iteration 127, 778 x 521): 19 per second, people 2 ms instead of 12, whole picture 40 ms; wet ground 10.5, streaks 7.5, mirror 8, wear 7.5.
Changed: js/gl.js: four programs instead of two (walls, ground, leaves, mirrors), each only with what it needs; staticMesh sorts the triangles for it, drawWalls. Cobbles look for the gaps with one look a step. js/evening.js: the mist of a lamp is only worked out when the lamp can be in the picture (sort), streaks without two roots per lamp and only where something is seen. Mirrors without bumps, wear and soft shadows. js/noise.js: shorter sum. js/rescue.js: lines for cobbles, ground, walls; the button lines are gone.
Checked: Side by side with iteration 127 (picture: left before, right after) near Temple Bar, in the rain, in the lounge, in the park and in Howth: no difference to be seen; 0.2 to 3.2 per cent of the points differ a little, most on the cobbles. t116 without fails, the speed test runs through. The gain on the tablet is not measured yet.

## Iteration 129: Mirrors, leaves and corner shade with less work

Asked: Make the mirror, the leaves and the corner shade cheaper. Speed test on the tablet (iteration 128, 898 x 602, at the river): 22 per second, whole picture 36.5 ms; mirror 8, leaves 6.5, depth for corners 6.5.
Changed: js/gl.js: solid things in mirrors, the depth picture and the shadow map no longer share a program with the leaves, so nothing there throws points away any more. What lies under a mirror is cut off by the graphics chip (WEBGL_clip_cull_distance; the old way where a device cannot do that). Leaves: first only how far away they are, then the colours (leavesFirst), and the simple shadow on leaves. js/game.js: the nearest first in the depth picture, too. js/rescue.js: a line 'leaves in one go'.
Checked: Side by side with iteration 128 (picture: before, after, difference five times stronger) near Temple Bar, at the river, in the park and in Howth, also in Glendalough: no difference to be seen. The mirrors themselves are the same to 0.1 per cent of the points, with and without the chip's own cut. A first try with a slanted near plane swallowed thin door frames in the mirror and was taken out. Leaves take 22 per cent less time in software drawing (97 to 76 ms). t116 without fails, the speed test runs through. The gain on the tablet is not measured yet.

## Iteration 130: Fewer stutters while walking

Asked: It looks really good, but it stutters a little here and there. Fourth speed test on the tablet (iteration 129, 904 x 606): 21 per second, people 12.5 ms, program 8.3 ms.
Changed: js/crowd.js: single pictures took the program four to five times as long as the others. The places for new passers-by are now looked up once and not anew for each of them, and only one person is placed in each picture (pickSlot, update). People far away move half in one picture and half in the next, no longer all at once. Whom nobody sees walks on, but takes up the pose only now and then.
Checked: Walks through the city with the program's time for each picture, before and after, side by side: near Temple Bar the slowest hundredth 12.9 to 8.4 ms and the slowest picture 17 to 12.3, on the way south 17.4 to 15.2 and 28 to 21. As many people around as before (55 to 58 and 82 to 84 within 75 m), hardly anybody appears in view (3 or 4 in 1,000 pictures, before 2 or 3). Same picture (before, after, difference five times stronger). t116 without fails. How it feels on the tablet is not checked yet.

## Iteration 131: Voices keep trying until they are there

Asked: Played the official version: Maureen and the flower seller spoke with a robot voice and some people in the street said nothing. Was everything taken over?
Changed: js/voice.js: the list of the recordings was asked for only once; if that failed, everybody had the voice of the tablet and passers-by were silent until the page was loaded again. It is now asked for until it is there, a recording is tried four times, and somebody who has been recorded never speaks with the voice of the tablet (load, warm, say). js/game.js: the voices of the first people and of the street are fetched as soon as the game begins; while a voice is on its way the button says Loading, and Try again if it does not come. voice_wait 4 to 2.5 s, now the time until that note.
Checked: All 256 files of the official version compared with the build by checksum: none differs. Sophie, Maureen and Nuala with the list failing once: nine of nine lines by the device before, none after; recordings failing twice and six seconds late: all spoken by the recordings; recordings never coming: silent, Try again. All 32 lines of the mission and the letters have recordings. t116 without fails. Whether this is what happened on the user's tablet cannot be seen from here.

## Iteration 132: Nuala stands beside Molly Malone

Asked: Nuala stands in the crowd that listens to somebody, which looks odd. Could she stand on her own, perhaps right beside Molly Malone?
Changed: js/story.js, js/game.js: Nuala moved from the middle of the busker's listeners to the free side of the statue and looks towards those who arrive; a person of the mission can be given a direction (yaw).
Checked: Free ground all around her, the nearest standing person is 11 m away over 30 seconds, one can talk to her; pictures from the way there and close up. t116 without fails.

## Iteration 133: A real wave, and the rain stops when people say so

Asked: The wave looks very odd. And after Garda Byrne it said that the sky was clearing up and the rain had stopped, but it had not.
Changed: js/move.js (hail), js/character.js: the clip called wave only reached for something at the height of the hips. Now an arm goes up beside the head, palm to the front, the forearm swings and the hand follows; with something in the right hand people wave with the left. Statues and the children at the ducks keep the old clip under the name offer. js/weather.js, config.js (rain_turn): the change of the weather takes 85 seconds and was announced when it began; now the rain stops or begins in the first quarter and is talked about at that moment; no word of rain that stops if it was dry before.
Checked: Eight pictures of one wave; a man without and one with an umbrella. After Garda Byrne dry after 21.3 s, said at 21.3 s with no rain left; five other changes of the weather said at the right moment. t116 without fails.

## Iteration 134: Statues sit on their benches

Asked: At the Hags with the Bags the sitting figures vanish in the bench. Fix it and bring everything to the current version.
Changed: js/places.js: the two women sit 31 cm further forward, so that knees and legs are in front of the bench. All other sitting statues were looked at too: js/trail.js (the poet's legs went through the seat), js/landmarks.js (the four figures at the O'Connell Monument were nearly buried in the step; now larger, on its edge, looking outwards), js/sites.js (a knee went through the block), js/greenside.js (a figure sat on nothing; now on a stone).
Checked: Close-ups of every sitting statue from the front and, where nothing stands in the way, from the side. t116 without fails.

## Iteration 135: No stripes on the wet street, a small map, signs only close by

Asked: The stripes from top to bottom on the wet street look wrong, take them out. Too many icons fly around: let them come up only close by. A small map at the bottom as in GTA, with the icons small in it.
Changed: js/evening.js, js/game.js, config.js (street_mirror 0, street_shine 2.2): the wet street no longer mirrors houses, windows and lamps; it has a soft sheen and warm pools of light under the lamps; the street is no longer drawn a second time for the mirror. The river still mirrors. js/map.js (MiniMap), index.html: a round map above the joystick, beside it on a phone held sideways; it turns with the camera, shows signs within 60 m and the destination on its rim; a tap opens the big map. js/game.js (signNear; sign_near 16, sign_goal 110, sign_most 5): signs come up within 16 m, names within 10 m, five at most.
Checked: Signs in the picture at eight places: from 0.9-3.1 on average to 0-1.1. Buttons do not cover the small map in three screen shapes. Tap opens the big map. t116 without fails. The gain in speed has not been measured on a tablet.

## Iteration 136: Houses and lights stand in the puddles

Asked: Without the stripes no reflection was left at all. The golden old picture and the one with puddles both look good.
Changed: js/evening.js: houses, lights and people are mirrored in the puddles only, clearly and not drawn out into stripes; the rest of the street has a sheen. config.js: street_mirror 1, street_gold 0.28 (a touch of the golden lamp light is back), street_shine 1.8.
Checked: Pictures at four places and on a phone screen; t116 without fails. The street is drawn a second time for the mirror again, as before 135; speed not measured on a tablet.

## Iteration 137: A slim bar at the top

Asked: Slim down the bar at the top: the map button is no longer needed there, as the small map at the bottom opens it.
Changed: index.html, js/game.js, js/pad.js, js/passport.js: at the top only sights, points, money or clock, camera and menu are left, in one row. Notebook, map and sound are three large buttons at the head of the menu; the number of tourists stands in the passport. On phones the final tasks are in the menu, too, which then has a golden ring. The buttons of a controller for map and notebook work as before.
Checked: One row without overlaps on four screen sizes, early and late in the game; notebook, map, sound, final tasks and passport open. t116 without fails. The controller was not tried out.

## Iteration 138: Cobbles end at the kerb

Asked: The cobbles near the hostel should not reach out onto the road.
Changed: js/world.js (atKerb): a cobbled street ends at the edge of the asphalt road it leads into; centre line and crossing marks on the quay are whole again. It holds for every cobbled street that ends in a road.
Checked: Pictures before and after at the corner by the quay, and from above at three more streets; t116 without fails.

## Iteration 139: The pavement runs on past the cobbles

Asked: Now the pavement has a gap where the cobbles end.
Changed: js/world.js: where a cobbled street meets a road, the pavement of the road runs on across it with its kerb; the cobbles start behind it. The heights for walking follow.
Checked: Pictures at the corner by the quay from both sides, and from above at Fleet Street, Parliament Street and Merchant's Arch; t116 without fails.

## Iteration 140: Mrs Kinsella's house is a real house

Asked: Mrs Kinsella's wall stands loose on the pavement in front of another house.
Changed: js/world.js, js/cosy.js, js/nook.js, js/visits.js: every house notes where its front is; Mrs Kinsella has the whole ground floor of one house, turned as its wall is, with four windows and a calm green wall, and the candle stands at the window behind her table. The bakery sits in one pane of its shop front, turned the same way. Table, chairs and the people on them follow.
Checked: Pictures of both from several sides; t116, t119, t120 and t161 (candle, tea, knitting) without fails.
