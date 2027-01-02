// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; brought in from an existing game (evidence/door.md)
// Date: 2026-12-26
// Every value a designer would tune, each with value, min, max and step. js/game.js reads them
// live through tune.<name>; the tweak panel (tune.js) shows a slider for each, in this order.
window.CONFIG = {
  walk_speed: { value: 2.1, min: 1, max: 5, step: 0.1 }, // metres per second
  run_speed: { value: 6, min: 2, max: 12, step: 0.1 }, // metres per second, right after one starts to run
  sprint_speed: { value: 9, min: 3, max: 14, step: 0.1 }, // metres per second after running on for a moment; same as run_speed = no sprint
  sprint_build: { value: 2.4, min: 0.5, max: 10, step: 0.1 }, // how fast a run becomes a sprint, metres per second gained each second
  room_speed: { value: 3.8, min: 1, max: 8, step: 0.1 }, // how fast one can run inside a house, metres per second
  run_turn: { value: 4.5, min: 1, max: 15, step: 0.5 }, // how fast a sprinter changes direction, lower = wider curves
  run_camera: { value: 1, min: 0, max: 2, step: 0.1 }, // how much the camera falls back, widens and swings behind a runner, 0 = not at all
  jump_speed: { value: 4.1, min: 2, max: 8, step: 0.1 }, // upward speed at take-off, metres per second
  gravity: { value: 12, min: 4, max: 24, step: 0.5 }, // metres per second squared
  start_grip: { value: 9, min: 2, max: 30, step: 0.5 }, // how fast the player gets going, higher = at once
  stop_grip: { value: 11, min: 2, max: 30, step: 0.5 }, // how fast the player stops, higher = at once; a sprinter needs about twice as long
  air_grip: { value: 1.8, min: 0, max: 12, step: 0.2 }, // how much one can steer during a jump
  body_lean: { value: 1, min: 0, max: 2, step: 0.1 }, // how far bodies lean when they start, stop and turn, 0 = always upright
  most_points: { value: 1.5, min: 0.5, max: 4, step: 0.1 }, // Graphics chosen by hand: with how many million points of picture it starts at most, so that large tablets do not work harder than others
  detail_far: { value: 35, min: 0, max: 400, step: 5 }, // metres from which on houses, lamps and window sills are drawn in a simple form
  hide: { value: 1, min: 0, max: 1, step: 1 }, // 1 = what stands behind the houses is not drawn
  sweet_wait: { value: 16, min: 3, max: 120, step: 1 }, // seconds on a seat in the bus or train until the neighbour offers a sweet
  nap_wait: { value: 40, min: 5, max: 240, step: 5 }, // seconds on a seat on the way home until one's eyes close
  nap_time: { value: 8, min: 3, max: 30, step: 1 }, // how long one sleeps, seconds
  bus_night: { value: 0.66, min: 0.1, max: 1, step: 0.05 }, // how bright the bus home is after Mossy has turned down the lights; 1 = as before
  keep_place: { value: 3, min: 1, max: 30, step: 1 }, // seconds between two notes of where one is on a day trip, for the case that the tablet stops the game
  voice_packs: { value: 12, min: 6, max: 60, step: 1 }, // recordings of how many people or places are kept ready at the same time
  speed_test: { value: 0, min: 0, max: 1, step: 1 }, // 1 = the menu offers a speed test that shows what each part of the picture costs on this device; only for the test version
  least_sharp: { value: 0.72, min: 0.5, max: 1.5, step: 0.05 }, // Graphics chosen by hand: how soft the picture may get to run smoothly, 1 = one point for each of the screen's own
  sharpen: { value: 0.7, min: 0, max: 2, step: 0.05 }, // how much the edges are sharpened when the picture has fewer points than the screen; only with Graphics: beautiful
  minimap: { value: 60, min: 0, max: 200, step: 5 }, // the small round map: metres from the player to its rim, 0 = no small map
  sign_near: { value: 16, min: 5, max: 80, step: 1 }, // metres from which on the signs over places and people come up; their names at 0.6 of it
  sign_goal: { value: 110, min: 20, max: 250, step: 10 }, // the same for the destination and the mission
  sign_most: { value: 5, min: 1, max: 30, step: 1 }, // how many signs there are at once in the street, the nearest first
  relief_strength: { value: 1, min: 0, max: 2, step: 0.1 }, // depth of cobbles, bricks and stone; only with Graphics: beautiful
  window_depth: { value: 1, min: 0, max: 2, step: 0.1 }, // how far windows and doors lie behind the wall, 0 = flat; only with Graphics: beautiful
  gloss_strength: { value: 1, min: 0, max: 2, step: 0.1 }, // how much glass, paint and worn stone mirror; only with Graphics: beautiful
  shadow_softness: { value: 1, min: 0, max: 3, step: 0.1 }, // how fast shadows blur with distance, 0 = one sharp edge; only with Graphics: beautiful
  occlusion_strength: { value: 2, min: 0, max: 4, step: 0.1 }, // how dark corners and the ground under things get, 0 = off; only with Graphics: beautiful
  occlusion_radius: { value: 1, min: 0.2, max: 2, step: 0.1 }, // metres: how far from a corner that reaches
  light_shafts: { value: 1, min: 0, max: 3, step: 0.1 }, // how much the air glows where the sun reaches it, 0 = off; only with Graphics: beautiful
  film_look: { value: 1, min: 0, max: 1, step: 0.1 }, // ACES tone mapping, 0 = off; only with Graphics: beautiful
  film_exposure: { value: 1, min: 0.4, max: 2, step: 0.05 }, // brightness going into the tone mapping
  wear: { value: 1, min: 0, max: 2, step: 0.1 }, // realistic look: dirt, runs of rain, moss and grain on walls and streets, 0 = clean; only with Graphics: beautiful
  photo_look: { value: 1, min: 0, max: 1.5, step: 0.1 }, // realistic look: colours and contrast like a photograph, 0 = off; only with Graphics: beautiful
  mist_mood: { value: 1, min: 0, max: 1, step: 0.1 }, // evening: pink mist, pastel sky and softer, stronger mirrors on wet ground, 0 = the darker violet evening
  soft_glow: { value: 0.5, min: 0, max: 1.5, step: 0.05 }, // evening: how much windows, lamps and the sky glow into the picture, 0 = off; only with Graphics: beautiful
  dark_edges: { value: 0.6, min: 0, max: 1.5, step: 0.1 }, // evening: how dark the edges of the picture get, 0 = off; only with Graphics: beautiful
  photo_sky: { value: 1, min: 0, max: 1, step: 0.1 }, // photographed sky (HDRI): seen behind the houses, in glass and water, and in the colour of the light, 0 = painted; only with Graphics: beautiful
  noise_detail: { value: 1, min: 0, max: 1.5, step: 0.1 }, // drifting clouds, banks of mist and puddles with ragged edges, 0 = without; only with Graphics: beautiful
  deer_shy: { value: 18, min: 5, max: 60, step: 1 }, // the deer lift their heads when somebody is nearer than this, metres
  deer_flee: { value: 12, min: 3, max: 40, step: 1 }, // nearer than this they run away (from further off when one runs or rides)
  deer_back: { value: 11, min: 2, max: 60, step: 1 }, // so long they stay away before they come back, seconds
  water_mirror: { value: 1, min: 0, max: 1, step: 0.1 }, // how clearly the Liffey, the bay and the lake mirror houses, bridges and people, 0 = only the sky; only with Graphics: beautiful
  skin_depth: { value: 1, min: 0, max: 2, step: 0.1 }, // light that goes into skin and leaves and comes out again (subsurface scattering), 0 = off; only with Graphics: beautiful
  grass_blades: { value: 110, min: 0, max: 240, step: 10 }, // blades of real grass on a square metre around you, 0 = none; only with Graphics: beautiful
  grass_height: { value: 1, min: 0.3, max: 2, step: 0.05 }, // how long they are
  fire_steps: { value: 22, min: 0, max: 48, step: 2 }, // how finely the fire in a fireplace is worked out
  contact_shadows: { value: 0.75, min: 0, max: 1, step: 0.05 }, // how dark it is right under shoes, table legs and stones; only with Graphics: beautiful
  bounce_light: { value: 1, min: 0, max: 2.5, step: 0.1 }, // how much light the lit ground throws back up
  lens_blur: { value: 1, min: 0, max: 2.5, step: 0.1 }, // how soft the background gets while you sit on a bench and in the photo with a friend, 0 = always sharp
  window_drops: { value: 0.55, min: 0, max: 1, step: 0.05 }, // drops of rain on the windows of the bus
  cloth_folds: { value: 1, min: 0, max: 2, step: 0.1 }, // folds of sleeves, trousers and jumpers, 0 = smooth
  cobble_depth: { value: 1, min: 0, max: 2, step: 0.1 }, // how deep the gaps between cobblestones look; only with Graphics: beautiful
  real_materials: { value: 1, min: 0, max: 1, step: 1 }, // shiny things mirror like real ones (cars, trams, brass, glass), 0 = the simpler gloss; only with Graphics: beautiful
  volume_mist: { value: 1, min: 0, max: 3, step: 0.1 }, // how thick the banks of mist are that lie between the houses; only with Graphics: beautiful
  rain_sparkle: { value: 1, min: 0, max: 3, step: 0.1 }, // how much the rain lights up where you look towards a lamp
  particles: { value: 1, min: 0, max: 2, step: 0.1 }, // breath, chimney smoke, steam, falling leaves, splashes, dust and sparks, 0 = none; only with Graphics: beautiful
  motion_blur: { value: 0.7, min: 0, max: 1.5, step: 0.1 }, // how much the picture smears when the camera turns or rushes along, 0 = off; only with Graphics: beautiful
  colour_grade: { value: 1, min: 0, max: 1.5, step: 0.1 }, // colours of shadows and lights as in a film, each place with its own mood, 0 = off; only with Graphics: beautiful
  evening: { value: 1, min: 0, max: 1, step: 1 }, // 1 = rainy evening, 0 = the sunny day as before
  rain: { value: 1, min: 0, max: 3, step: 0.1 }, // how much rain falls in the evening
  street_mirror: { value: 1, min: 0, max: 1.5, step: 0.05 }, // how clearly houses, lights and people stand in the puddles, 0 = no mirror, and the street need not be drawn twice; read once at the start
  street_gold: { value: 0.28, min: 0, max: 1.5, step: 0.05 }, // the golden shine of the lamps on the wet street; read once at the start
  street_shine: { value: 1.8, min: 0, max: 5, step: 0.1 }, // how much the light under a lamp shines on the wet street; read once at the start
  wet_ground: { value: 1, min: 0, max: 1.5, step: 0.1 }, // how much streets and pavements mirror in the evening
  lamp_glow: { value: 1, min: 0, max: 2, step: 0.1 }, // brightness of street lamps and shop windows on their surroundings
  lamp_most: { value: 1, min: 0.3, max: 9, step: 0.05 }, // evening: how bright the lamps can make a pale wall or the ground (a little more inside houses); 9 = no limit
  ps2_look: { value: 0, min: 0, max: 1.5, step: 0.1 }, // the old retro look: faceted people and film grain in the evening, 0 = smooth
  bike_speed: { value: 10.5, min: 4, max: 18, step: 0.5 }, // rented bike: metres per second
  pony_speed: { value: 7, min: 2, max: 14, step: 0.5 }, // on the pony: metres per second
  pony_fast: { value: 13, min: 4, max: 20, step: 0.5 }, // the same with RUN
  bike_fast: { value: 14, min: 5, max: 22, step: 0.5 }, // the same with RUN
  bike_turn: { value: 2.8, min: 0.8, max: 5, step: 0.1 }, // how fast a bike takes a curve
  bike_push: { value: 1.3, min: 0.3, max: 5, step: 0.1 }, // how fast it gets going
  hour_seconds: { value: 85, min: 10, max: 600, step: 5 }, // how long an hour of the day lasts, in seconds of walking about
  bed_time: { value: 22, min: 21.5, max: 23.9, step: 0.1 }, // at this hour the day is over: Sophie closes the door and sends a taxi; 22 = ten o'clock, as the spoken lines say
  arrive_time: { value: 15, min: 8, max: 20, step: 0.5 }, // at this hour the clock of the first day starts: one has just arrived at the hostel
  trip_latest: { value: 18.5, min: 12, max: 21, step: 0.5 }, // the way to a trip never takes longer than until this hour, so that there is time left before the last bus
  trip_clock: { value: 0.5, min: 0, max: 1, step: 0.1 }, // on a day trip the clock runs so much more slowly
  sky_change: { value: 85, min: 5, max: 400, step: 5 }, // in so many seconds the light turns from one part of the day to the next
  sky_quick: { value: 7, min: 0, max: 60, step: 1 }, // the same when some hours go by at once, or a festival begins
  rain_turn: { value: 0.25, min: 0.05, max: 1, step: 0.05 }, // in this part of the change the rain stops or begins; then people talk about it
  energy_minutes: { value: 16, min: 3, max: 120, step: 1 }, // after so many minutes of walking a rested player is exhausted
  energy_rest: { value: 0.5, min: 0, max: 1, step: 0.1 }, // who stands still gets tired so much more slowly
  energy_bike: { value: 1.5, min: 0.5, max: 4, step: 0.1 }, // a cyclist gets tired and hungry so many times faster than a walker
  energy_bike_fast: { value: 2, min: 0.5, max: 5, step: 0.1 }, // the same when riding fast
  energy_sprint: { value: 1.4, min: 1, max: 4, step: 0.1 }, // a sprinter gets tired so many times faster
  energy_meal: { value: 50, min: 5, max: 100, step: 5 }, // what a meal gives back, in per cent
  energy_snack: { value: 15, min: 0, max: 100, step: 5 }, // what a snack or a hot drink gives back, in per cent
  energy_low: { value: 20, min: 0, max: 60, step: 5 }, // below this one is too tired to sprint
  energy_slow: { value: 0.7, min: 0.3, max: 1, step: 0.05 }, // how fast an exhausted player still runs; 1 = no difference
  points_lane: { value: 30, min: 0, max: 200, step: 5 }, // for getting out of the dark lane and telling somebody
  song_line: { value: 4.4, min: 1, max: 12, step: 0.2 }, // how long one line of Saoirse's song stays, in seconds
  rose_days: { value: 5, min: 1, max: 30, step: 1 }, // so many days Rose stays; afterwards she stays a little longer
  pocket_money: { value: 25, min: 10, max: 60, step: 1 }, // euros for each day of the trip
  chimney_smoke: { value: 1.6, min: 0, max: 3, step: 0.1 }, // how much smoke rises above the houses
  lights_minutes: { value: 4, min: 0.5, max: 20, step: 0.5 }, // until all who are at home have switched on the light
  cat_walk: { value: 45, min: 10, max: 150, step: 5 }, // how far from the hostel Pangur the cat walks with you (metres in the game)
  let_through: { value: 0.6, min: 0.2, max: 3, step: 0.1 }, // seconds until people make way when somebody is stuck behind them
  points_quay: { value: 10, min: 0, max: 50, step: 5 }, // for each small meeting on the way along the river
  robin_wait: { value: 2.5, min: 0.5, max: 10, step: 0.5 }, // seconds to stand still before the robin comes, with crumbs of a scone
  points_book: { value: 5, min: 0, max: 30, step: 5 }, // for a book from the shelf, a joke of the baker, water for the flowers
  points_evening: { value: 25, min: 0, max: 100, step: 5 }, // for telling Sophie about the day
  tram_speed: { value: 8.5, min: 0, max: 16, step: 0.5 }, // Luas: metres per second, 0 = the trams stand still
  tram_camera: { value: 14, min: 6, max: 24, step: 0.5 }, // Luas: how far the camera stays away during a ride, in metres
  stop_people: { value: 5, min: 0, max: 8, step: 1 }, // people waiting at every Luas stop
  shop_visits: { value: 16, min: 0, max: 60, step: 1 }, // how often a minute somebody near the player goes into a shop or comes out
  tram_wait: { value: 6, min: 1, max: 30, step: 1 }, // Luas: seconds at a stop
  traffic_speed: { value: 1, min: 0, max: 2, step: 0.1 }, // how fast taxis, the bus and bicycles go, 0 = they stand still
  sound_volume: { value: 0.8, min: 0, max: 1, step: 0.05 }, // loudness of everything; the player can also switch it off
  voice_volume: { value: 0.95, min: 0, max: 1.5, step: 0.05 }, // loudness of the recorded voices
  voice_slow: { value: 0.74, min: 0.5, max: 1, step: 0.02 }, // speed of the recorded voices after a tap on Slowly
  voice_wait: { value: 2.5, min: 1, max: 15, step: 0.5 }, // seconds until the game says that a voice is still loading
  voice_near: { value: 45, min: 10, max: 150, step: 5 }, // metres to a letter or shamrock at which its recording is fetched
  music_volume: { value: 0.7, min: 0, max: 1, step: 0.05 }, // loudness of the buskers, the bells in Smithfield and the title tune
  theme_volume: { value: 0.42, min: 0, max: 1, step: 0.02 }, // loudness of the theme (Molly Malone) and the airs in the city and on day trips
  set_volume: { value: 1.6, min: 0, max: 3, step: 0.1 }, // loudness of the bands and buskers compared with the calculated tunes
  theme_pause: { value: 35, min: 0, max: 300, step: 5 }, // seconds of silence between two pieces
  theme_duck: { value: 0.3, min: 0, max: 1, step: 0.05 }, // how much of the theme is left while somebody speaks
  theme_wait: { value: 20, min: 1, max: 120, step: 1 }, // seconds the piece waits, unheard, for example while the player is in a shop
  ambient: { value: 1, min: 0, max: 2, step: 0.05 }, // loudness of birds, water, wind, harbour and the clock in the hostel
  street_voice: { value: 0.7, min: 0, max: 1.5, step: 0.05 }, // loudness of people who say something in passing
  street_far: { value: 7, min: 2, max: 20, step: 0.5 }, // metres up to which they can be heard
  street_gap: { value: 6, min: 0, max: 60, step: 1 }, // seconds between two of them
  street_again: { value: 45, min: 5, max: 600, step: 5 }, // seconds until the same line may be heard again
  match_speed: { value: 1, min: 0, max: 2, step: 0.1 }, // how fast the hurling match in Croke Park is played, 0 = it stands still
  final_tasks_sights: { value: 6, min: 0, max: 12, step: 1 }, // sights found before quiz and postcard open
  points_sight: { value: 20, min: 0, max: 100, step: 5 }, // first visit to a sight
  points_check_first: { value: 10, min: 0, max: 50, step: 1 }, // quick check, right at the first try
  points_check_later: { value: 5, min: 0, max: 50, step: 1 }, // quick check, right later
  points_tourist_first: { value: 15, min: 0, max: 50, step: 1 }, // tourist helped at the first try
  points_tourist_later: { value: 5, min: 0, max: 50, step: 1 }, // tourist helped later
  points_talk_first: { value: 5, min: 0, max: 50, step: 1 }, // mission: right answer at the first try
  points_talk_later: { value: 2, min: 0, max: 50, step: 1 }, // mission: right answer later
  words_round: { value: 6, min: 3, max: 15, step: 1 }, // word trainer: words in one round
  points_word: { value: 2, min: 0, max: 20, step: 1 }, // word trainer: a word reaches a new step for the first time
  points_open: { value: 5, min: 0, max: 50, step: 5 }, // Challenge: an answer to the open question of a sight, once
  open_words: { value: 10, min: 3, max: 60, step: 1 }, // Challenge: words such an answer needs
  route_sentences_easy: { value: 3, min: 1, max: 8, step: 1 }, // Easy: sentences in the text after a route
  route_sentences: { value: 5, min: 1, max: 8, step: 1 }, // Challenge: sentences in the text after a route
  postcard_words_easy: { value: 40, min: 10, max: 200, step: 5 }, // Easy: least words of the postcard
  postcard_words: { value: 60, min: 10, max: 200, step: 5 }, // Challenge: least words of the postcard
  pad_dead: { value: 0.22, min: 0.05, max: 0.4, step: 0.01 }, // controller: how far a stick must be pushed before it counts
  pad_wait: { value: 2, min: 0.2, max: 10, step: 0.2 }, // controller: seconds without a signal until the finger buttons come back
  pad_look: { value: 2.6, min: 0.5, max: 6, step: 0.1 }, // controller: turning the view with the right stick, radians a second
  pad_tilt: { value: 1.3, min: 0.3, max: 4, step: 0.1 }, // controller: looking up and down
  pad_scroll: { value: 900, min: 200, max: 2500, step: 50 }, // controller: scrolling a card, pixels a second
  pad_map: { value: 620, min: 150, max: 1500, step: 10 }, // controller: moving the city map, pixels a second
  map_zoom_max: { value: 12, min: 2, max: 20, step: 1 }, // how close the map can go
  map_zoom_start: { value: 1, min: 1, max: 12, step: 0.5 }, // 1 = the map opens as wide as it fits, more = close to you
  ink_line: { value: 1, min: 0, max: 3, step: 0.1 }, // the dark line round people who are near, 0 = none
  eye_size: { value: 0.32, min: 0, max: 0.6, step: 0.02 }, // how much bigger the eyes are than in the model
  loose_walk: { value: 1, min: 0, max: 2, step: 0.1 }, // how much hips, shoulders and arms swing while walking, 0 = just the clip
  loose_stand: { value: 1, min: 0, max: 2, step: 0.1 }, // how much people shift their weight and breathe while standing, 0 = just the clip
  swing: { value: 1, min: 0, max: 2, step: 0.1 }, // how much hair, parka and backpack swing after the body, 0 = stiff
  usual_free: { value: 3, min: 2, max: 10, step: 1 }, // every how many times “the usual” is on the house
  box_volume: { value: 0.4, min: 0, max: 1, step: 0.05 }, // the music box over the fireplace
  points_find: { value: 3, min: 0, max: 50, step: 1 }, // something found inside a house, once
  room_light: { value: 1, min: 0.3, max: 2, step: 0.05 }, // how bright the lamps inside the houses are
  trips_need: { value: 8, min: 0, max: 17, step: 1 }, // so many sights have to be visited before the first day trip opens, 0 = all trips are open
  trips_step: { value: 4, min: 0, max: 8, step: 1 }, // so many more for the second trip, and again for the third
  tip_gap: { value: 25, min: 5, max: 120, step: 5 }, // at least so long between two tips for beginners, seconds
  lift_from: { value: 500, min: 100, max: 3000, step: 50 }, // so many metres from the hostel Sophie offers a taxi before a day trip
  points_trace: { value: 15, min: 0, max: 100, step: 5 }, // for each trace of Rose and Jack in the city
  points_piece: { value: 20, min: 0, max: 100, step: 5 }, // for each piece of the story of the old photo
  points_bye: { value: 50, min: 0, max: 200, step: 5 }, // for the last evening with Sophie
  ride_speed: { value: 17, min: 4, max: 30, step: 1 }, // how fast the train home drives, metres per second
  ride_leg: { value: 210, min: 60, max: 600, step: 10 }, // from one station to the next, metres
  bus_speed: { value: 16, min: 4, max: 30, step: 1 }, // how fast the bus to Glendalough drives, metres per second
  break_wait: { value: 40, min: 10, max: 120, step: 5 }, // how long the bus to the west waits at the rest stop, seconds
  sunset_wait: { value: 48, min: 10, max: 180, step: 2 }, // from sitting down on the last bench until the sun has gone, seconds
  scones_sights: { value: 3, min: 0, max: 17, step: 1 }, // sights one has to visit before Sophie bakes scones in the lounge
  puddle_goal: { value: 10, min: 3, max: 50, step: 1 }, // puddles to jump into with the borrowed wellies
  puddle_apart: { value: 2.5, min: 0.5, max: 8, step: 0.5 }, // how far away the next puddle has to be, metres
  puddle_splash: { value: 1.2, min: 0.4, max: 2.5, step: 0.1 }, // how high and wide the water jumps out of a puddle
  porter_pace: { value: 1.3, min: 0.5, max: 3, step: 0.1 }, // how fast Con walks from lamp to lamp in the lounge, metres per second
  fairy_glow: { value: 0.32, min: 0, max: 1, step: 0.02 }, // how much light the fairy lights give when all the lamps in the lounge are off
  porter_wait: { value: 45, min: 5, max: 300, step: 5 }, // after so long in the lounge in the evening he starts his round by himself, seconds
  snap_pace: { value: 1.5, min: 0.6, max: 4, step: 0.1 }, // Snap: seconds between two cards (longer when the texts are easy)
  snap_wait: { value: 1.7, min: 0.5, max: 5, step: 0.1 }, // Snap: so long Freya needs to see a pair, seconds (longer when the texts are easy)
  meteor_wait: { value: 20, min: 3, max: 120, step: 1 }, // so long one sits on a bench at night until a shooting star comes, seconds
  meteor_time: { value: 1.1, min: 0.3, max: 4, step: 0.1 }, // how long it takes to cross the sky, seconds
  puddle_reach: { value: 2.4, min: 0, max: 6, step: 0.2 }, // how close somebody has to stand to get wet, metres
  cow_walk: { value: 7, min: 2, max: 20, step: 1 }, // how long the cow on the cliff path needs to make room, seconds
  wind: { value: 1, min: 0, max: 2, step: 0.05 }, // the wind on the Cliffs of Moher: hair, jackets, grass, its sound
  bus_leg: { value: 360, min: 80, max: 900, step: 10 }, // from one stop of the bus to the next, metres
  sheep_wait: { value: 45, min: 5, max: 120, step: 5 }, // after so many seconds the sheep on the road go away alone
  bird_wait: { value: 5, min: 2, max: 15, step: 1 }, // so long one has to stand still until the blackbird comes, seconds
  bird_seat: { value: 1.79, min: 1.4, max: 2.1, step: 0.01 }, // where the blackbird sits down: top of the head, metres
  star_wait: { value: 26, min: 5, max: 120, step: 1 }, // so long one sits by the lake until all the stars are out, seconds
  dog_pace: { value: 4.2, min: 1, max: 8, step: 0.1 }, // how fast Bramble runs with the sock, metres per second
  dog_laps: { value: 3, min: 1, max: 8, step: 1 }, // how often one has to reach her until she gives up
  knit_time: { value: 30, min: 5, max: 120, step: 5 }, // so long it takes to knit the gloves, seconds
  skim_most: { value: 11, min: 3, max: 20, step: 1 }, // how often a perfect stone jumps over the lake
  skim_pace: { value: 3.4, min: 1, max: 8, step: 0.1 }, // how fast the stone runs along the bar
  ride_stop: { value: 5, min: 2, max: 20, step: 1 }, // how long the train waits at a station, seconds
  seal_reach: { value: 26, min: 8, max: 60, step: 1 }, // how near a seal has to be for a photo of it, metres
  sea_volume: { value: 0.55, min: 0, max: 1.5, step: 0.05 }, // the waves on a day trip to the sea
  sea_drizzle: { value: 0.3, min: 0, max: 1, step: 0.05 }, // how much of Dublin's rain falls on a day trip to the sea
  room_camera: { value: 3.6, min: 1.5, max: 6, step: 0.1 }, // how far behind you the camera stays inside a house
  points_pub: { value: 5, min: 0, max: 50, step: 5 }, // a pub spotted and its question answered, once
  points_way: { value: 10, min: 0, max: 50, step: 5 }, // a stamp in the pilgrim passport
  points_gaol: { value: 30, min: 0, max: 100, step: 5 }, // all five cards in Kilmainham Gaol have their names back
  gaol_lamp: { value: 0.5, min: 0, max: 1.5, step: 0.05 }, // the small light one carries in the dark wing
  way_laps: { value: 3, min: 1, max: 5, step: 1 }, // how often one walks round the old fountain
  boat_speed: { value: 9, min: 2, max: 20, step: 0.5 }, // the boat on the Liffey: metres per second during a ride
  boat_camera: { value: 11, min: 5, max: 20, step: 0.5 }, // how far the camera stays away on the boat, in metres
  points_truce: { value: 10, min: 0, max: 50, step: 5 }, // a message of the duck truce told correctly; three times as many at the end
  duck_feast: { value: 45, min: 10, max: 120, step: 5 }, // how long all the ducks come to the player after the truce, in seconds
  points_pony: { value: 10, min: 0, max: 50, step: 5 }, // a good conclusion about the runaway pony; three times as many at the end
  points_paper: { value: 10, min: 0, max: 50, step: 5 }, // a good question or a sentence for the front page; three times as many at the end
  points_boat: { value: 10, min: 0, max: 50, step: 5 }, // a question of the passengers answered; three times as many for all ten
  points_small: { value: 5, min: 0, max: 50, step: 5 }, // a little place read and its question answered, once
  points_chat: { value: 20, min: 0, max: 100, step: 5 }, // an everyday conversation, once
  points_mission: { value: 50, min: 0, max: 200, step: 5 }, // mission finished
  points_route: { value: 30, min: 0, max: 100, step: 5 }, // a finished route for one lesson
  points_tram: { value: 5, min: 0, max: 50, step: 1 }, // first ride on the Luas
  points_swim: { value: 10, min: 0, max: 50, step: 1 }, // first jump into the sea at the Forty Foot
  points_quiz: { value: 10, min: 0, max: 50, step: 1 }, // each right quiz answer above the best score so far
  points_clover: { value: 5, min: 0, max: 50, step: 1 }, // a golden shamrock
  points_daily: { value: 10, min: 0, max: 50, step: 5 }, // one task of the day
  points_day: { value: 15, min: 0, max: 100, step: 5 }, // all three tasks of the day
  rank_sprint: { value: 1.12, min: 1, max: 1.5, step: 0.02 }, // from City walker on: this much faster when sprinting
  rank_jump: { value: 1.22, min: 1, max: 1.6, step: 0.02 }, // from Local on: this much more push for a jump
  points_game: { value: 2, min: 0, max: 10, step: 1 }, // for each point above your best score in a small game
  points_clue: { value: 5, min: 0, max: 30, step: 1 }, // for each witness of the detective story
  points_case: { value: 40, min: 0, max: 100, step: 5 }, // for the thief; 10 less for each wrong accusation, 2 for each wrong answer
  points_friend: { value: 15, min: 0, max: 50, step: 5 }, // for each part of a friend's story
  points_hunt: { value: 5, min: 0, max: 30, step: 1 }, // team scavenger hunt: for each place found; three times as much for winning
  hunt_minutes: { value: 10, min: 1, max: 30, step: 1 }, // how long a scavenger hunt lasts
  hunt_wait: { value: 10, min: 0, max: 60, step: 1 }, // seconds to wait after a wrong answer in the hunt
  points_fest: { value: 5, min: 0, max: 30, step: 1 }, // for a letter found at a festival; four times as much for the last one
  points_letter: { value: 12, min: 0, max: 50, step: 1 }, // for a letter delivered; 3 less for each wrong place
  points_kind: { value: 10, min: 0, max: 50, step: 1 }, // for being friendly in a conversation
  points_photo: { value: 10, min: 0, max: 50, step: 1 }, // a riddle of the photo safari solved
  points_postcard: { value: 30, min: 0, max: 100, step: 5 }, // postcard finished
  late_drive: { value: 13, min: 5, max: 25, step: 0.5 }, // after closing time: how fast a car goes; RUN = a quarter more
  late_steer: { value: 2.1, min: 0.5, max: 5, step: 0.1 }, // how quickly it turns
  late_guards: { value: 5, min: 2, max: 9, step: 0.1 }, // how fast the Gardaí run; a little more with each shamrock
  late_patrol: { value: 10, min: 3, max: 20, step: 0.5 }, // how fast their car drives
  late_hide: { value: 30, min: 10, max: 80, step: 1 }, // this far away one is out of sight
  late_split: { value: 0.026, min: 0.005, max: 0.1, step: 0.002 }, // how exact the line has to be; part of the glass
  late_gulp: { value: 0.3, min: 0.05, max: 1, step: 0.01 }, // how fast the glass empties
  late_rounds: { value: 8, min: 3, max: 20, step: 1 }, // calls in a pie fight
  late_quick: { value: 2, min: 0.8, max: 5, step: 0.1 }, // seconds for the first answer; later ones get shorter
  late_sober: { value: 75, min: 10, max: 300, step: 5 }, // seconds until one glass has worn off
  late_blur: { value: 1, min: 0, max: 2, step: 0.1 }, // how much the picture swims
};
