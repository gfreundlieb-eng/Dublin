// Map of central Dublin, compressed to 60% of the real distances.
// Coordinates: x = east, z = south (metres in the game). Origin = O'Connell Bridge (53.3473 N, 6.2591 W).
export const SCALE = 0.6;
export function geo(lat, lon) { return [(lon + 6.2591) * 66460 * SCALE, -(lat - 53.3473) * 111230 * SCALE]; }

// verified coordinates (Wikipedia / official sources)
export const P = {
  oconnellBridge: [0, 0],
  spire: geo(53.34972, -6.26028),
  gpo: geo(53.349334, -6.261075),
  hapenny: geo(53.3461, -6.2630),
  templeBarPub: geo(53.3454, -6.2641),
  oldLibrary: geo(53.34394, -6.25752),
  castle: geo(53.3429, -6.2675),
  patricks: geo(53.33944, -6.27139),
  generator: geo(53.348275, -6.277925), // Generator Dublin, Smithfield Square
  storehouse: geo(53.341874, -6.286709), // Guinness Storehouse
};

// west of Grattan Bridge the course follows the bridges' coordinates: Father Mathew (53.3455 N, 6.2757 W), Mellows (53.3464 N, 6.2805 W), Rory O'More (53.3467 N, 6.284 W)
export const RIVER = { width: 28, depth: 3.2, pts: [[-1210, 10], [-1100, 22], [-993, 34], [-853, 54], [-760, 86], [-662, 114], [-530, 120], [-450, 110], [-380, 97], [-330, 92], [-240, 86], P.hapenny, [-75, 41], [0, 0], [90, -30], [200, -40], [360, -44]] };

// streets: cw = carriageway width, pw = pavement width each side, surf = carriageway surface
export const STREETS = [
  { id: 'oconnell', name: "O'Connell Street", pts: [[0, -18], P.spire, [-62, -232]], cw: 24, pw: 6, median: 5, surf: 'asphalt', style: 'kenney', trees: true },
  { id: 'henry', name: 'Henry Street', pts: [[-36, -186], [-210, -192]], cw: 11, pw: 0, surf: 'paving', style: 'kenney' },
  { id: 'earl', name: 'North Earl Street', pts: [[-50, -178], [130, -190]], cw: 10, pw: 0, surf: 'paving', style: 'kenney' },
  { id: 'abbey', name: 'Abbey Street', pts: [[-230, -78], [-26, -73], [150, -86]], cw: 10, pw: 3, surf: 'asphalt', style: 'mixed' },
  { id: 'liffeySt', name: 'Liffey Street', pts: [[-150, 50], [-162, -192]], cw: 7, pw: 2, surf: 'asphalt', style: 'georgian' },
  { id: 'capel', name: 'Capel Street', pts: [[-336, 72], [-344, -80]], cw: 9, pw: 3, surf: 'asphalt', style: 'georgian' },
  { id: 'westmoreland', name: 'Westmoreland Street', pts: [[2, 20], [-6, 168]], cw: 16, pw: 5, surf: 'asphalt', style: 'stone' },
  { id: 'dolier', name: "D'Olier Street", pts: [[22, 22], [48, 158]], cw: 11, pw: 4, surf: 'asphalt', style: 'georgian' },
  { id: 'college', name: 'College Street', pts: [[-6, 166], [190, 160]], cw: 12, pw: 4, surf: 'asphalt', style: 'stone', southNone: true },
  { id: 'grafton', name: 'Grafton Street', pts: [[-22, 222], [-36, 340]], cw: 12, pw: 0, surf: 'paving', style: 'georgian' },
  { id: 'dame', name: 'Dame Street', pts: [[-60, 196], [-200, 220], [-322, 250]], cw: 16, pw: 5, surf: 'asphalt', style: 'stone' },
  { id: 'fleet', name: 'Fleet Street', pts: [[-6, 120], [-104, 116]], cw: 7, pw: 0, surf: 'cobble', style: 'render' },
  { id: 'templebar', name: 'Temple Bar', pts: [[-104, 116], [-200, 120], [-332, 126]], cw: 7, pw: 0, surf: 'cobble', style: 'render', bunting: true },
  { id: 'templeLane', name: 'Temple Lane South', pts: [[-189.5, 120], [-189.5, 150]], cw: 4, pw: 0, surf: 'cobble', style: 'render' },
  { id: 'merchants', name: "Merchant's Arch", pts: [[-149, 99], [-151, 118]], cw: 4.5, pw: 0, surf: 'cobble', style: 'none' },
  { id: 'parliament', name: 'Parliament Street', pts: [[-332, 108], [-325, 252]], cw: 11, pw: 3, surf: 'asphalt', style: 'georgian' },
  { id: 'castleSt', name: 'Castle Street', pts: [[-322, 254], [-412, 262]], cw: 8, pw: 2.5, surf: 'asphalt', style: 'georgian' },
  { id: 'werburgh', name: 'Werburgh Street', pts: [[-398, 262], [-418, 430]], cw: 8, pw: 2.5, surf: 'asphalt', style: 'georgian' },
  { id: 'bride', name: 'Bride Road', pts: [[-418, 430], [-440, 444]], cw: 8, pw: 2.5, surf: 'asphalt', style: 'georgian' },
  { id: 'patrickSt', name: 'Patrick Street', pts: [[-412, 262], [-548, 300], [-556, 600]], cw: 12, pw: 3, surf: 'asphalt', style: 'georgian' },
  // west: Smithfield (Generator Hostel) and the Guinness brewery at St James's Gate
  { id: 'smithfieldSq', name: 'Smithfield Square', pts: [[-770, -172], [-770, 22]], cw: 26, pw: 0, surf: 'cobble', style: 'render' }, // 335 m x 43 m in reality
  { id: 'smithLink', name: 'Smithfield', pts: [[-770, 22], [-770, 62]], cw: 12, pw: 0, surf: 'cobble', style: 'render' },
  { id: 'churchSt', name: 'Church Street', pts: [[-656, 95], [-650, -175]], cw: 9, pw: 2.5, surf: 'asphalt', style: 'georgian' },
  { id: 'queenSt', name: 'Queen Street', pts: [[-852, 33], [-846, -175]], cw: 9, pw: 2.5, surf: 'asphalt', style: 'georgian' },
  { id: 'bridgeSt', name: 'Bridge Street', pts: [[-662, 135], [-658, 278]], cw: 9, pw: 2.5, surf: 'asphalt', style: 'render' },
  { id: 'bridgefoot', name: 'Bridgefoot Street', pts: [[-855, 75], [-876, 278]], cw: 9, pw: 2.5, surf: 'asphalt', style: 'georgian' },
  { id: 'highSt', name: 'High Street', pts: [[-548, 300], [-660, 284]], cw: 12, pw: 3, surf: 'asphalt', style: 'georgian' },
  { id: 'thomasSt', name: 'Thomas Street', pts: [[-660, 284], [-866, 283], [-993, 285]], cw: 13, pw: 4, surf: 'asphalt', style: 'mixed' },
  { id: 'jamesSt', name: "James's Street", pts: [[-993, 285], [-1185, 290]], cw: 13, pw: 3.5, surf: 'asphalt', style: 'georgian' },
  { id: 'craneSt', name: 'Crane Street', pts: [[-1072, 288], [-1072, 344]], cw: 8, pw: 2.5, surf: 'asphalt', style: 'georgian' },
  { id: 'marketSt', name: 'Market Street', pts: [[-1040, 344], [-1150, 344]], cw: 9, pw: 3, surf: 'asphalt', style: 'georgian' },
];

// a street that is built after all others, so that the houses of the older ones stay as they were
export const MERRION = { id: 'merrion', name: 'Merrion Square', pts: [[190, 160], [196, 262], [196, 430]], cw: 9, pw: 4, surf: 'asphalt', style: 'doors' };

// Croke Park, much nearer to O'Connell Street than in reality. px, pz = half the pitch; gate, post = half widths
export const CROKE = { c: [150, -432], px: 26, pz: 42, walk: 6, chamfer: 7, gate: 6, post: 3.25, bar: 2.5 };
export const JONES = { id: 'jones', name: "Jones's Road", pts: [[-62, -232], [-64, -268], [20, -318], [150, -330]], cw: 9, pw: 4, surf: 'asphalt', style: 'georgian' };

// Dublin Bay begins at x; land = the headland of Sandycove (in reality 12 km south-east of the city; the DART goes there)
export const BAY = { x: 360, sea: -2.4, land: [[360, 258], [400, 258], [424, 268], [440, 284], [466, 290], [474, 300], [474, 336], [466, 346], [440, 354], [424, 370], [400, 388], [360, 388]],
  edge: { x: 474, z0: 303, z1: 328 }, steps: { x: 479.4, z: 333 }, tower: [412, 324], stall: [452.5, 340.5], tree: [452, 304] };
export const SANDYCOVE = { id: 'sandycove', name: 'Sandycove', pts: [[380, 259], [380, 387]], cw: 7, pw: 2.5, surf: 'asphalt', style: 'render', riverSide: true };
export const DART = [{ id: 'tara', name: 'Tara Street', pos: [150, -6], yaw: 0.2 }, { id: 'sandycove', name: 'Sandycove', pos: [389, 306], yaw: Math.PI / 2 }];

// St Stephen's Green, right at the end of Grafton Street and smaller than in reality; built after all older houses. lake = centre and half axes
export const GREEN = { park: [-50.5, 359.5, 130.5, 520.5], arch: [-41, 369, -Math.PI * 0.75], lake: [48, 394, 52, 12.5], bridge: { x: 45, z0: 376, z1: 412, w: 5 }, centre: [40, 452, 17], bandstand: [98, 484], molly: { pos: [-38.5, 215], yaw: -2.75 } };
export const GREENST = { id: 'green', name: "St Stephen's Green", pts: [[-36, 352], [138, 352], [138, 528], [-58, 528], [-58, 352], [-36, 352]], cw: 9, pw: 3, surf: 'asphalt', style: 'doors', southNone: true };

// Dawson Street, for the Luas; built last, the houses in its way are left out
export const DAWSON = { id: 'dawson', name: 'Dawson Street', pts: [[-10, 213], [-8.5, 218], [-3.7, 229], [-4, 262], [3, 300], [8, 345]], cw: 7.2, pw: 2.3, surf: 'asphalt', style: 'none' };

// Later places. PLOTS = ground that is cleared of houses again once they all stand, so that the rest of the city keeps its houses;
// LANES = streets laid after that, like Dawson Street (side: distance from which the fronts begin on the left and the right, null = none).
// Winetavern Street joins the quay and High Street; Christ Church stands on its east side, Dublinia on its west side.
export const WINETAVERN = { id: 'winetavern', name: 'Winetavern Street', pts: [[-539.5, 150], [-545.5, 290.5]], cw: 7, pw: 2.4, surf: 'asphalt', style: 'georgian', side: [1, 1], until: [88, 96] };
// at = a corner on the pavement line, yaw = where the front looks; u runs along the street, v towards it
export const CHRIST = { at: [-550.4, 291.3], yaw: 0.2721, box: [11.6, 88, -45, 0] };
export const DUBLINIA = { at: [-552.4, 290.3], yaw: -0.1419, box: [-35, -0.4, -34, 0] };
export const WINDMILL = { at: [-934, 272.6], yaw: 0, box: [-11, 11, -24, 0] };
// the park of Merrion Square: its gate looks east to the coloured doors; Oscar Wilde lies on his stone near the gate
export const PARK = { at: [186.6, 289], yaw: Math.PI / 2, box: [-37, 37, -64.6, 0], wilde: [12.5, -13.5] };
export const CUSTOM = { at: [203.75, -69.9], yaw: 0, box: [-40.2, 40.2, -43, 0] };
export const MOORE = { id: 'moore', name: 'Moore Street', pts: [[-130, -193], [-128, -272]], cw: 9, pw: 1.6, surf: 'cobble', style: 'georgian', side: [2.6, 2.6] };
// The emptier streets (js/places.js). West quays: the old barracks with its lawn, the house and the bridge of James Joyce, Heuston Station, the brewery gate
export const BARRACKS = { at: [-1000, 4.7], yaw: -0.1216, box: [-47, 47, -66, 0] };
export const JOYCE = { at: [-925, 71.7], yaw: Math.PI - 0.1244, box: [-12, 12, -13, 0] };
export const HEUSTON = { at: [-1158, 44.2], yaw: Math.PI - 0.1135, box: [-24, 24, -27, 0] };
export const BREWERY = { at: [-1062, 56], yaw: Math.PI - 0.1116, box: [-13, 13, -16, 0], barge: [-1064, 34.6] };
export const GARDEN = { at: [-72, -255], yaw: Math.PI / 2, box: [-17, 17, -37, 0] };
export const AUDOEN = { at: [-626, 279.8], yaw: -0.1419, box: [-12.5, 12.5, -30, 0] };
export const MICHAN = { at: [-660.6, -20], yaw: Math.PI / 2 - 0.0222, box: [-9.5, 9.5, -30, 0] };
export const ABBEY = { at: [66, -71.4], yaw: Math.PI + 0.0624, box: [-10.5, 10.5, -10, 0] };
export const ARCADE = { at: [-259, 247.7], yaw: Math.PI + 0.2411, box: [-12.5, 12.5, -19, 0] };
export const MOLI = { at: [40, 535.8], yaw: Math.PI, box: [-10, 10, -13, 0] };
export const HAGS = { at: [-157.2, 53], yaw: 0.25 }, LYNOTT = { at: [-34.4, 299], yaw: 1.5 }, LARKIN = 93.5, PARNELL = 197; // the last two: metres along O'Connell Street, in its middle
// Thomas Street and James's Street, the way to the Storehouse (js/liberties.js); LAPS = the old fountain in the middle of the street
export const JOHNS = { at: [-770, 272.9], yaw: 0, box: [-13, 13, -34, 0] };
export const LIBERTY = { at: [-815, 293.85], yaw: Math.PI, box: [-14, 14, -20, 0] };
export const CATHERINE = { at: [-905, 294.2], yaw: Math.PI, box: [-17, 17, -28, 0] };
export const BREWHOUSE = { at: [-1000.5, 295.6], yaw: Math.PI, box: [-12.5, 12.5, -18, 0] };
export const STJAMES = { at: [-1035, 296.2], yaw: Math.PI + 0.026, box: [-14, 14, -31, 0] };
export const SPIRE_CHURCH = { at: [-1052, 276.4], yaw: 0.026, box: [-13, 13, -28, 0] };
export const LAPS = [-1125, 288.4];
export const KILMAINHAM = { at: [-1168, 289.55], yaw: Math.PI / 2, box: [-21, 21, -31, 0] }; // js/gaolhouse.js
// The quays (js/riverside.js), from west to east; the first three on the south side
export const ADAM = { at: [-596, 147.7], yaw: Math.PI + 0.035, box: [-9, 9, -24, 0] };
export const WOODQUAY = { at: [-480, 144.0], yaw: Math.PI - 0.1537, box: [-20, 20, -30, 0] };
export const SUNLIGHT = { at: [-347.8, 122.0], yaw: Math.PI - 0.082, box: [-6, 6, -12, 0] };
export const BELL = { at: [255.75, -13.35], yaw: Math.PI, box: [-5.7, 5.7, -8.5, 0] };
export const WINDING = { at: [-172.6, 54.5], yaw: 0.166, box: [-4.2, 4.2, -11, 0] };
export const LIBERTYHALL = { at: [99.8, -60.8], yaw: 0.155, box: [-11, 11, -18, 0] };
export const CONVENTION = { at: [330.4, -72], yaw: 0.008, box: [-17.2, 17.2, -24, 0] };
export const QUAY_HOUSES = [-1195, [148, 108]]; // where the quays have houses of their own: from here in the west to there in the east (north, south)
// Round St Stephen's Green and along Patrick Street (js/greenside.js); the Wolfe Tone memorial and the fountain stand in two corners of the park
export const SURGEONS = { at: [-65.3, 436], yaw: Math.PI / 2, box: [-17, 17, -17, 0] };
export const SHELBOURNE = { at: [94, 344.5], yaw: 0, box: [-20, 20, -13.5, 0] };
export const HUGUENOT = { at: [174.6, 435.6], yaw: 0, box: [-11.6, 11.6, -6.2, 0] };
export const TONE = { at: [123.6, 366.4], yaw: Math.PI * 0.75 };
export const FATES = { at: [112.6, 503] , yaw: Math.PI * 0.75 };
export const LODGE = { at: [-45.6, 515.6], yaw: Math.PI * 0.75 };
export const DUCK_KEEPER = [40.6, 373.6, Math.PI - 0.5]; // js/ducktruce.js: at the lake, next to the bridge
export const PLAYCENTRE = { at: [-480, 443.8], yaw: 0.0997, box: [-25, 25, -14, 0] };
export const TRUST = { at: [-542.6, 372], yaw: -Math.PI / 2 - 0.0267, box: [-21, 21, -12.5, 0] };
export const PARKSIDE = { at: [-539.8, 465.5], yaw: -Math.PI / 2 - 0.0267, box: [-33, 33, -21, 0] };
export const MARSH = { at: [-478, 565.8], yaw: Math.PI, box: [-13, 13, -16, 0] };
export const WERBURGH = { at: [-401.9, 351], yaw: -Math.PI / 2 - 0.1185, box: [-9.5, 9.5, -22, 0] };
// Merrion Square, College Street and Abbey Street (js/eastside.js). COLLEGE = the street as one walks it: the houses were once laid out along another
// line, right under the north side of Trinity College, and STREETS still has that line so that the rest of the city keeps its houses
export const COLLEGE = { id: 'college', name: 'College Street', pts: [[11.2, 154.4], [186, 154.4]], cw: 7.6, pw: 3.8, surf: 'asphalt', style: 'georgian', side: [0, null] };
export const DEADZOO = { at: [187.2, 352], yaw: Math.PI / 2, box: [-21, 21, -13.4, 0] };
export const GALLERY = { at: [184, 226], yaw: Math.PI / 2 + 0.0587, box: [-17, 17, -13, 0] };
export const LINCOLN = { at: [182.4, 187], yaw: Math.PI / 2 + 0.0587, box: [-19.6, 19.6, -12, 0] };
export const DOORS = { at: [204, 384], yaw: -Math.PI / 2 };
export const STATION = { at: [72, 146.6], yaw: 0, box: [-12.5, 12.5, -13, 0] };
export const LONGSTONE = { at: [27, 160.7], yaw: Math.PI };
export const INDEPENDENT = { at: [-112, -83.1], yaw: -0.0245, box: [-13, 13, -11, 0] };
export const WYNNS = { at: [32, -69.1], yaw: Math.PI + 0.0737, box: [-10, 10, -13, 0] };
export const BUSARAS = { at: [137, -92.9], yaw: 0.0737, box: [-14, 14, -13, 0] };
export const CHARIOT = { at: [89, -89.3], yaw: 0.0737, box: [-12, 12, -13, 0] };
export const CHAPTER = { at: [-214, -85.6], yaw: -0.0245, box: [-9, 9, -12, 0] };
// The six streets of the runaway pony (js/trail.js): Queen Street, Bridgefoot Street, Winetavern Street, Church Street, Liffey Street and Jones's Road
export const BLUECOAT = { at: [-855.4, -96], yaw: Math.PI / 2 - 0.0288, box: [-16, 16, -13, 0] };
export const HORSEYARD = { at: [-843.4, -30], yaw: -Math.PI / 2 - 0.0288, box: [-11, 11, -14, 0] };
export const MELLOWS = { at: [-860.5, 76.5], yaw: 0 };
export const FOOTPARK = { at: [-871.5, 166], yaw: Math.PI / 2 - 0.1031, box: [-20, 20, -22, 0] };
export const DIRTYLANE = { at: [-864.4, 236], yaw: -Math.PI / 2 - 0.1031, box: [-8, 8, -9, 0] };
export const POWDER = { at: [-547.7, 203], yaw: Math.PI / 2 - 0.0427, box: [-9, 9, -11, 0] };
export const HUNGRY = { at: [-657.9, -140], yaw: Math.PI / 2 - 0.0222, box: [-15, 15, -20, 0] };
export const HENRIETTA = { at: [-644.2, -112], yaw: -Math.PI / 2 - 0.0222, box: [-9, 9, -13, 0] };
export const FALLEN = { at: [-659.4, -66], yaw: Math.PI / 2 - 0.0222, box: [-7, 7, -9, 0] };
export const STMARY = { at: [-162.9, -98], yaw: Math.PI / 2 + 0.0496, box: [-10, 10, -17, 0] };
export const VOLTA = { at: [-148.4, -32], yaw: -Math.PI / 2 + 0.0496, box: [-6, 6, -11, 0] };
export const CANAL = { at: [48, -329.2], yaw: 0.092, box: [-25, 25, -17, 0] };
export const HILL = { at: [-26.3, -300.3], yaw: 0.537, box: [-10, 10, -8, 0] };
// The last empty stretches (js/lastgaps.js); the Linesman stands at the river wall, the plate of Father Pat Noise on O'Connell Bridge
export const CAPEL = { at: [-349.8, -45.6], yaw: 1.6234, box: [-9, 9, -11, 0] };
export const READS = { at: [-336.1, 200.4], yaw: 1.6194, box: [-6, 6, -10, 0] };
export const EARL = { at: [4, -181.6], yaw: -Math.PI / 2 + 0.0666 };
export const TAILORS = { at: [-571.3, 305.8], yaw: 2.9997, box: [-12, 12, -17, 0] };
export const MARKETS = { at: [-563.4, 539.8], yaw: 1.5441, box: [-13, 13, -12, 0] };
export const CONCERT = { at: [145.6, 412], yaw: -Math.PI / 2, box: [-14.2, 14.2, -13, 0] };
export const GASWORKS = { at: [45.9, 96.2], yaw: -1.3819, box: [-8, 8, -9.2, 0] };
export const SWIFT = { at: [-408.9, 408.8], yaw: -1.6893, box: [-6, 6, -9, 0] };
export const SUPPER = { at: [-262.5, 58.9], yaw: 0.0642, box: [-8, 8, -7, 0] };
export const PAULS = { at: [-735.6, 64], yaw: -0.3288, box: [-9, 9, -20, 0] };
export const CROPPIES = { at: [-904, 16.4], yaw: -0.1377, box: [-17, 17, -18, 0] };
export const FORD = { at: [-724.3, 128.1], yaw: 2.828, box: [-8, 8, -8, 0] };
export const LINESMAN = { at: [68.4, -8.9], yaw: -2.8626 };
export const NOISE = { at: [-19.9, 2], yaw: Math.PI / 2 };
export const CLEAR = [LINESMAN.at, NOISE.at, [-171, 68], [-168, 72], TONE.at, FATES.at, [-482, 456], LODGE.at, [191.5, 352]]; // no trees here: one is to see the bookshop
export const POOLBEG = [[590, 62], [607, 108]];
const plot = ({ at: [x, z], yaw, box: [a, e, p, q] }) => [[a, q], [e, q], [e, p], [a, p]].map(([u, v]) => [x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw)]);
export const LANES = [WINETAVERN, MOORE, COLLEGE];
export const PLOTS = [...[CHRIST, DUBLINIA, WINDMILL, PARK, CUSTOM, BARRACKS, JOYCE, HEUSTON, BREWERY, GARDEN, AUDOEN, MICHAN, ABBEY, ARCADE, MOLI, JOHNS, LIBERTY, CATHERINE, BREWHOUSE, STJAMES, SPIRE_CHURCH, KILMAINHAM, ADAM, WOODQUAY, SUNLIGHT, BELL, WINDING, LIBERTYHALL, CONVENTION, SURGEONS, SHELBOURNE, HUGUENOT, PLAYCENTRE, TRUST, PARKSIDE, MARSH, WERBURGH, DEADZOO, GALLERY, LINCOLN, STATION, INDEPENDENT, WYNNS, BUSARAS, CHARIOT, CHAPTER, BLUECOAT, HORSEYARD, FOOTPARK, DIRTYLANE, POWDER, HUNGRY, HENRIETTA, FALLEN, STMARY, VOLTA, CANAL, HILL, CAPEL, READS, TAILORS, MARKETS, CONCERT, GASWORKS, SWIFT, SUPPER, PAULS, CROPPIES, FORD].map(plot), ...LANES.map(({ pts: [a, e], cw, pw }) => { const h = cw / 2 + pw + 0.1, l = Math.hypot(e[0] - a[0], e[1] - a[1]), n = [(e[1] - a[1]) / l * h, -(e[0] - a[0]) / l * h]; return [[a[0] + n[0], a[1] + n[1]], [e[0] + n[0], e[1] + n[1]], [e[0] - n[0], e[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]; })];

// Stephen's Green Shopping Centre (js/mall.js) stands west of the Green; the houses north of this z make room for it
export const MALL = 398;
// The Four Courts on the north quay (js/courts.js): middle and width
export const COURTS = { x: -578, w: 84 };
// Famine Memorial and the ship on Custom House Quay (in reality 40 m further east). edge = the quay wall
export const FAMINE = { at: [285, -63], ship: [309, -53.6], edge: -58.6 };

// plazas / walkable areas (polygons), surf + optional grass areas
export const PLAZAS = [
  { id: 'collegeGreen', pts: [[-80, 168], [-4, 160], [-4, 218], [-40, 226], [-80, 205]], surf: 'paving' },
  { id: 'templeBarSq', pts: [[-165, 121], [-135, 120], [-135, 140], [-165, 141]], surf: 'cobble' },
  { id: 'trinityFront', pts: [[8, 168], [96, 168], [96, 214], [8, 214]], surf: 'cobble' },
  { id: 'trinityLib', pts: [[96, 168], [160, 168], [160, 244], [96, 244]], surf: 'paving' },
  { id: 'trinityFellows', pts: [[8, 214], [96, 214], [96, 244], [8, 244]], surf: 'paving' },
  { id: 'trinityGate', pts: [[-6, 182], [9, 182], [9, 193], [-6, 193]], surf: 'cobble' },
  { id: 'upperYard', pts: [[-366, 274], [-302, 274], [-302, 316], [-366, 316]], surf: 'cobble' },
  { id: 'castleGate', pts: [[-330, 248], [-318, 248], [-318, 276], [-330, 276]], surf: 'cobble' },
  { id: 'castleLower', pts: [[-302, 300], [-276, 300], [-276, 360], [-330, 360], [-330, 316], [-302, 316]], surf: 'paving' },
  { id: 'patricksPark', pts: [[-520, 448], [-440, 440], [-436, 500], [-520, 500]], surf: 'grass' },
  { id: 'patricksClose', pts: [[-548, 500], [-436, 500], [-436, 508], [-548, 508]], surf: 'paving' },
  { id: 'patricksWest', pts: [[-552, 500], [-536, 500], [-536, 560], [-552, 560]], surf: 'paving' },
  { id: 'patricksSouth', pts: [[-548, 552], [-436, 552], [-436, 562], [-548, 562]], surf: 'paving' },
  { id: 'patricksEast', pts: [[-452, 500], [-436, 500], [-436, 562], [-452, 562]], surf: 'paving' },
  { id: 'crokeYard', pts: [[100, -361], [200, -361], [200, -322], [100, -322]], surf: 'paving' },
  { id: 'storehouseYard', pts: [[-1130, 351], [-1060, 351], [-1060, 358], [-1130, 358]], surf: 'paving' },
];
export const GARDENS = [ // grass ellipses inside plazas (not blocking)
  { c: [-300, 338], r: 17 },
  { c: [52, 236], r: 0 },
];

// bridges across the Liffey: centre, half-length (across river), half-width, kind
export const BRIDGES = [
  { id: 'oconnellBridge', c: [0, 0], len: 22, w: 21, kind: 'stone' },
  { id: 'hapenny', c: P.hapenny, len: 17.8, w: 1.9, kind: 'hapenny' },
  { id: 'grattan', c: [-332, 92], len: 22, w: 8, kind: 'stone' },
  { id: 'millennium', c: [-246, 86], len: 17.8, w: 2.2, kind: 'modern' },
  { id: 'fatherMathew', c: [-662, 114], len: 22, w: 6, kind: 'stone' },
  { id: 'mellows', c: [-853, 54], len: 22, w: 5, kind: 'stone' },
  { id: 'beckett', name: 'Samuel Beckett Bridge', c: [343, -43.9], len: 17.8, w: 4.2, kind: 'harp' },
  { id: 'joyce', name: 'James Joyce Bridge', c: [-926, 43.6], len: 17.8, w: 5, kind: 'joyce' },
];

// sights (info boards). pos = where the board stands; look = point to face
export const STATIONS = [
  { id: 'hapenny', pos: [-140, 103], look: P.hapenny, title: "Ha'penny Bridge" },
  { id: 'templebar', pos: [-188, 118], look: [-199, 128], title: 'Temple Bar' },
  { id: 'trinity', pos: [-22, 196], look: [0, 187], title: 'Trinity College' },
  { id: 'kells', pos: [30, 211], look: [40, 224], title: 'The Book of Kells' },
  { id: 'oconnell', pos: [-14, -32], look: [-3, -38], title: "O'Connell Street" },
  { id: 'gpo', pos: [-48, -128], look: [-80, -138], title: 'The GPO' },
  { id: 'spire', pos: [-40, -152], look: P.spire, title: 'The Spire' },
  { id: 'castle', pos: [-322, 296], look: [-335, 286], title: 'Dublin Castle' },
  { id: 'patricks', pos: [-482, 494], look: [-490, 520], title: "St Patrick's Cathedral" },
  { id: 'guinness', pos: [-1090, 354.5], look: [-1090, 374], title: 'Guinness Storehouse' },
  { id: 'croke', pos: [161, -385.4], look: [150, -432], title: 'Croke Park' },
  { id: 'fortyfoot', pos: [447, 309], look: [474, 318], title: 'The Forty Foot' },
  { id: 'molly', pos: [-45, 214], look: [-39, 214], title: 'Molly Malone' },
  { id: 'green', pos: [-29, 375], look: [-41, 369], title: "St Stephen's Green" },
  { id: 'famine', pos: [272.5, -67.5], look: [283, -63], title: 'Famine Memorial' },
  { id: 'fourcourts', pos: [-566, 88.6], look: [-580, 80], title: 'The Four Courts' },
  { id: 'centre', pos: [-63.6, 386], look: [-68, 386], title: "Stephen's Green Shopping Centre" },
  { id: 'christ', pos: [-503.9, 279.4], look: [-506, 257], title: 'Christ Church Cathedral' },
  { id: 'wilde', pos: [181.4, 282.4], look: [173, 276.5], title: 'Oscar Wilde in Merrion Square' },
  { id: 'custom', pos: [195.5, -66.2], look: [203.75, -78], title: 'The Custom House' },
  { id: 'beckett', pos: [334.5, -68.5], look: [343, -50], title: 'Samuel Beckett Bridge' },
  { id: 'barracks', pos: [-1004.6, 5.6], look: [-1000, -20], title: 'Collins Barracks' },
  { id: 'joyce', pos: [-917.5, 71], look: [-925, 74], title: 'The House of The Dead' },
  { id: 'garden', pos: [-69.7, -250.6], look: [-78, -255], title: 'The Garden of Remembrance' },
  { id: 'emmet', pos: [-899.5, 292.6], look: [-905, 299], title: "St Catherine's and Robert Emmet" },
  { id: 'camino', pos: [-1029, 294.6], look: [-1035, 301], title: "St James's Church and the Camino" },
  { id: 'kilmainham', pos: [-1178.4, 286], look: [-1183, 289.55], title: 'Kilmainham Gaol' },
];

// Pubs with a front of their own (js/pubs.js). on + take = they stand where the houses of that street at these points would be;
// otherwise x, z, yaw = the middle of the front and where it looks, w, d = size. Real places in evidence/door.md, iteration 29.
export const PUBS = [
  { id: 'palace', x: -21, z: 115.95, yaw: 0, w: 8.6, d: 5 },
  { id: 'gogarty', on: 'templebar', take: [[-109, 120], [-116, 120.2]] },
  { id: 'auld', on: 'templebar', take: [[-131, 121]], side: 1 },
  { id: 'quays', x: -163.7, z: 115.1, yaw: 0, w: 10, d: 3.4 },
  { id: 'brazen', on: 'bridgeSt', take: [[-667.8, 158], [-667.8, 164]] },
  { id: 'cobble', x: -765, z: -171, yaw: 0, w: 11, d: 6 },
  { id: 'oval', on: 'abbey', take: [[-72, -82.5]] },
  { id: 'stag', x: -156.1, z: 225.3, yaw: -2.972, w: 9.6, d: 5 },
  { id: 'odon', on: 'green', take: [[145.6, 356]] },
];

export const BOUNDS = { x0: -1200, x1: 560, z0: -520, z1: 640 };
export const OLD_EAST = 360, OLD_NORTH = -280; // where the city ended before Croke Park
// start: Smithfield Square, in front of the Generator Hostel (the class stays there)
export const HOSTEL = { pos: [-763, -65], door: [-757, -65] };
export const START = { pos: [-767, -30], yaw: 2.6 };
