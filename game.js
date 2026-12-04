/* =============================================================
   SHAMROCK: KOLEJKA
   Top-down gra w stylu GTA 1 osadzona w Shamrock Barber Shop.
   Wszystko rysowane proceduralnie na canvasie — zero assetów.
   ============================================================= */
(() => {
  'use strict';

  // ---------- 1. KONFIGURACJA ----------
  const W = 1520, H = 1180;
  const BUILD = { x: 260, y: 90, w: 1000, h: 800 };
  // kadr obejmuje budynek i szyb schodowy poniżej
  const VIEWBOX = { x: 200, y: 60, w: 1120, h: 1110 };
  const ROOMS = {
    T:   { x: 276, y: 106, w: 968, h: 268, name: 'ŚWIĄTYNIA', floor: 'temple' },
    AG:  { x: 276, y: 390, w: 968, h: 300, name: 'SALA AGAPY', floor: 'agapa' },
    SZ:  { x: 276, y: 706, w: 300, h: 168, name: 'SZATNIA', floor: 'tile' },
    HAL: { x: 592, y: 706, w: 652, h: 168, name: 'PRZEDSIONEK', floor: 'hall' },
  };
  const DOORS = [
    { x: 690, y: 374, w: 100, h: 16, axis: 'h' },              // agapa <-> świątynia
    { x: 690, y: 690, w: 100, h: 16, axis: 'h' },              // przedsionek <-> agapa
    { x: 576, y: 760, w: 16, h: 90, axis: 'v' },               // przedsionek <-> szatnia
    { x: 900, y: 874, w: 100, h: 16, axis: 'h', main: true },  // wejście ze schodów
  ];

  const WALLS = [
    { x: 260, y: 90, w: 1000, h: 16 },
    { x: 260, y: 90, w: 16, h: 800 },
    { x: 1244, y: 90, w: 16, h: 800 },
    { x: 260, y: 874, w: 640, h: 16 },
    { x: 1000, y: 874, w: 244, h: 16 },
    { x: 260, y: 374, w: 430, h: 16 },
    { x: 790, y: 374, w: 470, h: 16 },
    { x: 260, y: 690, w: 430, h: 16 },
    { x: 790, y: 690, w: 470, h: 16 },
    { x: 576, y: 706, w: 16, h: 54 },
    { x: 576, y: 850, w: 16, h: 24 },
  ];

  // w loży nie ma stanowisk barberów — miejsce przy stole i miejsce w świątyni
  const STATIONS = {};

  // meble: t = typ, solid = blokuje ruch
  const FURN = [
    // ---- ŚWIĄTYNIA: dywan, ołtarz, trony, kolumny, tablice ----
    { t: 'carpet', x: 700, y: 176, w: 132, h: 196 },
    { t: 'altar', x: 726, y: 206, w: 128, h: 66, solid: true },
    { t: 'gavel', x: 772, y: 214, w: 34, h: 14 },
    { t: 'candles', x: 736, y: 194, w: 28, h: 14 },
    { t: 'candles', x: 818, y: 194, w: 28, h: 14 },
    { t: 'throne', x: 742, y: 122, w: 120, h: 58, solid: true },
    { t: 'throne', x: 598, y: 128, w: 84, h: 50, solid: true },
    { t: 'throne', x: 922, y: 128, w: 84, h: 50, solid: true },
    { t: 'column', x: 640, y: 244, w: 38, h: 38, solid: true },
    { t: 'column', x: 846, y: 244, w: 38, h: 38, solid: true },
    { t: 'board', x: 386, y: 214, w: 150, h: 104 },
    { t: 'board', x: 990, y: 214, w: 150, h: 104 },
    { t: 'pew', x: 306, y: 334, w: 172, h: 26, solid: true },
    { t: 'pew', x: 1046, y: 334, w: 172, h: 26, solid: true },
    { t: 'place', x: 744, y: 318, w: 64, h: 44 },
    { t: 'sconce', x: 286, y: 150, w: 10, h: 16 },
    { t: 'sconce', x: 286, y: 300, w: 10, h: 16 },
    { t: 'sconce', x: 1224, y: 150, w: 10, h: 16 },
    { t: 'sconce', x: 1224, y: 300, w: 10, h: 16 },
    // ---- SALA AGAPY: długi stół, dwanaście krzeseł, kredensy ----
    { t: 'longtable', x: 420, y: 474, w: 660, h: 112, solid: true },
    { t: 'dchair', x: 470, y: 434, w: 40, h: 34, solid: true, id: 'G1' },
    { t: 'dchair', x: 570, y: 434, w: 40, h: 34, solid: true, id: 'G2' },
    { t: 'dchair', x: 670, y: 434, w: 40, h: 34, solid: true, id: 'G3' },
    { t: 'dchair', x: 770, y: 434, w: 40, h: 34, solid: true, id: 'G4' },
    { t: 'dchair', x: 870, y: 434, w: 40, h: 34, solid: true, id: 'G5' },
    { t: 'dchair', x: 970, y: 434, w: 40, h: 34, solid: true, id: 'G6' },
    { t: 'dchair', x: 470, y: 592, w: 40, h: 34, solid: true, id: 'G7' },
    { t: 'dchair', x: 570, y: 592, w: 40, h: 34, solid: true, id: 'G8' },
    { t: 'dchair', x: 670, y: 592, w: 40, h: 34, solid: true, id: 'G9' },
    { t: 'dchair', x: 770, y: 592, w: 40, h: 34, solid: true, id: 'G10' },
    { t: 'dchair', x: 870, y: 592, w: 40, h: 34, solid: true, id: 'G11' },
    { t: 'dchair', x: 970, y: 592, w: 40, h: 34, solid: true, id: 'G12' },
    { t: 'dchair', x: 378, y: 508, w: 38, h: 42, solid: true, id: 'G0' },
    { t: 'dchair', x: 1084, y: 508, w: 38, h: 42, solid: true, id: 'G13' },
    { t: 'sideboard', x: 292, y: 408, w: 120, h: 30, solid: true },
    { t: 'sideboard', x: 1108, y: 408, w: 120, h: 30, solid: true },
    { t: 'candles', x: 700, y: 500, w: 26, h: 12 },
    { t: 'candles', x: 780, y: 548, w: 26, h: 12 },
    { t: 'sconce', x: 286, y: 470, w: 10, h: 16 },
    { t: 'sconce', x: 1224, y: 470, w: 10, h: 16 },
    { t: 'sconce', x: 286, y: 600, w: 10, h: 16 },
    { t: 'sconce', x: 1224, y: 600, w: 10, h: 16 },
    // ---- SZATNIA: szafki, ława, fartuchy na hakach ----
    { t: 'lockerrow', x: 292, y: 722, w: 34, h: 132, solid: true },
    { t: 'bench', x: 356, y: 812, w: 176, h: 30, solid: true },
    { t: 'lockerbank', x: 356, y: 712, w: 168, h: 24, solid: true },
    { t: 'rug', x: 372, y: 748, w: 150, h: 52 },
    { t: 'apron', x: 508, y: 722, w: 44, h: 50 },
    { t: 'apron', x: 508, y: 782, w: 44, h: 50 },
    { t: 'sign', x: 340, y: 706, w: 120, h: 14, text: 'SZATNIA' },
    { t: 'sconce', x: 286, y: 800, w: 10, h: 16 },
    // ---- PRZEDSIONEK: księga gości, portiernia, depozyt telefonów ----
    { t: 'book', x: 654, y: 786, w: 62, h: 46, solid: true },
    { t: 'desk', x: 1116, y: 726, w: 112, h: 48, solid: true },
    { t: 'bell', x: 1160, y: 744, w: 16, h: 14 },
    { t: 'phonebox', x: 1116, y: 812, w: 50, h: 34, solid: true },
    { t: 'plant', x: 1202, y: 812, w: 30, h: 30, solid: true },
    { t: 'plant', x: 614, y: 726, w: 30, h: 30, solid: true },
    { t: 'rug', x: 812, y: 790, w: 250, h: 58 },
    { t: 'sign', x: 700, y: 376, w: 120, h: 13, text: 'ŚWIĄTYNIA' },
    { t: 'sign', x: 640, y: 692, w: 130, h: 13, text: 'SALA AGAPY' },
    { t: 'sign', x: 1020, y: 876, w: 120, h: 13, text: 'WEJŚCIE' },
    { t: 'sconce', x: 880, y: 706, w: 10, h: 16 },
    { t: 'sconce', x: 1000, y: 706, w: 10, h: 16 },
    // ---- schody do loży (na zewnątrz, poniżej budynku) ----
    { t: 'rail', x: 866, y: 900, w: 10, h: 220, solid: true },
    { t: 'rail', x: 1028, y: 900, w: 10, h: 220, solid: true },
    { t: 'lamp', x: 1108, y: 972, w: 16, h: 16, solid: true },
    { t: 'lamp', x: 782, y: 1074, w: 16, h: 16, solid: true },
    { t: 'plaque', x: 896, y: 918, w: 106, h: 30 },
  ];

  // ---------- 2. PALETA ----------
  const C = {
    ink: '#07080c',
    wall: '#1b2230',
    wallTop: '#26303f',
    wallEdge: '#0b0f16',
    trim: '#c9a24a',
    wood: '#4d3826',
    woodDark: '#2f2116',
    woodLine: '#6b4f34',
    tileA: '#cfc7b6',
    tileB: '#20303f',
    steel: '#a9b6c5',
    leather: '#15161b',
    leatherHi: '#26282f',
    chrome: '#c7d1dc',
    gold: '#c9a24a',
    goldHi: '#f0d493',
    green: '#38e08a',
    greenDeep: '#1d7a52',
    cream: '#f1e7d3',
    red: '#8e2b2b',
    redDark: '#5c1a1a',
    marble: '#e8e4da',
    marbleDark: '#1a1a1e',
    brick: '#53372d',
    brickDark: '#2b1c17',
    glass: '#7fa7c9',
    skin: ['#e8bd94', '#c99164', '#8d5b3b', '#5e3a25'],
    coat: ['#232a3a', '#2c2536', '#1f2b28', '#3a2a2a', '#262f3a', '#2f2a22'],
  };

  // ---------- 3. STAN ----------
  const canvas = document.getElementById('game');
  let ctx = canvas.getContext('2d');
  const mainCtx = ctx;
  const $ = (id) => document.getElementById(id);

  let viewW = 0, viewH = 0, dpr = 1;
  let cam = { x: 0, y: 0, zoom: 1 };

  const S = {
    phase: 'title',            // title | play | work | end | pause
    step: 'stairs',            // stairs | hall | cloak | agapa | speech | temple | work | leave
    patience: 100,
    cash: 100,          // godność
    ticket: null,
    stories: 0,
    snips: 0,
    perfect: 0,
    time: 0,
    shake: 0,
    paused: false,
    muted: false,
  };

  const keys = Object.create(null);
  const just = Object.create(null);
  const touch = { x: 0, y: 0, active: false };

  // ---------- 4. NARZĘDZIA ----------
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const now = () => performance.now() / 1000;

  function circleRect(cx, cy, r, R) {
    const nx = clamp(cx, R.x, R.x + R.w), ny = clamp(cy, R.y, R.y + R.h);
    return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
  }

  const SOLID = [];
  WALLS.forEach((w) => SOLID.push(w));
  FURN.forEach((f) => { if (f.solid) SOLID.push({ x: f.x, y: f.y, w: f.w, h: f.h }); });

  function blocked(x, y, r) {
    for (const s of SOLID) if (circleRect(x, y, r, s)) return true;
    return false;
  }

  // ---------- 5. POSTACIE ----------
  const player = { x: 950, y: 1090, r: 11, vx: 0, vy: 0, face: -Math.PI / 2, walk: 0, name: 'TY' };

  const npcs = [
    {
      id: 'mistrz', name: 'CZCIGODNY MISTRZ', role: 'angry', x: 884, y: 170, r: 11, home: { x: 884, y: 170 },
      skin: 2, coat: '#1a1f2b', hair: '#c9c4ba', beard: true, glasses: true, bubble: null, face: Math.PI / 2, sit: null,
      lines: [
        'Otwieram posiedzenie. Aha. I co dalej? Ktoś ma program?',
        'Znamienne słowo tego roku brzmi: „plan”. Plan jest. Realizacji brak.',
        'Brat Sekretarz zapisze, że było nas dwunastu. W tym dwóch obecnych.',
        'Nie przerywaj bratu mówcy. On i tak nie zauważy.',
      ],
    },
    {
      id: 'ceremonii', name: 'BRAT CEREMONII', role: 'barber', x: 1060, y: 300, r: 11, home: { x: 1060, y: 300 },
      skin: 1, coat: '#20283a', apron: 'rgba(240,238,230,0.92)', hair: '#2a2018', bubble: null, face: Math.PI, sit: null,
      wander: [{ x: 1060, y: 300 }, { x: 960, y: 334 }, { x: 560, y: 334 }, { x: 460, y: 352 }],
      wi: 0, speed: 42,
      lines: [
        'Proszę wstać. Brat Mówca: ja już wstałem. Proszę usiąść.',
        'Wszystko według protokołu. Protokół mówi: najpierw protokół.',
        'Ktoś przesunął krzesło o cztery centymetry. Cztery. Centymetry.',
        'Światło w świątyni ma być symboliczne, nie „nastrojowe”.',
      ],
    },
    {
      id: 'skarbnik', name: 'BRAT SKARBNIK', role: 'brat', x: 356, y: 452, r: 11, home: { x: 356, y: 452 },
      skin: 0, coat: '#2a2f3d', hair: '#8a8378', glasses: true, bubble: null, face: Math.PI / 2, sit: null,
      lines: [
        'Składka jest dobrowolna. Lista obecności jest obowiązkowa. Lista składek też.',
        'Mam dwa segregatory: jeden na wpłaty, drugi na obietnice wpłat.',
        'W zeszłym roku zbieraliśmy na remont. W tym roku zbieramy na zebranie w sprawie remontu.',
        'Paragonu nie ma, ale jest wpis. Wpis jest trwalszy niż paragon.',
      ],
    },
    {
      id: 'mowca', name: 'BRAT MÓWCA', role: 'brat', x: 1140, y: 540, r: 11, home: { x: 1140, y: 540 },
      skin: 1, coat: '#232a3a', hair: '#3a2a1a', beard: true, bubble: null, face: -Math.PI / 2, sit: null,
      lines: [
        'Powiem krótko. To znaczy w trzech częściach i z dygresją.',
        'Jak wiadomo od czasów najdawniejszych, a nawet wcześniej…',
        'Zanim przejdę do rzeczy, muszę nakreślić tło. Tło zajmie czterdzieści minut.',
        'Kończąc — a właściwie zaczynając od nowa — chciałbym przypomnieć.',
      ],
      cut: [
        'Mówię krótko: toasty, agapa, protokół.',
        'Krótko: trzy rzeczy. Pierwsza zajmie najdłużej.',
        'Bez dygresji tym razem. Choć jedna się nasuwa.',
      ],
    },
    {
      id: 'kronikarz', name: 'BRAT KRONIKARZ', role: 'brat', x: 706, y: 744, r: 11, home: { x: 706, y: 744 },
      skin: 2, coat: '#2c2536', hair: '#4a3a28', bubble: null, face: -Math.PI / 2, sit: null,
      lines: [
        'Zapisałem, że brat wszedł. Zapisałem też, jak wszedł. To będzie w kronice.',
        'W kronice z 1998 roku jest luka. Nikt nie wie, co się wtedy stało. Ja wiem. Nie powiem.',
        'Mam notatki z każdego zebrania. Trzy teczki. Wszystkie nieczytelne.',
        'Protokół mam w głowie. Niestety, tylko do pierwszej kawy.',
      ],
    },
    {
      id: 'bibliotekarz', name: 'BRAT BIBLIOTEKARZ', role: 'brat', x: 462, y: 330, r: 11, home: { x: 462, y: 330 },
      skin: 3, coat: '#1f2b28', hair: '#8f8a80', glasses: true, bubble: null, face: Math.PI / 2, sit: null,
      lines: [
        'U nas w 1923 roku było lepiej. Nie wiem co, ale było.',
        'Mam książkę o tym, jak mówić krótko. Ma 600 stron.',
        'Ktoś oddał książkę po dziewięciu latach. Bez pieczątki. Bez słowa.',
        'Czytelnia jest czynna od wtorku. Wtorek jest umowny.',
      ],
    },
    {
      id: 'kucharz', name: 'BRAT KUCHARZ', role: 'brat', x: 846, y: 656, r: 11, home: { x: 846, y: 656 },
      skin: 1, coat: '#2f2a22', hair: '#2a2018', beard: true, bubble: null, face: -Math.PI / 2, sit: null,
      lines: [
        'Agapa jest o ósmej. Zupa jest od siódmej. Zupa nie czeka.',
        'Pierogi są z farszem, o którym nie rozmawiamy.',
        'Kto nie je, ten siada przy oknie. Takie zasady.',
        'Dokładki nie ma. Dokładka jest, ale nieoficjalnie.',
      ],
    },
    {
      id: 'gosc', name: 'BRAT Z KRAKOWA', role: 'brat', x: 980, y: 648, r: 11, home: { x: 980, y: 648 },
      skin: 0, coat: '#3a2a2a', hair: '#a9a49a', bubble: null, face: -Math.PI / 2, sit: null,
      lines: [
        'U nas w Krakowie robimy to inaczej. Wszystko. Zawsze.',
        'Ładna sala. U nas jest mniejsza, ale za to dalsza.',
        'Nie krytykuję. Mówię tylko, że u nas byłoby to lepiej.',
        'Przyjechałem pociągiem. Wracam, jak tylko znajdę powód.',
      ],
    },
    {
      id: 'kandydat', name: 'KANDYDAT', role: 'brat', x: 770, y: 846, r: 10, home: { x: 770, y: 846 },
      skin: 1, coat: '#243b57', hair: '#2b2119', bubble: null, face: -Math.PI / 2, sit: null,
      lines: [
        'Czy ja muszę coś mówić? Brat Ceremonii: nie. Ale i tak powiesz.',
        'Przeczytałem wszystko. Nie zrozumiałem nic. Mam pytania.',
        'Stoję tu od godziny. Nikt nie zauważył. To chyba test.',
        'Czy fartuch wiąże się z przodu, czy z tyłu? Pytam dla kolegi.',
      ],
    },
    {
      id: 'kelner', name: 'KELNER', role: 'walker', x: 640, y: 730, r: 10, home: { x: 640, y: 730 },
      skin: 1, coat: '#1b2029', hair: '#151210', bubble: null, face: 0, sit: null,
      wander: [{ x: 640, y: 728 }, { x: 1160, y: 728 }, { x: 1160, y: 850 }, { x: 640, y: 850 }],
      wi: 0, speed: 62,
      lines: [
        'Wino wytrawne, półwytrawne i „to co zostało”.',
        'Zbieram kieliszki, zanim ktoś wygłosi toast. Taka profilaktyka.',
        'Kawa jest. Ciasto było.',
      ],
    },
    {
      id: 'fotograf', name: 'BRAT FOTOGRAF', role: 'brat', x: 306, y: 630, r: 11, home: { x: 306, y: 630 },
      skin: 2, coat: '#2a2f3d', hair: '#1d1712', bubble: null, face: 0, sit: null,
      lines: [
        'Zdjęcie grupowe robimy w świątyni. Wszyscy patrzą w obiektyw, nie w symbol.',
        'Proszę się nie ruszać. I nie mrugać. I nie oddychać. Będzie szybko.',
        'Mam lampę. Lampa jest w samochodzie. Samochód jest w Poznaniu.',
      ],
    },
    {
      id: 'technik', name: 'BRAT TECHNIK', role: 'brat', x: 1050, y: 790, r: 11, home: { x: 1050, y: 790 },
      skin: 3, coat: '#1f2b36', hair: '#2a2018', glasses: true, bubble: null, face: Math.PI, sit: null,
      lines: [
        'Rzutnik działa. Tylko nie ma kabla. Kabel jest w samochodzie. Samochód jest w Poznaniu.',
        'Prezentacja się nie wczytała. Ale slajd tytułowy był piękny.',
        'Hasło do wi-fi jest na tablicy. Tablica jest w sali, do której nie ma klucza.',
        'Zrobię wszystko zdalnie. Zdalnie nie ma zasięgu.',
      ],
    },
  ];

  // ---------- 6. HISTORYJKI ----------
  const STORIES = [
    ['MISTRZ', 'Otwieram posiedzenie. Zamknę je, gdy brat mówca skończy. Czyli nie dziś.'],
    ['SEKRETARZ', 'Protokół z poprzedniego zebrania: „dyskusja owocna”. Owoców nie było.'],
    ['SKARBNIK', 'Składka dobrowolna, ale lista jest w segregatorze. Segregator nie zapomina.'],
    ['CEREMONII', 'Brat Kandydat stoi za drzwiami od czterdziestu minut. To jeszcze nie test, to kolejka.'],
    ['BIBLIOTEKARZ', 'Książka „Jak mówić krótko” wróciła po dziewięciu latach. Z zakładką na stronie pierwszej.'],
    ['TECHNIK', 'Rzutnik nie działa. Kabel jest w samochodzie. Samochód w Poznaniu. Zawsze.'],
    ['GOSC', 'U nas w Krakowie to samo, tylko wcześniej i z lepszym ciastem.'],
    ['KUCHARZ', 'Pierogi na agapę są. Farsz jest tajemnicą. Nawet dla mnie.'],
    ['MOWCA', 'Mówię krótko. To znaczy: bez części czwartej.'],
    ['KRONIKARZ', 'W kronice 1998 jest luka. Wiem, co tam było. Nie napiszę. To byłby skandal.'],
    ['MISTRZ', 'Znamienne słowo roku: „plan”. Plan jest gotowy od trzech lat. Wdrażamy od czterech.'],
    ['SEKRETARZ', 'Lista obecności: dwunastu braci. Z tego dwóch obecnych, reszta „duchem”.'],
    ['SKARBNIK', 'Na remont zebraliśmy. Na zebranie o remoncie trzeba jeszcze zebrać.'],
    ['CEREMONII', 'Ktoś przesunął krzesło o cztery centymetry. Cztery. Centymetry. To nie jest protokół.'],
    ['BIBLIOTEKARZ', 'Ktoś oddał książkę bez pieczątki. To gorsze niż nieoddał.'],
    ['TECHNIK', 'Hasło do wi-fi jest na tablicy w sali, do której nie ma klucza. Klucz jest w Poznaniu.'],
    ['GOSC', 'Nie krytykuję, tylko porównuję. Wypadamy korzystnie, ale u nas byłoby lepiej.'],
    ['KUCHARZ', 'Kto nie je zupy, ten siada przy oknie. Takie zasady. Zupa nie czeka.'],
    ['MOWCA', 'Zanim przejdę do rzeczy, nakreślę tło. Tło zajmie czterdzieści minut.'],
    ['KRONIKARZ', 'Zapisałem, że brat wszedł. Zapisałem też, jak wszedł. Będzie o tym rozdział.'],
    ['MISTRZ', 'Uderzam młotkiem trzy razy. Raz za każde „no dobra, zaczynamy”.'],
    ['SEKRETARZ', 'Korespondencja: trzy zaproszenia, dwa podziękowania i jeden list, który leżał rok.'],
    ['SKARBNIK', 'Paragonu nie ma. Ale jest wpis. Wpis jest trwalszy niż paragon.'],
    ['GOSC', 'Przyjechałem pociągiem. Wracam, gdy znajdę powód. Powód się pisze.'],
    ['CEREMONII', 'Światło ma być symboliczne, nie „nastrojowe”. Zgasiliśmy jedną lampę.'],
    ['TECHNIK', 'Zrobię prezentację zdalnie. Zdalnie nie ma zasięgu. Ale slajd tytułowy był piękny.'],
    ['MOWCA', 'Kończąc — a właściwie zaczynając od nowa — chciałbym przypomnieć.'],
    ['KRONIKARZ', 'Notatki z każdego zebrania mam w trzech teczkach. Wszystkie nieczytelne, ale kompletne.'],
    ['MISTRZ', 'Kto ma klucz do szafki z kluczami? Brat, który ma klucz, jest na urlopie.'],
    ['GOSC', 'Ładna sala. U nas mniejsza, ale za to dalsza i z gorszym dojazdem.'],
  ];

  const HAZARD_WORDS = ['KIELICH!', 'MŁOTEK!', 'KARTKA!', 'ŚWIECZKA!', 'FARTUCH!'];

  // ---------- 7. OBIEKTY GRY ----------
  let hazards = [];
  let particles = [];
  let motes = [];
  let steamT = 0, dustT = 0;
  let bubbles = [];
  let shake = 0;
  let lastT = 0, acc = 0;
  let hazardTimer = 4.5, storyTimer = 6, callTimer = 0, talkDrain = 0;
  let seatTarget = null;      // { x, y, kind }
  let activeChair = null;
  let angryDrain = 0;
  let hudBarH = 72;
  let minigame = null;

  function resetWorld() {
    hazards = []; particles = []; bubbles = []; motes = [];
    hazardTimer = 4.5; storyTimer = 6; callTimer = 0;
    seatTarget = null; activeChair = null; minigame = null;
    player.x = 950; player.y = 1090; player.face = -Math.PI / 2;
    S.phase = 'play'; S.step = 'stairs'; S.patience = 100; S.cash = 100;
    S.ticket = null; S.stories = 0; S.snips = 0; S.perfect = 0; S.time = 0; S.paused = false;
    npcs.forEach((n) => { n.x = n.home.x; n.y = n.home.y; n.bubble = null; n.said = 0; n.wi = 0; });
    updateHUD();
    setMission('Zejdź schodami do loży Atanor');
  }

  // ---------- 8. WEJŚCIE ----------
  function initInput() {
    addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (!keys[e.code]) just[e.code] = true;
      keys[e.code] = true;
    });
    addEventListener('keyup', (e) => { keys[e.code] = false; });
    addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

    const stick = $('stick'), knob = $('stickKnob');
    if (stick) {
      let id = null, cx0 = 0, cy0 = 0;
      const start = (e) => {
        const t = e.changedTouches ? e.changedTouches[0] : e;
        id = t.identifier; const r = stick.getBoundingClientRect();
        cx0 = r.left + r.width / 2; cy0 = r.top + r.height / 2;
        touch.active = true; move(e);
      };
      const move = (e) => {
        if (!touch.active) return;
        const list = e.changedTouches ? Array.from(e.changedTouches) : [e];
        const t = list.find((x) => x.identifier === id) || list[0];
        if (!t) return;
        let dx = t.clientX - cx0, dy = t.clientY - cy0;
        const m = Math.hypot(dx, dy), max = 44;
        if (m > max) { dx *= max / m; dy *= max / m; }
        knob.style.transform = `translate(${dx}px, ${dy}px)`;
        touch.x = dx / max; touch.y = dy / max;
      };
      const end = () => { touch.active = false; touch.x = touch.y = 0; knob.style.transform = ''; id = null; };
      stick.addEventListener('touchstart', start, { passive: true });
      stick.addEventListener('touchmove', move, { passive: true });
      stick.addEventListener('touchend', end, { passive: true });
      stick.addEventListener('touchcancel', end, { passive: true });
    }
    const act = $('actBtn');
    if (act) act.addEventListener('touchstart', (e) => { e.preventDefault(); just['KeyE'] = true; }, { passive: false });
    if (COARSE) $('touch').classList.add('on');
  }

  // ---------- 9. AUDIO ----------
  let audio = null;
  function initAudio() {
    if (audio) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ac = new AC();
    const master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
    audio = { ac, master, musicGain: null, timer: null };

    // delikatne tło: bas + szum
    const mg = ac.createGain(); mg.gain.value = S.muted ? 0 : 0.055; mg.connect(master);
    audio.musicGain = mg;
    const bass = ac.createOscillator(); bass.type = 'triangle'; bass.frequency.value = 55;
    const bg = ac.createGain(); bg.gain.value = 0.55; bass.connect(bg).connect(mg); bass.start();
    const lfo = ac.createOscillator(); lfo.frequency.value = 0.11;
    const lg = ac.createGain(); lg.gain.value = 12; lfo.connect(lg).connect(bass.frequency); lfo.start();

    const noiseBuf = ac.createBuffer(1, ac.sampleRate * 1.2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.4;
    const noise = ac.createBufferSource(); noise.buffer = noiseBuf; noise.loop = true;
    const nf = ac.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 900; nf.Q.value = 0.7;
    const ng = ac.createGain(); ng.gain.value = 0.05;
    noise.connect(nf).connect(ng).connect(mg); noise.start();
  }

  function sfx(kind) {
    if (!audio || S.muted) return;
    const { ac, master } = audio;
    const t = ac.currentTime;
    const o = ac.createOscillator(), g = ac.createGain();
    o.connect(g).connect(master);
    if (kind === 'snip') { o.type = 'square'; o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(600, t + 0.08); g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09); o.start(t); o.stop(t + 0.1); }
    else if (kind === 'bell') { o.type = 'sine'; o.frequency.setValueAtTime(880, t); o.frequency.setValueAtTime(1180, t + 0.09); g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5); o.start(t); o.stop(t + 0.5); }
    else if (kind === 'hit') { o.type = 'sawtooth'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(60, t + 0.2); g.gain.setValueAtTime(0.24, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.24); o.start(t); o.stop(t + 0.26); }
    else if (kind === 'good') { o.type = 'triangle'; o.frequency.setValueAtTime(620, t); o.frequency.setValueAtTime(940, t + 0.08); g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.start(t); o.stop(t + 0.32); }
    else { o.type = 'square'; o.frequency.setValueAtTime(420, t); g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07); o.start(t); o.stop(t + 0.08); }
  }

  // ---------- 10. UI ----------
  function setMission(t) { $('mission').textContent = t; }
  let toastTimer = 0;
  function toast(text, kind = '') {
    const el = $('toast');
    el.textContent = text;
    el.className = 'toast show ' + kind;
    toastTimer = 1.6;
  }
  let tickerTimer = 0;
  function ticker(text) {
    const box = $('ticker'), t = $('tickerText');
    t.innerHTML = text;
    box.classList.add('show');
    tickerTimer = 5.5;
  }
  function updateHUD() {
    const p = clamp(S.patience, 0, 100);
    const fill = $('patienceFill');
    fill.style.transform = `scaleX(${p / 100})`;
    fill.classList.toggle('low', p < 35);
    $('patienceNum').textContent = Math.round(p);
    $('cashNum').textContent = S.cash + ' pkt';
    $('ticketNum').textContent = String(S.stories);
    const stars = $('stars');
    const n = clamp(Math.ceil(p / 20), 0, 5);
    if (stars.children.length !== 5) stars.innerHTML = '<i></i><i></i><i></i><i></i><i></i>';
    [...stars.children].forEach((el, i) => {
      el.className = i < n ? 'on' : (p < 35 ? 'lost' : '');
    });
  }
  function losePatience(amount, word) {
    S.patience = clamp(S.patience - amount, 0, 100);
    shake = Math.min(14, shake + 9);
    sfx('hit');
    if (word) toast(word, '');
    updateHUD();
    if (S.patience <= 0) endGame('out');
  }

  // ---------- 11. ŚWIAT: RUCH I INTERAKCJE ----------
  function moveEntity(e, dx, dy) {
    if (!blocked(e.x + dx, e.y, e.r)) e.x += dx; else if (dx) e.vx = 0;
    if (!blocked(e.x, e.y + dy, e.r)) e.y += dy; else if (dy) e.vy = 0;
  }

  function interactZone() {
    const p = player;
    const cands = [];
    // wejście ze schodów
    if (S.step === 'stairs' && dist(p.x, p.y, 950, 866) < 62) cands.push({ kind: 'enter', x: 950, y: 866, label: 'WEJDŹ DO LOŻY' });
    // księga gości w przedsionku
    if (dist(p.x, p.y, 685, 812) < 54) cands.push({ kind: 'book', x: 685, y: 812, label: S.step === 'hall' ? 'WPISZ SIĘ' : 'KSIĘGA GOŚCI' });
    // szafki w szatni
    if (dist(p.x, p.y, 336, 788) < 52) cands.push({ kind: 'locker', x: 336, y: 788, label: S.step === 'cloak' ? 'WEŹ FARTUCH' : 'SZAFKI' });
    // miejsce przy stole
    if (dist(p.x, p.y, 790, 620) < 50) cands.push({ kind: 'seat', x: 790, y: 620, label: S.step === 'agapa' ? 'USIĄDŹ DO AGAPY' : 'KRZESŁO' });
    // miejsce w świątyni
    if (S.step === 'temple' && dist(p.x, p.y, 776, 340) < 44) cands.push({ kind: 'place', x: 776, y: 340, label: 'STAŃ NA MIEJSCU' });
    // ołtarz z młotkiem
    if (S.step === 'work' && dist(p.x, p.y, 789, 288) < 46) cands.push({ kind: 'gavel', x: 789, y: 288, label: 'UCHWYĆ MŁOTEK' });
    // wyjście
    if (dist(p.x, p.y, 950, 872) < 58) cands.push({ kind: 'exit', x: 950, y: 872, label: S.step === 'leave' ? 'WYJDŹ NA GÓRĘ' : 'WYJŚCIE' });
    // bracia
    for (const n of npcs) {
      if (dist(p.x, p.y, n.x, n.y) < 46) cands.push({ kind: 'npc', npc: n, x: n.x, y: n.y, label: 'ZAGADAJ' });
    }
    if (!cands.length) return null;
    const prio = (c) => (c.kind === 'npc' ? 1 : 2);
    cands.sort((a, b) => (prio(b) - prio(a)) || dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y));
    return cands[0];
  }

  function doInteract(zone) {
    if (!zone) return;
    if (zone.kind === 'enter') {
      if (S.step === 'stairs') {
        S.step = 'hall';
        player.y = 840;
        sfx('bell');
        toast('JESTEŚ W LOŻY', 'good');
        ticker('<b>PRZEDSIONEK:</b> Schody w dół, drzwi ciężkie, zapach kawy i protokołu.');
        setMission('Wpisz się do księgi gości w przedsionku');
        say('kandydat', 'Proszę się wpisać. Potem szatnia po lewej.');
      } else {
        ticker('<b>PRZEDSIONEK:</b> Drzwi są otwarte. Loża czeka.');
      }
      return;
    }
    if (zone.kind === 'book') {
      if (S.step === 'hall') {
        S.step = 'cloak';
        S.cash += 0;
        sfx('ui');
        toast('WPISANY', 'good');
        ticker('<b>KSIĘGA:</b> Wpis przyjęty. Brat Sekretarz i tak przepisze to do protokołu.');
        setMission('Zostaw płaszcz w szatni po lewej i weź fartuch');
        updateHUD();
      } else if (S.step === 'stairs') {
        toast('NAJPIERW WEJDŹ');
      } else {
        ticker('<b>KSIĘGA:</b> Podpis jest. Czytelny nie musi być.');
      }
      return;
    }
    if (zone.kind === 'locker') {
      if (S.step === 'cloak') {
        S.step = 'agapa';
        S.apron = true;
        sfx('good');
        toast('FARTUCH', 'gold');
        ticker('<b>SZATNIA:</b> Fartuch czysty, sznurek za krótki. Tradycja.');
        setMission('Wejdź do sali agapy i usiądź przy stole');
        say('ceremonii', 'Fartuch z tyłu, sznurek z przodu. Albo odwrotnie. Nikt nie sprawdza.');
      } else if (S.step === 'stairs' || S.step === 'hall') {
        toast('NAJPIERW SIĘ WPISZ');
        ticker('<b>SZATNIA:</b> Fartuch wydaje się po wpisie. Taki porządek.');
      } else {
        toast('MASZ FARTUCH');
        ticker('<b>SZATNIA:</b> Jeden fartuch wystarczy. Nawet na agapę.');
      }
      return;
    }
    if (zone.kind === 'seat') {
      if (S.step === 'agapa') {
        S.seatedChair = true;
        S.seated = true;
        player.x = 790; player.y = 598; player.vx = player.vy = 0; player.face = -Math.PI / 2;
        S.step = 'speech';
        S.speechT = 17;
        sfx('bell');
        toast('SIEDZISZ', 'good');
        say('mowca', pick(npcs.find((n) => n.id === 'mowca').cut), 'BRAT MÓWCA');
        setMission('Wysłuchaj gawędy Brata Mówcy — cierpliwość spada');
        updateHUD();
      } else if (S.step === 'speech') {
        toast('JUŻ SIEDZISZ');
      } else {
        ticker('<b>AGAPA:</b> Krzesło jest dla gościa. Gość już siedział.');
      }
      return;
    }
    if (zone.kind === 'place') {
      if (S.step === 'temple') {
        S.step = 'work';
        sfx('ui');
        toast('NA MIEJSCU', 'good');
        say('mistrz', 'Brat podejdzie do ołtarza i uderzy młotkiem trzy razy. Rytm — na wyczucie.');
        setMission('Podejdź do ołtarza i uderz młotkiem trzy razy');
      } else if (S.step === 'work') {
        toast('MŁOTEK CZEKA');
      } else {
        ticker('<b>ŚWIĄTYNIA:</b> Miejsce przy ołtarzu. Na razie puste.');
      }
      return;
    }
    if (zone.kind === 'gavel') {
      if (S.step === 'work') startMinigame();
      else if (S.step === 'temple') { toast('NAJPIERW STAŃ NA MIEJSCU'); }
      else { ticker('<b>OŁTARZ:</b> Młotek leży. Młotek nie komentuje.'); }
      return;
    }
    if (zone.kind === 'exit') {
      if (S.step === 'leave') { endGame('win'); }
      else if (S.step === 'stairs') { toast('WEJDŹ DO ŚRODKA'); }
      else {
        toast('JESZCZE NIE');
        ticker('<b>MISTRZ:</b> Wyjść przed zamknięciem posiedzenia? To byłoby odważne.');
      }
      return;
    }
    if (zone.kind === 'npc') {
      const n = zone.npc;
      if (S.step === 'speech' && n.id === 'mowca') {
        toast('NIE PRZERYWAJ');
        ticker('<b>BRAT MÓWCA:</b> Właśnie zmierzał do rzeczy. To znaczy do dygresji.');
        S.patience = clamp(S.patience - 5, 0, 100);
        updateHUD();
        if (S.patience <= 0) endGame('out');
        return;
      }
      const line = n.lines[n.said % n.lines.length];
      n.said = (n.said || 0) + 1;
      say(n.id, line, n.name);
      S.stories++;
      sfx('ui');
    }
  }

  function say(id, text, name) {
    const n = npcs.find((x) => x.id === id);
    if (!n) return;
    n.bubble = { text, t: 4.2 };
    ticker(`<b>${name || n.name}:</b> ${text}`);
  }

  function startMinigame() {
    S.step = 'work';
    minigame = {
      round: 0, total: 3, pos: 0, dir: 1, speed: 0.8,
      zone: 0.5, half: 0.11, results: [],
      line: pick(['Raz. Wyraźnie.', 'Dwa. Z wyczuciem.', 'Trzy. I nie za mocno, ołtarz pamięta.']),
      done: false,
    };
    placeZone();
    $('minigame').hidden = false;
    $('mgName').textContent = 'CZCIGODNY MISTRZ';
    $('mgLine').textContent = minigame.line;
    renderPips();
    setMission('Uderz młotkiem w zielonym polu (E / spacja)');
    sfx('bell');
  }

  function placeZone() {
    const half = [0.13, 0.10, 0.08][minigame.round] || 0.08;
    minigame.half = half;
    minigame.zone = rnd(half + 0.08, 0.92 - half);
    minigame.speed = 0.74 + minigame.round * 0.2;
    $('mgZone').style.left = ((minigame.zone - half) * 100) + '%';
    $('mgZone').style.width = (half * 2 * 100) + '%';
  }

  function renderPips() {
    const box = $('mgPips');
    box.innerHTML = Array.from({ length: minigame.total }, (_, i) => {
      const r = minigame.results[i];
      return `<i class="${r === 'ok' ? 'ok' : r === 'bad' ? 'bad' : ''}"></i>`;
    }).join('');
  }

  function snip() {
    if (!minigame || minigame.done) return;
    const d = Math.abs(minigame.pos - minigame.zone);
    const ok = d <= minigame.half;
    const perfect = ok && d < minigame.half * 0.35;
    minigame.results.push(ok ? 'ok' : 'bad');
    renderPips();
    if (ok) {
      S.snips++;
      if (perfect) S.perfect++;
      sfx('snip');
      toast(perfect ? 'IDEALNY RYTM' : 'DOBRZE', 'good');
      minigame.line = perfect ? 'Mistrz skinął głową. To dużo.' : 'Ujdzie. Protokół przeżyje.';
    } else {
      losePatience(11, 'ZA GŁOŚNO!');
      minigame.line = pick(['To był młotek, nie tam-tam.', 'Brat Kronikarz zapisze i ten dźwięk.', 'Ołówki podskoczyły. Wszystkie.']);
    }
    $('mgLine').textContent = minigame.line;
    minigame.round++;
    if (minigame.round >= minigame.total) finishGavel();
    else { minigame.pos = 0; minigame.dir = 1; placeZone(); }
  }

  function finishGavel() {
    minigame.done = true;
    $('minigame').hidden = true;
    const good = minigame.results.filter((r) => r === 'ok').length;
    S.step = 'leave';
    if (good === 3) {
      toast('POSIEDZENIE OTWARTE', 'gold');
      say('mistrz', 'Trzy uderzenia, rytm czysty. Brat ma talent. Może kiedyś poprowadzi.');
      S.cash += 20;
    } else {
      toast('NO… OTWARTE', '');
      say('mistrz', 'Otworzyliśmy. Trochę krzywo, ale otworzyliśmy.');
      S.patience = clamp(S.patience - 6, 0, 100);
    }
    ticker('<b>MISTRZ:</b> Posiedzenie otwarte. Agapa o ósmej, zupa od siódmej.');
    setMission('Wróć po schodach na górę');
    updateHUD();
    sfx('good');
  }

  // ---------- 12. HAZARDY I HISTORIE ----------
  function spawnHazard() {
    const kinds = ['kielich', 'gavel', 'paper', 'candle'];
    const t = pick(kinds);
    const speed = t === 'kielich' ? 190 : t === 'gavel' ? 165 : t === 'paper' ? 120 : 100;
    const side = (Math.random() * 4) | 0;
    let x, y, vx, vy;
    if (side === 0) { x = rnd(290, 1230); y = 396; vx = rnd(-1, 1); vy = 1; }
    else if (side === 1) { x = rnd(290, 1230); y = 684; vx = rnd(-1, 1); vy = -1; }
    else if (side === 2) { x = 282; y = rnd(400, 690); vx = 1; vy = rnd(-1, 1); }
    else { x = 1238; y = rnd(400, 690); vx = -1; vy = rnd(-1, 1); }
    const m = Math.hypot(vx, vy) || 1;
    hazards.push({ t, x, y, vx: vx / m * speed, vy: vy / m * speed, r: t === 'kielich' ? 9 : 8, life: 9, spin: 0 });
  }

  function ambientStory() {
    const [name, text] = pick(STORIES);
    const who = npcs.find((n) => n.name === name);
    if (who) {
      who.bubble = { text, t: 4.6 };
      const d = dist(player.x, player.y, who.x, who.y);
      if (d < 340) { S.stories++; ticker(`<b>${name}:</b> ${text}`); }
    } else {
      ticker(`<b>PLOTKA:</b> ${text}`);
    }
  }

  // ---------- 13. UPDATE ----------
  function update(dt) {
    if (S.phase !== 'play') return;
    S.time += dt;
    for (const n of npcs) { n._px = n.x; n._py = n.y; }

    // ruch gracza
    let ix = 0, iy = 0;
    if (keys['KeyA'] || keys['ArrowLeft']) ix -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) ix += 1;
    if (keys['KeyW'] || keys['ArrowUp']) iy -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) iy += 1;
    if (touch.active) { ix += touch.x; iy += touch.y; }
    const mag = Math.hypot(ix, iy);
    if (mag > 1) { ix /= mag; iy /= mag; }

    if (S.seated && mag > 0.25) { S.seated = false; S.seatedChair = false; player.y += 30; }

    const speed = minigame && !minigame.done ? 0 : 168;
    if (speed) {
      if (ix || iy) {
        player.face = Math.atan2(iy, ix);
        player.walk += dt * 11;
      }
      moveEntity(player, ix * speed * dt, iy * speed * dt);
    }

    // kadr i granice świata
    const halfH2 = viewH / (2 * cam.zoom), halfW2 = viewW / (2 * cam.zoom);
    const bx0 = Math.max(VIEWBOX.x + 18, cam.x - halfW2 + 18);
    const bx1 = Math.min(VIEWBOX.x + VIEWBOX.w - 18, cam.x + halfW2 - 18);
    const by0 = Math.max(VIEWBOX.y + 18, cam.y - halfH2 + 18);
    const by1 = Math.min(VIEWBOX.y + VIEWBOX.h - 18, cam.y + halfH2 - 18);
    player.x = clamp(player.x, bx0, Math.max(bx0, bx1));
    player.y = clamp(player.y, by0, Math.max(by0, by1));

    // bracia: wędrujący i rozmowy
    for (const n of npcs) {
      if (n.bubble) { n.bubble.t -= dt; if (n.bubble.t <= 0) n.bubble = null; }
      if (n.wander) {
        const tgt = n.wander[n.wi % n.wander.length];
        const dx = tgt.x - n.x, dy = tgt.y - n.y, d = Math.hypot(dx, dy);
        if (d < 8 || S.seated && dist(n.x, n.y, 790, 598) < 120) n.wi += (d < 8 ? 1 : 0);
        else {
          const sp = (n.speed || 52) * dt;
          n.x += dx / d * sp; n.y += dy / d * sp;
          n.face = Math.atan2(dy, dx);
        }
      }
    }

    // Kronikarz chodzi za graczem i opowiada
    const w = npcs.find((n) => n.id === 'kronikarz');
    if (w) {
      const d = dist(w.x, w.y, player.x, player.y);
      if (d > 46 && d < 320 && S.step !== 'speech' && player.y > 400) {
        const sp = 52 * dt;
        w.x += (player.x - w.x) / d * sp;
        w.y += (player.y - w.y) / d * sp;
        w.face = Math.atan2(player.y - w.y, player.x - w.x);
      }
      if (d < 54 && S.step !== 'speech' && player.y > 400) {
        talkDrain += dt;
        if (talkDrain > 2.2) {
          talkDrain = 0;
          S.patience = clamp(S.patience - 4, 0, 100);
          updateHUD();
          ticker(`<b>BRAT KRONIKARZ:</b> ${pick(w.lines)}`);
          if (S.patience <= 0) return endGame('out');
        }
      }
    }

    // hazardy
    hazardTimer -= dt;
    if (hazardTimer <= 0 && S.step !== 'stairs') { hazardTimer = rnd(3.4, 6.4); spawnHazard(); }
    for (const h of hazards) {
      h.life -= dt; h.spin += dt * 6;
      const nx = h.x + h.vx * dt, ny = h.y + h.vy * dt;
      if (blocked(nx, h.y, h.r)) h.vx *= -1; else h.x = nx;
      if (blocked(h.x, ny, h.r)) h.vy *= -1; else h.y = ny;
      if (dist(h.x, h.y, player.x, player.y) < h.r + player.r + 2) {
        h.life = 0;
        losePatience(12, pick(HAZARD_WORDS));
        burst(h.x, h.y, '#c9b38a');
      }
    }
    hazards = hazards.filter((h) => h.life > 0);

    // historie w tle
    storyTimer -= dt;
    if (storyTimer <= 0) { storyTimer = rnd(6, 11); ambientStory(); }

    // gawęda Mówcy: cierpliwość spada, potem przechodzimy do świątyni
    if (S.step === 'speech') {
      S.patience = clamp(S.patience - dt * 0.85, 0, 100);
      updateHUD();
      S.speechT -= dt;
      if (S.patience <= 0) return endGame('out');
      if (S.speechT <= 0) {
        S.step = 'temple';
        S.seated = false; S.seatedChair = false;
        sfx('bell');
        toast('DZIĘKUJEMY', 'gold');
        say('mistrz', 'Dziękujemy Bratu Mówcy. Przechodzimy do świątyni.');
        ticker('<b>MISTRZ:</b> Świątynia na końcu sali. Brat zajmie swoje miejsce przy ołtarzu.');
        setMission('Przejdź do świątyni na końcu sali i stań na miejscu');
      }
    }

    // minigra młotka
    if (minigame && !minigame.done) {
      minigame.pos += minigame.dir * minigame.speed * dt;
      if (minigame.pos > 1) { minigame.pos = 1; minigame.dir = -1; }
      if (minigame.pos < 0) { minigame.pos = 0; minigame.dir = 1; }
      $('mgMarker').style.left = (minigame.pos * 100) + '%';
    }

    // przekroczenie progu = wejście do loży
    if (S.step === 'stairs' && player.y < 862) {
      S.step = 'hall';
      sfx('bell');
      toast('JESTEŚ W LOŻY', 'good');
      ticker('<b>PRZEDSIONEK:</b> Schody w dół, drzwi ciężkie, zapach kawy i protokołu.');
      setMission('Wpisz się do księgi gości w przedsionku');
      say('kandydat', 'Proszę się wpisać. Potem szatnia po lewej.');
    }

    // wyjście po schodach na górę
    if (player.y > 1140) {
      if (S.step === 'leave') endGame('win');
      else if (S.step !== 'stairs') endGame('left');
    }

    // cząstki
    for (const p of particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; p.life -= dt;
    }
    particles = particles.filter((p) => p.life > 0);

    // kurz w świetle i dym świec
    dustT -= dt;
    if (dustT <= 0) {
      dustT = 0.5;
      motes.push({ x: rnd(430, 1110), y: rnd(430, 670), vx: rnd(-5, 5), vy: rnd(-9, -2), life: 4.2, max: 4.2, r: 1.6, c: 'rgba(255,226,180,0.28)' });
    }
    steamT -= dt;
    if (steamT <= 0) {
      steamT = 0.6;
      motes.push({ x: rnd(700, 830), y: rnd(150, 200), vx: rnd(-6, 6), vy: rnd(-22, -12), life: 2.2, max: 2.2, r: 2.6, c: 'rgba(255,214,150,0.24)' });
    }
    for (const m of motes) { m.x += m.vx * dt; m.y += m.vy * dt; m.life -= dt; }
    motes = motes.filter((m) => m.life > 0);

    for (const n of npcs) n.walk = (n.walk || 0) + Math.hypot(n.x - (n._px ?? n.x), n.y - (n._py ?? n.y)) * 1.05;
    if (shake > 0) shake = Math.max(0, shake - dt * 40);
    if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) $('toast').classList.remove('show'); }
    if (tickerTimer > 0) { tickerTimer -= dt; if (tickerTimer <= 0) $('ticker').classList.remove('show'); }

    // akcje
    if (just['KeyE'] || just['Space']) {
      if (minigame && !minigame.done) snip();
      else {
        const z = interactZone();
        if (z) { sfx('ui'); doInteract(z); }
      }
    }
    for (const k in just) delete just[k];
  }

  function burst(x, y, color) {
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * Math.PI * 2, s = rnd(40, 160);
      particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: rnd(0.3, 0.7), color });
    }
  }

  // ---------- 14. RYSOWANIE ----------
  function resize() {
    postCanvas = null; postKey = '';
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    viewW = r.width; viewH = r.height;
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    const hb = document.querySelector('.hud-bar');
    hudBarH = hb ? Math.max(54, viewH - hb.getBoundingClientRect().top) : 72;
  }

  function camTarget() {
    const pad = 24;
    const bar = hudBarH + 8;
    const fit = Math.min((viewW - pad * 2) / VIEWBOX.w, (viewH - bar - pad) / VIEWBOX.h);
    const wide = fit >= 0.5;
    const zoom = wide
      ? clamp(fit, 0.5, 1.7)
      : clamp(Math.min(viewW / 620, viewH / 660), 0.55, 1.25);
    return { zoom, wide, bar };
  }

  function updateCamera(dt) {
    if (cam.forced) return;
    const { zoom, wide, bar } = camTarget();
    cam.zoom = lerp(cam.zoom, zoom, 1 - Math.pow(0.001, dt));
    const halfW = viewW / (2 * cam.zoom), halfH = viewH / (2 * cam.zoom);
    let tx, ty;
    if (wide) {
      // cały lokal w kadrze, wyśrodkowany nad paskiem HUD
      tx = VIEWBOX.x + VIEWBOX.w / 2;
      ty = VIEWBOX.y + VIEWBOX.h / 2 + (bar / 2) / cam.zoom;
    } else {
      tx = clamp(player.x, halfW, W - halfW);
      ty = clamp(player.y - 20, halfH, H - halfH);
    }
    if (W < viewW / cam.zoom) tx = W / 2;
    if (H < viewH / cam.zoom) ty = H / 2;
    cam.x = lerp(cam.x, tx, 1 - Math.pow(0.0015, dt));
    cam.y = lerp(cam.y, ty, 1 - Math.pow(0.0015, dt));
  }

  function worldToScreen(x, y) {
    return { x: (x - cam.x) * cam.zoom + viewW / 2, y: (y - cam.y) * cam.zoom + viewH / 2 };
  }

  // ---------- WARIANTY PODŁÓG (klawisz F) ----------
  const FLOOR_PRESETS = [
    { id: 'loza',   name: 'Loża Atanor — ciepłe światło' },
    { id: 'ciemna', name: 'Loża nocą — przygaszone światło' },
    { id: 'jasna',  name: 'Loża w dzień — jaśniejsza' },
  ];
  let FLOOR_PRESET = 0;
  try {
    const saved = parseInt(localStorage.getItem('atanor.floor2'), 10);
    if (saved >= 0 && saved < FLOOR_PRESETS.length) FLOOR_PRESET = saved;
  } catch (e) {}

  function setFloorPreset(n) {
    FLOOR_PRESET = ((n % FLOOR_PRESETS.length) + FLOOR_PRESETS.length) % FLOOR_PRESETS.length;
    try { localStorage.setItem('atanor.floor2', String(FLOOR_PRESET)); } catch (e) {}
    bgDirty = true;
    if (typeof toast === 'function') toast('Podłoga: ' + FLOOR_PRESETS[FLOOR_PRESET].name);
    return FLOOR_PRESETS[FLOOR_PRESET];
  }
  function nextFloorPreset() { return setFloorPreset(FLOOR_PRESET + 1); }

  // deski: kierunek 'h' = wzdłuż sali, 'v' = w poprzek
  function plankFloor(x, y, w, h, base, tones, seam, plankH, plankLen, dir, grain) {
    ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
    const step = plankH, len = plankLen;
    if (dir === 'h') {
      let row = 0;
      for (let py = y; py < y + h; py += step, row++) {
        for (let px = x - (row % 3) * (len * 0.28); px < x + w; px += len) {
          const k = (row + Math.abs(px / len | 0)) % tones.length;
          ctx.fillStyle = tones[k];
          ctx.fillRect(px, py, len - 1, step - 1);
          ctx.strokeStyle = seam; ctx.lineWidth = 1;
          ctx.strokeRect(px + 0.5, py + 0.5, len - 1, step - 1);
          if (grain) {
            ctx.fillStyle = grain; ctx.fillRect(px + 3, py + 3, len - 8, 1.6);
            ctx.fillStyle = 'rgba(0,0,0,0.10)';
            ctx.fillRect(px + 6, py + step * 0.55, len - 16, 1);
          }
        }
      }
    } else {
      let col = 0;
      for (let px = x; px < x + w; px += step, col++) {
        for (let py = y - (col % 3) * (len * 0.28); py < y + h; py += len) {
          const k = (col + Math.abs(py / len | 0)) % tones.length;
          ctx.fillStyle = tones[k];
          ctx.fillRect(px, py, step - 1, len - 1);
          ctx.strokeStyle = seam; ctx.lineWidth = 1;
          ctx.strokeRect(px + 0.5, py + 0.5, step - 1, len - 1);
          if (grain) { ctx.fillStyle = grain; ctx.fillRect(px + 3, py + 3, 1.6, len - 8); }
        }
      }
    }
  }

  function tileFloor(x, y, w, h, t, a, b, seam, jitter, ax0, ay0) {
    const ox = ax0 === undefined ? x : ax0, oy = ay0 === undefined ? y : ay0;
    const py0 = oy + Math.floor((y - oy) / t) * t, px0 = ox + Math.floor((x - ox) / t) * t;
    ctx.fillStyle = a; ctx.fillRect(x, y, w, h);
    for (let py = py0; py < y + h; py += t) {
      for (let px = px0; px < x + w; px += t) {
        const k = (((Math.round((px - ox) / t) + Math.round((py - oy) / t)) % 2) + 2) % 2 ? b : a;
        ctx.fillStyle = k;
        ctx.fillRect(px + 0.5, py + 0.5, t - 1, t - 1);
        if (jitter) {
          ctx.fillStyle = 'rgba(255,255,255,' + jitter + ')';
          ctx.fillRect(px + 2, py + 2, t - 5, 2);
        }
      }
    }
    if (seam) {
      ctx.strokeStyle = seam; ctx.lineWidth = 1;
      for (let py = py0; py < y + h; py += t) { ctx.beginPath(); ctx.moveTo(x, py + 0.5); ctx.lineTo(x + w, py + 0.5); ctx.stroke(); }
      for (let px = px0; px < x + w; px += t) { ctx.beginPath(); ctx.moveTo(px + 0.5, y); ctx.lineTo(px + 0.5, y + h); ctx.stroke(); }
    }
  }

  function concreteFloor(x, y, w, h, base, joints) {
    ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
    // tlenkowe plamy i smugi mikrocementu
    for (let i = 0; i < 26; i++) {
      const cx = x + ((i * 137) % (w - 20)) + 10, cy = y + ((i * 89) % (h - 20)) + 10;
      const g = ctx.createRadialGradient(cx, cy, 3, cx, cy, 40 + (i % 5) * 12);
      g.addColorStop(0, i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 52 + (i % 5) * 12, 0, 7); ctx.fill();
    }
    if (joints) {
      ctx.strokeStyle = 'rgba(58,54,48,0.55)'; ctx.lineWidth = 1.6;
      for (let py = y; py < y + h; py += joints) { ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x + w, py); ctx.stroke(); }
      for (let px = x; px < x + w; px += joints) { ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px, y + h); ctx.stroke(); }
    }
  }

  function floorPattern(room) {
    const { x, y, w, h, floor } = room;
    const preset = FLOOR_PRESETS[FLOOR_PRESET].id;
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    if (floor === 'temple') {
      // czarno-biały marmur w szachownicę, szlifowany
      tileFloor(x, y, w, h, 46, '#dcd8ce', '#22232a', null, 0.06, x, y);
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, 'rgba(255,255,255,0.10)');
      g.addColorStop(0.4, 'rgba(0,0,0,0.06)');
      g.addColorStop(1, 'rgba(0,0,0,0.34)');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      // pas biegnący wzdłuż osi świątyni
      ctx.fillStyle = 'rgba(201,162,74,0.20)';
      ctx.fillRect(x + w / 2 - 78, y, 156, h);
      ctx.fillStyle = 'rgba(201,162,74,0.45)';
      ctx.fillRect(x + w / 2 - 80, y, 3, h);
      ctx.fillRect(x + w / 2 + 77, y, 3, h);
    } else if (floor === 'agapa') {
      // ciemny orzech, szerokie deski
      plankFloor(x, y, w, h, '#5d4736', ['#6b5240', '#523e2f', '#634b39', '#49372a'], 'rgba(20,14,10,0.62)', 26, 168, 'h', 'rgba(255,214,160,0.06)');
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, 'rgba(0,0,0,0.34)'); g.addColorStop(0.5, 'rgba(0,0,0,0.06)'); g.addColorStop(1, 'rgba(0,0,0,0.3)');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    } else if (floor === 'tile') {
      // szatnia: szary kamień
      tileFloor(x, y, w, h, 34, '#8e8b84', '#7f7c76', 'rgba(30,28,26,0.5)', 0.05, x, y);
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, 'rgba(0,0,0,0.34)'); g.addColorStop(1, 'rgba(0,0,0,0.16)');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    } else {
      // przedsionek: kremowo-grafitowa szachownica z mosiężną bordiurą
      tileFloor(x, y, w, h, 44, '#d6cdb8', '#2b2c33', null, 0.08, x, y);
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, 'rgba(0,0,0,0.34)'); g.addColorStop(0.4, 'rgba(0,0,0,0.05)'); g.addColorStop(1, 'rgba(0,0,0,0.26)');
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = 'rgba(201,162,74,0.5)'; ctx.lineWidth = 3;
      ctx.strokeRect(x + 22, y + 22, w - 44, h - 44);
    }
    if (preset === 'ciemna') {
      ctx.fillStyle = 'rgba(4,4,8,0.35)'; ctx.fillRect(x, y, w, h);
    } else if (preset === 'jasna') {
      ctx.fillStyle = 'rgba(255,226,180,0.10)'; ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
  }

  function lightPool(x, y, r, a) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, `rgba(255,214,150,${a})`);
    g.addColorStop(0.55, `rgba(255,200,130,${a * 0.35})`);
    g.addColorStop(1, 'rgba(255,190,120,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }

  function roomShadow(r) {
    const d = 34;
    let g = ctx.createLinearGradient(r.x, r.y, r.x, r.y + d);
    g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, d);
    g = ctx.createLinearGradient(r.x, r.y, r.x + d, r.y);
    g.addColorStop(0, 'rgba(0,0,0,0.46)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(r.x, r.y, d, r.h);
  }

  const IMG = {};
  let bgCanvas = null, bgCtx = null, bgDirty = true;
  for (const [k, src] of [['green', 'assets/logo-green.png'], ['white', 'assets/logo-white.png'], ['mark', 'assets/mark.png']]) {
    const im = new Image();
    im.onload = () => { bgDirty = true; };
    im.src = src;
    IMG[k] = im;
  }
  // statyczny świat pieczony raz do bufora — detale nie kosztują klatek
  function bakeWorld() {
    if (!bgCanvas) {
      bgCanvas = document.createElement('canvas');
      bgCanvas.width = W;
      bgCanvas.height = H;
      bgCtx = bgCanvas.getContext('2d');
    }
    const prev = ctx;
    ctx = bgCtx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    drawWorld();
    ctx = prev;
    bgDirty = false;
  }
  function drawImg(key, x, y, w, h) {
    const im = IMG[key];
    if (!im || !im.complete || !im.naturalWidth) return false;
    ctx.drawImage(im, x, y, w, h);
    return true;
  }

  function drawWall(w) {
    ctx.save();
    ctx.beginPath(); ctx.rect(w.x, w.y, w.w, w.h); ctx.clip();
    // cegła piwniczna pod ciemnym tynkiem
    ctx.fillStyle = '#2b2320';
    ctx.fillRect(w.x, w.y, w.w, w.h);
    const bh = 8, bw = 22;
    let row = 0;
    for (let py = w.y - bh; py < w.y + w.h + bh; py += bh) {
      const off = (row++ % 2) * (bw / 2);
      for (let px = w.x - bw; px < w.x + w.w + bw; px += bw) {
        const t = ((px * 7 + py * 13) % 11) / 11;
        ctx.fillStyle = t > 0.72 ? 'rgba(108,72,58,0.55)' : t > 0.4 ? 'rgba(86,58,48,0.5)' : 'rgba(66,44,38,0.5)';
        ctx.fillRect(px + off + 1, py + 1, bw - 2, bh - 2);
      }
    }
    // zaprawa
    ctx.strokeStyle = 'rgba(24,18,16,0.55)'; ctx.lineWidth = 1;
    for (let py = w.y; py < w.y + w.h; py += bh) { ctx.beginPath(); ctx.moveTo(w.x, py); ctx.lineTo(w.x + w.w, py); ctx.stroke(); }
    // cień w głąb i mosiężny profil
    if (w.w > w.h) {
      const g = ctx.createLinearGradient(w.x, w.y, w.x, w.y + w.h);
      g.addColorStop(0, 'rgba(0,0,0,0.34)'); g.addColorStop(0.5, 'rgba(0,0,0,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0.5)');
      ctx.fillStyle = g; ctx.fillRect(w.x, w.y, w.w, w.h);
    } else {
      const g = ctx.createLinearGradient(w.x, w.y, w.x + w.w, w.y);
      g.addColorStop(0, 'rgba(0,0,0,0.36)'); g.addColorStop(0.5, 'rgba(0,0,0,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0.5)');
      ctx.fillStyle = g; ctx.fillRect(w.x, w.y, w.w, w.h);
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(201,162,74,0.42)';
    if (w.w > w.h) ctx.fillRect(w.x, w.y + w.h - 2, w.w, 2);
    else ctx.fillRect(w.x + w.w - 2, w.y, 2, w.h);
  }

  function drawStairs() {
    const sx0 = 876, sx1 = 1028, sy0 = 894, sy1 = 1146;
    const steps = 10, sh = (sy1 - sy0) / steps;
    // szyb schodowy
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(sx0 - 12, sy0 - 6, (sx1 - sx0) + 24, (sy1 - sy0) + 20);
    for (let i = 0; i < steps; i++) {
      const y = sy0 + i * sh;
      const k = i / steps;
      const g = ctx.createLinearGradient(0, y, 0, y + sh);
      g.addColorStop(0, `rgba(${88 - k * 38},${80 - k * 34},${70 - k * 30},1)`);
      g.addColorStop(0.72, `rgba(${64 - k * 28},${58 - k * 26},${50 - k * 22},1)`);
      g.addColorStop(1, `rgba(${30 - k * 12},${27 - k * 10},${24 - k * 9},1)`);
      ctx.fillStyle = g;
      ctx.fillRect(sx0, y, sx1 - sx0, sh);
      // krawędź stopnia
      ctx.fillStyle = 'rgba(255,226,180,0.16)';
      ctx.fillRect(sx0, y, sx1 - sx0, 2);
      // przetarcie na środku
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(sx0 + 24, y + sh * 0.45, (sx1 - sx0) - 48, sh * 0.4);
    }
    // kafelki na podeście
    ctx.fillStyle = 'rgba(255,214,150,0.05)';
    ctx.fillRect(sx0, sy0, sx1 - sx0, 10);
    // strzałka w górę
    ctx.fillStyle = 'rgba(201,162,74,0.5)';
    ctx.beginPath();
    ctx.moveTo((sx0 + sx1) / 2, sy0 + (sy1 - sy0) * 0.62);
    ctx.lineTo((sx0 + sx1) / 2 - 13, sy0 + (sy1 - sy0) * 0.72);
    ctx.lineTo((sx0 + sx1) / 2 + 13, sy0 + (sy1 - sy0) * 0.72);
    ctx.fill();
  }

  function drawWorld() {
    // ---------- piwnica wokół loży ----------
    ctx.fillStyle = '#0e0c0a'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) {
      const x = (i * 137) % W, y = (i * 311) % H;
      ctx.fillStyle = i % 3 ? 'rgba(255,255,255,0.012)' : 'rgba(0,0,0,0.35)';
      ctx.fillRect(x, y, 2, 2);
    }
    // korytarz piwniczny po bokach
    ctx.fillStyle = 'rgba(58,48,40,0.20)';
    ctx.fillRect(60, 120, 160, 700);
    ctx.fillRect(W - 220, 120, 160, 700);

    drawStairs();

    // ---------- budynek ----------
    ctx.fillStyle = 'rgba(0,0,0,0.66)';
    ctx.fillRect(BUILD.x - 10, BUILD.y - 8, BUILD.w + 20, BUILD.h + 34);
    Object.values(ROOMS).forEach(floorPattern);

    // ciepłe światło punktowe
    for (const [lx, ly] of [[776, 240], [640, 300], [920, 300], [430, 330], [1050, 330], [520, 560], [776, 560], [1050, 560], [340, 780], [700, 800], [1000, 760], [1160, 790]]) {
      lightPool(lx, ly, 112, 0.13);
    }
    for (const r of Object.values(ROOMS)) roomShadow(r);

    for (const w of WALLS) drawWall(w);

    // drewniana listwa przypodłogowa
    for (const w of WALLS) {
      if (w.w > w.h) {
        ctx.fillStyle = 'rgba(58,38,22,0.85)';
        ctx.fillRect(w.x, w.y + w.h, w.w, 5);
        ctx.fillStyle = 'rgba(201,162,74,0.35)';
        ctx.fillRect(w.x, w.y + w.h + 5, w.w, 1);
      } else {
        ctx.fillStyle = 'rgba(58,38,22,0.85)';
        ctx.fillRect(w.x + w.w, w.y, 5, w.h);
        ctx.fillStyle = 'rgba(201,162,74,0.35)';
        ctx.fillRect(w.x + w.w + 5, w.y, 1, w.h);
      }
    }

    // przejścia i drzwi
    for (const d of DOORS) {
      ctx.fillStyle = 'rgba(20,16,12,0.7)'; ctx.fillRect(d.x, d.y, d.w, d.h);
      if (d.axis === 'v') {
        ctx.fillStyle = 'rgba(201,162,74,0.8)';
        ctx.fillRect(d.x - 2, d.y, 3, d.h);
        ctx.fillRect(d.x + d.w - 1, d.y, 3, d.h);
        ctx.fillStyle = 'rgba(255,226,180,0.16)'; ctx.fillRect(d.x + d.w / 2 - 1, d.y + 4, 2, d.h - 8);
      } else {
        ctx.fillStyle = 'rgba(201,162,74,0.8)';
        ctx.fillRect(d.x, d.y - 2, d.w, 3);
        ctx.fillRect(d.x, d.y + d.h - 1, d.w, 3);
        ctx.fillStyle = 'rgba(255,226,180,0.16)'; ctx.fillRect(d.x + 4, d.y + d.h / 2 - 1, d.w - 8, 2);
      }
      if (d.main) {
        // mosiężna klamka i przedsionek
        ctx.fillStyle = 'rgba(255,226,180,0.10)'; ctx.fillRect(d.x + 4, d.y + 3, d.w - 8, d.h - 6);
      }
    }

    for (const f of FURN) drawFurn(f);

    // godło na posadzce świątyni
    ctx.save();
    ctx.globalAlpha = 0.16;
    drawCompassEmblem(776, 340, 44);
    ctx.restore();
  }

  function drawCompassEmblem(cx, cy, r) {
    ctx.strokeStyle = C.gold; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - r * 0.62, cy + r * 0.52); ctx.lineTo(cx, cy - r * 0.86); ctx.lineTo(cx + r * 0.62, cy + r * 0.52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - r * 0.5, cy - r * 0.28); ctx.lineTo(cx + r * 0.5, cy - r * 0.28); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy - r * 0.86, 2.6, 0, 7); ctx.fillStyle = C.gold; ctx.fill();
  }

  const glowCache = {};
  function makeGlow(r, g, b) {
    const key = r + '_' + g + '_' + b;
    if (glowCache[key]) return glowCache[key];
    const c = document.createElement('canvas');
    c.width = c.height = 192;
    const x = c.getContext('2d');
    const gr = x.createRadialGradient(96, 96, 3, 96, 96, 95);
    gr.addColorStop(0, `rgba(${r},${g},${b},1)`);
    gr.addColorStop(0.3, `rgba(${r},${g},${b},0.42)`);
    gr.addColorStop(0.65, `rgba(${r},${g},${b},0.13)`);
    gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, 192, 192);
    glowCache[key] = c;
    return c;
  }
  const WARM = [255, 196, 120], GREENL = [56, 224, 138], CYANL = [130, 195, 255], TELL = [150, 190, 235];

  function drawLights() {
    const t = S.time || 0;
    const flick = 0.82 + Math.sin(t * 7.3) * 0.06 + Math.sin(t * 19) * 0.04;
    const lights = [
      [776, 224, 150, WARM, 0.42 * flick],
      [700, 200, 92, WARM, 0.34 * flick],
      [818, 200, 92, WARM, 0.34 * flick],
      [776, 322, 110, [255, 210, 150], 0.14],
      [520, 560, 150, WARM, 0.31 * flick],
      [776, 560, 170, WARM, 0.34 * flick],
      [1030, 560, 150, WARM, 0.31 * flick],
      [340, 790, 120, WARM, 0.31 * flick],
      [700, 800, 130, WARM, 0.28],
      [1000, 770, 130, WARM, 0.26],
      [1170, 790, 110, [255, 220, 170], 0.26],
      [952, 960, 200, [255, 226, 180], 0.18],
    ];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [lx, ly, r, col, a] of lights) {
      const g = makeGlow(col[0], col[1], col[2]);
      ctx.globalAlpha = a;
      ctx.drawImage(g, lx - r, ly - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function drawFurn(f) {
    const { x, y, w, h } = f;
    const cx = x + w / 2, cy = y + h / 2;
    switch (f.t) {
      case 'carpet': {
        // dywan przed ołtarzem
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, '#6c1d22'); g.addColorStop(0.5, '#8a2630'); g.addColorStop(1, '#5c1920');
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 2, y + 3, w, h);
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = 'rgba(201,162,74,0.72)'; ctx.lineWidth = 3;
        ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
        ctx.strokeStyle = 'rgba(201,162,74,0.32)'; ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);
        // frędzle
        ctx.strokeStyle = 'rgba(230,214,180,0.5)'; ctx.lineWidth = 1.5;
        for (let i = 0; i < w - 8; i += 6) {
          ctx.beginPath(); ctx.moveTo(x + 4 + i, y); ctx.lineTo(x + 4 + i, y - 4); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x + 4 + i, y + h); ctx.lineTo(x + 4 + i, y + h + 4); ctx.stroke();
        }
        break;
      }
      case 'altar': {
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + 3, y + 4, w, h);
        // korpus
        const g = ctx.createLinearGradient(0, y, 0, y + h);
        g.addColorStop(0, '#4a3423'); g.addColorStop(0.6, '#3a281b'); g.addColorStop(1, '#241810');
        ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
        // biały obrus
        ctx.fillStyle = 'rgba(240,236,224,0.94)';
        ctx.fillRect(x + 6, y + 4, w - 12, h * 0.52);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fillRect(x + 6, y + 4, w - 12, 2);
        // złota borta
        ctx.strokeStyle = 'rgba(201,162,74,0.9)'; ctx.lineWidth = 2;
        ctx.strokeRect(x + 6, y + 4, w - 12, h * 0.52);
        // front z godłem
        ctx.fillStyle = 'rgba(201,162,74,0.5)';
        ctx.fillRect(x + 6, y + h - 6, w - 12, 2);
        ctx.save(); ctx.globalAlpha = 0.5; drawCompassEmblem(cx, y + h * 0.76, 14); ctx.restore();
        break;
      }
      case 'gavel': {
        // młotek na podstawce
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 2, y + 9, w - 4, 5);
        ctx.fillStyle = '#2a1b12'; roundRect(x + 2, y + 7, w - 4, 5, 1.5); ctx.fill();
        ctx.fillStyle = '#7a5230'; roundRect(x + 6, y + 1, w - 18, 4, 1.6); ctx.fill();
        ctx.fillStyle = '#5b3a20'; roundRect(x + w - 14, y - 1, 12, 9, 2.4); ctx.fill();
        ctx.fillStyle = 'rgba(255,226,180,0.35)'; roundRect(x + w - 12, y + 0.5, 8, 2, 1); ctx.fill();
        break;
      }
      case 'candles': {
        for (const ox of [0, w * 0.62]) {
          const bx = x + ox + 6;
          ctx.fillStyle = 'rgba(0,0,0,0.4)';
          ctx.beginPath(); ctx.ellipse(bx, y + h, 6, 2.4, 0, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(201,162,74,0.9)';
          ctx.beginPath(); ctx.ellipse(bx, y + h - 1, 5.4, 2.2, 0, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(230,224,208,0.95)';
          ctx.fillRect(bx - 2, y + 2, 4, h - 3);
          ctx.fillStyle = 'rgba(255,226,160,0.95)';
          ctx.beginPath(); ctx.ellipse(bx, y - 0.5, 2.2, 3.6, 0, 0, 7); ctx.fill();
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5;
          const g = makeGlow(255, 200, 120);
          ctx.drawImage(g, bx - 22, y - 24, 44, 44);
          ctx.restore();
        }
        break;
      }
      case 'throne': {
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + 3, y + 5, w, h);
        // oparcie
        const g = ctx.createLinearGradient(0, y, 0, y + h);
        g.addColorStop(0, '#7c2028'); g.addColorStop(1, '#4d1219');
        ctx.fillStyle = g; roundRect(x + 8, y, w - 16, h - 8, 6); ctx.fill();
        ctx.strokeStyle = 'rgba(201,162,74,0.9)'; ctx.lineWidth = 2.5;
        roundRect(x + 8, y, w - 16, h - 8, 6); ctx.stroke();
        // guziki
        ctx.fillStyle = 'rgba(201,162,74,0.6)';
        for (let i = 1; i < 4; i++) for (let j = 0; j < 2; j++) {
          ctx.beginPath(); ctx.arc(x + 8 + (w - 16) * i / 4, y + 8 + (h - 26) * j, 1.6, 0, 7); ctx.fill();
        }
        // siedzisko i poręcze
        ctx.fillStyle = '#2a1b12';
        roundRect(x + 2, y + h - 16, w - 4, 12, 4); ctx.fill();
        ctx.fillStyle = 'rgba(201,162,74,0.8)';
        ctx.fillRect(x + 2, y + h - 8, 6, 6); ctx.fillRect(x + w - 8, y + h - 8, 6, 6);
        break;
      }
      case 'column': {
        // kolumna: podstawa i trzon
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.beginPath(); ctx.ellipse(cx, cy + 5, w / 2, h / 2.2, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#cfc9bb';
        roundRect(x, y + h - 8, w, 10, 2); ctx.fill();
        const g = ctx.createRadialGradient(cx - 5, cy - 6, 2, cx, cy, w * 0.46);
        g.addColorStop(0, '#f2eee4'); g.addColorStop(0.55, '#d8d2c4'); g.addColorStop(1, '#a9a294');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cx, cy - 2, w * 0.36, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(201,162,74,0.85)';
        roundRect(x + 2, y + 2, w - 4, 5, 2); ctx.fill();
        break;
      }
      case 'board': {
        // tablica na sztaludze
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 6, y + 8, w, h);
        ctx.fillStyle = '#2c1d13'; roundRect(x, y, w, h, 4); ctx.fill();
        ctx.fillStyle = 'rgba(232,222,198,0.92)'; ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
        ctx.strokeStyle = 'rgba(120,96,60,0.5)'; ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + 22, y + h - 22); ctx.lineTo(x + w / 2, y + 26); ctx.lineTo(x + w - 22, y + h - 22);
        ctx.moveTo(x + 34, y + h - 40); ctx.lineTo(x + w - 34, y + h - 40);
        ctx.stroke();
        ctx.beginPath(); ctx.arc(x + w / 2, y + 26, 2.2, 0, 7); ctx.fillStyle = 'rgba(120,96,60,0.8)'; ctx.fill();
        // nóżki
        ctx.strokeStyle = '#3a2718'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(x + 14, y + h); ctx.lineTo(x + 6, y + h + 12); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + w - 14, y + h); ctx.lineTo(x + w - 6, y + h + 12); ctx.stroke();
        break;
      }
      case 'pew': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 2, y + 4, w, h);
        ctx.fillStyle = '#4a3423'; roundRect(x, y + 4, w, h - 4, 3); ctx.fill();
        ctx.fillStyle = '#63452e'; roundRect(x, y, w, 7, 3); ctx.fill();
        ctx.fillStyle = 'rgba(255,214,160,0.14)'; ctx.fillRect(x + 2, y + 1, w - 4, 2);
        break;
      }
      case 'place': {
        // miejsce brata przy ołtarzu
        ctx.strokeStyle = 'rgba(201,162,74,0.55)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, cy, 22, 0, 7); ctx.stroke();
        ctx.save(); ctx.globalAlpha = 0.5; drawCompassEmblem(cx, cy, 15); ctx.restore();
        ctx.fillStyle = 'rgba(201,162,74,0.20)';
        ctx.beginPath(); ctx.arc(cx, cy, 22, 0, 7); ctx.fill();
        break;
      }
      case 'sconce': {
        ctx.fillStyle = 'rgba(201,162,74,0.9)'; ctx.fillRect(x, y, w, h);
        ctx.fillStyle = 'rgba(255,214,150,0.95)';
        ctx.beginPath(); ctx.ellipse(cx, y - 3, 3.2, 5, 0, 0, 7); ctx.fill();
        break;
      }
      case 'longtable': {
        // stół agapy
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + 4, y + 7, w, h);
        const g = ctx.createLinearGradient(0, y, 0, y + h);
        g.addColorStop(0, '#e8e2d4'); g.addColorStop(0.5, '#d9d2c2'); g.addColorStop(1, '#b9b1a0');
        ctx.fillStyle = g; roundRect(x, y, w, h, 5); ctx.fill();
        // cień pod blatem
        ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(x + 6, y + h - 6, w - 12, 5);
        // bieżnik
        ctx.fillStyle = 'rgba(140,38,48,0.55)';
        ctx.fillRect(x + 16, cy - 12, w - 32, 24);
        ctx.strokeStyle = 'rgba(201,162,74,0.6)'; ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 16, cy - 12, w - 32, 24);
        // nakrycia: talerze i kieliszki
        for (let i = 0; i < 6; i++) {
          const px = x + 52 + i * 106;
          for (const py of [y + 26, y + h - 26]) {
            ctx.fillStyle = 'rgba(246,244,238,0.95)';
            ctx.beginPath(); ctx.arc(px, py, 12, 0, 7); ctx.fill();
            ctx.strokeStyle = 'rgba(201,162,74,0.5)'; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.arc(px, py, 12, 0, 7); ctx.stroke();
            ctx.beginPath(); ctx.arc(px, py, 7, 0, 7); ctx.stroke();
            ctx.fillStyle = 'rgba(255,226,180,0.5)';
            ctx.beginPath(); ctx.arc(px + 17, py - 8, 3.2, 0, 7); ctx.fill();
            ctx.fillStyle = 'rgba(220,230,240,0.28)';
            ctx.fillRect(px - 22, py - 2, 8, 3);
          }
        }
        // świeczniki na stole
        for (const px of [x + 250, x + 410]) {
          ctx.fillStyle = 'rgba(201,162,74,0.9)';
          ctx.beginPath(); ctx.arc(px, cy, 6, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(240,236,224,0.95)';
          ctx.fillRect(px - 2, cy - 12, 4, 12);
          ctx.fillStyle = 'rgba(255,226,160,0.95)';
          ctx.beginPath(); ctx.ellipse(px, cy - 15, 2.2, 3.6, 0, 0, 7); ctx.fill();
        }
        break;
      }
      case 'dchair': {
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x + 2, y + 4, w, h);
        // oparcie
        ctx.fillStyle = '#4a3423'; roundRect(x + 2, y, w - 4, 12, 3); ctx.fill();
        // siedzisko
        const g = ctx.createLinearGradient(0, y + 12, 0, y + h);
        g.addColorStop(0, '#7c2028'); g.addColorStop(1, '#4d1219');
        ctx.fillStyle = g; roundRect(x + 4, y + 12, w - 8, h - 12, 4); ctx.fill();
        ctx.strokeStyle = 'rgba(201,162,74,0.55)'; ctx.lineWidth = 1.4;
        roundRect(x + 4, y + 12, w - 8, h - 12, 4); ctx.stroke();
        ctx.fillStyle = 'rgba(255,214,160,0.12)'; ctx.fillRect(x + 6, y + 14, w - 12, 2);
        break;
      }
      case 'sideboard': {
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + 3, y + 4, w, h);
        ctx.fillStyle = '#3a2718'; roundRect(x, y, w, h, 3); ctx.fill();
        ctx.fillStyle = 'rgba(255,214,160,0.12)'; ctx.fillRect(x + 2, y + 1, w - 4, 3);
        // butelki i szklanki
        for (let i = 0; i < 4; i++) {
          const bx = x + 16 + i * 26;
          ctx.fillStyle = i % 2 ? 'rgba(60,90,60,0.9)' : 'rgba(90,40,44,0.9)';
          roundRect(bx, y - 12, 7, 14, 2); ctx.fill();
          ctx.fillStyle = 'rgba(240,236,224,0.7)'; ctx.fillRect(bx + 2, y - 16, 3, 5);
        }
        break;
      }
      case 'lockerrow': {
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + 2, y + 3, w, h);
        ctx.fillStyle = '#2f3a44'; roundRect(x, y, w, h, 3); ctx.fill();
        const n = 6, dh = h / n;
        for (let i = 0; i < n; i++) {
          const dy = y + i * dh;
          ctx.fillStyle = 'rgba(58,72,84,0.95)';
          ctx.fillRect(x + 2, dy + 2, w - 4, dh - 4);
          ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1;
          ctx.strokeRect(x + 2, dy + 2, w - 4, dh - 4);
          // szczeliny wentylacyjne
          ctx.fillStyle = 'rgba(0,0,0,0.34)';
          for (let k = 0; k < 3; k++) ctx.fillRect(x + 6, dy + 6 + k * 3, w - 12, 1.2);
          // uchwyt
          ctx.fillStyle = 'rgba(201,162,74,0.9)';
          ctx.fillRect(x + w - 8, dy + dh / 2 - 4, 3, 8);
          // numer
          ctx.fillStyle = 'rgba(240,236,224,0.5)';
          ctx.font = '700 7px Archivo, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.fillText(String(i + 1), x + 6, dy + dh - 8);
        }
        break;
      }
      case 'lockerbank': {
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + 2, y + 3, w, h);
        ctx.fillStyle = '#2f3a44'; roundRect(x, y, w, h - 2, 3); ctx.fill();
        const n = 8, dw = w / n;
        for (let i = 0; i < n; i++) {
          const dx = x + i * dw;
          ctx.fillStyle = 'rgba(58,72,84,0.95)';
          ctx.fillRect(dx + 2, y + 2, dw - 4, h - 6);
          ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1;
          ctx.strokeRect(dx + 2, y + 2, dw - 4, h - 6);
          ctx.fillStyle = 'rgba(201,162,74,0.9)';
          ctx.fillRect(dx + dw / 2 - 3, y + h - 9, 6, 2);
          ctx.fillStyle = 'rgba(240,236,224,0.45)';
          ctx.font = '700 6px Archivo, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(String(i + 7), dx + dw / 2, y + 9);
        }
        break;
      }
      case 'apron': {
        // fartuch na haku
        ctx.fillStyle = 'rgba(201,162,74,0.9)';
        ctx.beginPath(); ctx.arc(cx, y + 3, 2.6, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(240,238,230,0.95)';
        ctx.beginPath();
        ctx.moveTo(x + 6, y + 8); ctx.lineTo(x + w - 6, y + 8);
        ctx.lineTo(x + w - 10, y + h - 6); ctx.lineTo(x + 10, y + h - 6);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(180,176,164,0.9)'; ctx.lineWidth = 1.2; ctx.stroke();
        // sznurek
        ctx.strokeStyle = 'rgba(230,228,218,0.8)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(cx, y + 8); ctx.lineTo(cx, y + h - 6); ctx.stroke();
        // godło na fartuchu
        ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = '#8a7a5c';
        drawCompassEmblem(cx, y + h * 0.55, 9);
        ctx.restore();
        break;
      }
      case 'sign': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 2, y + 2, w, h);
        ctx.fillStyle = 'rgba(201,162,74,0.9)'; roundRect(x, y, w, h, 2); ctx.fill();
        ctx.fillStyle = 'rgba(20,16,12,0.9)';
        ctx.font = '700 9px Archivo, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(f.text || '', cx, cy + 1);
        break;
      }
      case 'book': {
        // księga gości na pulpicie
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + 3, y + 6, w, h);
        ctx.fillStyle = '#3a2718'; roundRect(x, y + h - 18, w, 16, 3); ctx.fill();
        ctx.fillStyle = 'rgba(240,236,224,0.96)';
        ctx.beginPath();
        ctx.moveTo(x + 6, y + 6); ctx.lineTo(cx - 1, y + 10); ctx.lineTo(cx - 1, y + h - 16); ctx.lineTo(x + 6, y + h - 20);
        ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x + w - 6, y + 6); ctx.lineTo(cx + 1, y + 10); ctx.lineTo(cx + 1, y + h - 16); ctx.lineTo(x + w - 6, y + h - 20);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(140,120,90,0.4)'; ctx.lineWidth = 0.8;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath(); ctx.moveTo(x + 10, y + 14 + i * 5); ctx.lineTo(cx - 4, y + 16 + i * 5); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(cx + 4, y + 16 + i * 5); ctx.lineTo(x + w - 10, y + 14 + i * 5); ctx.stroke();
        }
        // pióro
        ctx.fillStyle = 'rgba(230,228,218,0.9)';
        ctx.save(); ctx.translate(x + w - 12, y + h - 22); ctx.rotate(-0.4);
        ctx.fillRect(0, 0, 2, 16); ctx.restore();
        break;
      }
      case 'desk': {
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + 3, y + 5, w, h);
        ctx.fillStyle = '#3a2718'; roundRect(x, y, w, h - 10, 3); ctx.fill();
        ctx.fillStyle = 'rgba(255,214,160,0.14)'; ctx.fillRect(x + 2, y + 1, w - 4, 3);
        ctx.fillStyle = 'rgba(24,18,12,0.7)'; ctx.fillRect(x + 8, y + h - 16, w - 16, 8);
        break;
      }
      case 'bell': {
        ctx.fillStyle = 'rgba(201,162,74,0.95)';
        ctx.beginPath(); ctx.ellipse(cx, cy, 6, 5, 0, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,226,180,0.5)';
        ctx.beginPath(); ctx.arc(cx - 1.6, cy - 1.6, 2, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(90,64,24,0.9)';
        ctx.fillRect(cx - 1, cy - 8, 2, 3);
        break;
      }
      case 'phonebox': {
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + 2, y + 4, w, h);
        ctx.fillStyle = '#2f3a44'; roundRect(x, y, w, h - 4, 3); ctx.fill();
        ctx.fillStyle = 'rgba(10,10,12,0.7)'; ctx.fillRect(x + 6, y + 6, w - 12, h - 18);
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = 'rgba(255,214,150,0.16)';
          ctx.fillRect(x + 8 + i * 9, y + 9, 6, h - 24);
        }
        ctx.fillStyle = 'rgba(201,162,74,0.8)';
        ctx.font = '700 6px Archivo, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('TELEFONY', cx, y + h - 6);
        break;
      }
      case 'plant': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath(); ctx.ellipse(cx, y + h - 2, 12, 4, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#5c3a24';
        roundRect(cx - 9, y + h - 14, 18, 13, 3); ctx.fill();
        ctx.fillStyle = 'rgba(30,64,42,0.95)';
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2;
          ctx.save(); ctx.translate(cx, y + h - 16); ctx.rotate(a);
          ctx.beginPath(); ctx.ellipse(0, -10, 4.4, 11, 0, 0, 7); ctx.fill();
          ctx.restore();
        }
        break;
      }
      case 'rail': {
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + 2, y + 2, w, h);
        ctx.fillStyle = 'rgba(58,48,40,0.9)'; ctx.fillRect(x, y, w, h);
        for (let py = y + 12; py < y + h; py += 44) {
          ctx.fillStyle = 'rgba(201,162,74,0.9)';
          ctx.beginPath(); ctx.arc(x + w / 2, py, 4, 0, 7); ctx.fill();
        }
        const g = ctx.createLinearGradient(x, 0, x + w, 0);
        g.addColorStop(0, 'rgba(255,226,180,0.5)'); g.addColorStop(0.5, 'rgba(201,162,74,0.9)'); g.addColorStop(1, 'rgba(90,64,24,0.9)');
        ctx.fillStyle = g; ctx.fillRect(x + w * 0.28, y, w * 0.44, h);
        break;
      }
      case 'lamp': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath(); ctx.ellipse(cx, y + h, 8, 3, 0, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(58,48,40,0.95)'; ctx.fillRect(cx - 2, y, 4, h);
        ctx.fillStyle = 'rgba(255,226,170,0.92)';
        ctx.beginPath(); ctx.arc(cx, y - 2, 6, 0, 7); ctx.fill();
        break;
      }
      case 'plaque': {
        ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(x + 2, y + 3, w, h);
        const g = ctx.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, '#e0c37e'); g.addColorStop(0.5, '#c9a24a'); g.addColorStop(1, '#8e6f2c');
        ctx.fillStyle = g; roundRect(x, y, w, h, 3); ctx.fill();
        ctx.strokeStyle = 'rgba(60,42,16,0.7)'; ctx.lineWidth = 1.5;
        roundRect(x + 3, y + 3, w - 6, h - 6, 2); ctx.stroke();
        ctx.fillStyle = 'rgba(30,22,10,0.92)';
        ctx.font = '700 11px Archivo, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('LOŻA ATANOR', cx, cy + 1);
        break;
      }
      case 'bench': {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 2, y + 4, w, h);
        ctx.fillStyle = '#4a3423'; roundRect(x, y + 4, w, h - 4, 3); ctx.fill();
        ctx.fillStyle = 'rgba(255,214,160,0.14)'; ctx.fillRect(x + 2, y + 5, w - 4, 2);
        ctx.fillStyle = 'rgba(24,18,12,0.6)';
        ctx.fillRect(x + 6, y + h - 6, w - 12, 4);
        break;
      }
      case 'rug': {
        ctx.fillStyle = 'rgba(0,0,0,0.34)'; ctx.fillRect(x + 2, y + 2, w, h);
        ctx.fillStyle = 'rgba(90,26,32,0.9)'; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = 'rgba(201,162,74,0.5)'; ctx.lineWidth = 2;
        ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
        break;
      }
      default: {
        ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 2, y + 3, w, h);
        ctx.fillStyle = '#3a2718'; roundRect(x, y, w, h - 2, 3); ctx.fill();
        break;
      }
    }
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCharacter(e, opts = {}) {
    const s = (opts.scale || 1) * 1.22;
    const wal = e.walk || 0;
    const moving = Math.abs(wal - (e._wal || wal)) >= 0 || true;
    e._wal = wal;
    const swing = Math.sin(wal) * 1.9;
    const bob = Math.abs(Math.sin(wal)) * 0.9;
    const coat = e.coat || '#2b3646';
    const skin = C.skin[e.skin || 0];
    const hair = e.hat ? '#1d1a17' : (e.hair || '#241c15');
    const seated = !!opts.seated;
    ctx.save();
    ctx.translate(e.x, e.y + (seated ? 0 : bob));
    if (e.face !== undefined && Math.abs(Math.cos(e.face || 0)) > 0.75) ctx.scale(Math.cos(e.face) > 0 ? 1 : -1, 1);

    // cień kontaktowy
    const shgrad = ctx.createRadialGradient(0, 9 * s, 1, 0, 9 * s, 13 * s);
    shgrad.addColorStop(0, 'rgba(0,0,0,0.55)');
    shgrad.addColorStop(0.6, 'rgba(0,0,0,0.22)');
    shgrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shgrad;
    ctx.beginPath(); ctx.ellipse(0, 9 * s, 13 * s, 5.6 * s, 0, 0, 7); ctx.fill();

    // nogi i buty (chodzenie)
    if (!seated) {
      for (const side of [-1, 1]) {
        const sw = swing * side;
        ctx.save();
        ctx.translate(side * 3.6 * s, 2 * s);
        ctx.rotate(sw * 0.045);
        ctx.fillStyle = '#1b2029';
        roundRect(-2.2 * s, 0, 4.4 * s, 8.4 * s, 1.6 * s); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        roundRect(-2.2 * s, 0, 1.3 * s, 8.4 * s, 0.6 * s); ctx.fill();
        // but
        ctx.fillStyle = '#0d1015';
        roundRect(-2.6 * s, 7.4 * s, 5.8 * s, 3.2 * s, 1.6 * s); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.10)';
        ctx.fillRect(-2.2 * s, 7.8 * s, 2 * s, 0.8 * s);
        ctx.restore();
      }
    }

    // tors: marynarka/koszula z cieniowaniem
    const g = ctx.createLinearGradient(-8 * s, -7 * s, 8 * s, 6 * s);
    g.addColorStop(0, 'rgba(255,255,255,0.16)');
    g.addColorStop(0.28, coat);
    g.addColorStop(1, 'rgba(0,0,0,0.34)');
    ctx.fillStyle = coat;
    roundRect(-7.4 * s, -6.4 * s, 14.8 * s, 12.6 * s, 4.4 * s); ctx.fill();
    ctx.fillStyle = g;
    roundRect(-7.4 * s, -6.4 * s, 14.8 * s, 12.6 * s, 4.4 * s); ctx.fill();
    // zamek / guziki
    ctx.strokeStyle = 'rgba(0,0,0,0.34)'; ctx.lineWidth = 1 * s;
    ctx.beginPath(); ctx.moveTo(0, -4.6 * s); ctx.lineTo(0, 5.4 * s); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-1.4 * s, (-2.2 + i * 2.4) * s, 0.7 * s, 0, 7); ctx.fill(); }
    // pasek
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    roundRect(-7.2 * s, 2.6 * s, 14.4 * s, 2.2 * s, 1 * s); ctx.fill();
    ctx.fillStyle = 'rgba(217,173,74,0.5)';
    ctx.fillRect(-1.2 * s, 2.6 * s, 2.4 * s, 2.2 * s);

    // fartuch / rola
    if (e.role === 'barber') {
      ctx.fillStyle = e.apron || 'rgba(240,240,235,0.88)';
      roundRect(-5.8 * s, -5 * s, 11.6 * s, 11.8 * s, 2.2 * s); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      roundRect(-5 * s, -4.4 * s, 10 * s, 4 * s, 2 * s); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(-1 * s, -5 * s, 2 * s, 11.8 * s);
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.fillRect(-3.6 * s, -6.6 * s, 1.2 * s, 2.2 * s);
      ctx.fillRect(2.4 * s, -6.6 * s, 1.2 * s, 2.2 * s);
      ctx.fillStyle = 'rgba(217,173,74,0.95)';
      ctx.beginPath(); ctx.arc(3.8 * s, -3.2 * s, 1.2 * s, 0, 7); ctx.fill();
      // kieszeń na grzebienie
      ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 0.9 * s;
      roundRect(-5.4 * s, 0.4 * s, 2.6 * s, 3.2 * s, 0.8 * s); ctx.stroke();
    }
    if (e.role === 'angry') {
      // biały fartuch mistrza: gold i róże
      ctx.fillStyle = 'rgba(240,238,228,0.96)';
      roundRect(-5.4 * s, -5 * s, 10.8 * s, 10.8 * s, 1.6 * s); ctx.fill();
      ctx.strokeStyle = 'rgba(201,162,74,0.8)'; ctx.lineWidth = 0.8 * s;
      roundRect(-5.4 * s, -5 * s, 10.8 * s, 10.8 * s, 1.6 * s); ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.10)'; ctx.fillRect(-0.8 * s, -5 * s, 1.6 * s, 10.8 * s);
      ctx.fillStyle = 'rgba(201,162,74,0.9)';
      for (const ox of [-3.4, 3.4]) for (const oy of [-3.2, 2.2]) {
        ctx.beginPath(); ctx.arc(ox * s, oy * s, 0.9 * s, 0, 7); ctx.fill();
      }
    }

    // ramiona z rękawami i dłońmi
    for (const side of [-1, 1]) {
      const sw = -swing * side * 0.9;
      ctx.save();
      ctx.translate(side * 7.2 * s, -3.4 * s);
      ctx.rotate(sw * 0.05);
      ctx.fillStyle = coat;
      roundRect(side < 0 ? -2.9 * s : -0.2 * s, -1.6 * s, 3.1 * s, 9.6 * s, 1.4 * s); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.26)';
      roundRect(side < 0 ? -2.9 * s : -0.2 * s, -1.6 * s, 1.2 * s, 9.6 * s, 0.6 * s); ctx.fill();
      // mankiet
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.fillRect(side < 0 ? -2.9 * s : -0.2 * s, 6.4 * s, 3.1 * s, 1.2 * s);
      // dłoń
      ctx.fillStyle = skin;
      ctx.beginPath(); ctx.arc(side * 1.3 * s, 8.4 * s, 2.1 * s, 0, 7); ctx.fill();
      ctx.restore();
    }

    // szyja i głowa
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(-2.2 * s, -8.4 * s, 4.4 * s, 2.6 * s);
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(0, -11.6 * s, 5.9 * s, 0, 7); ctx.fill();
    // uszy
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath(); ctx.arc(-5.6 * s, -11.4 * s, 1.5 * s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(5.6 * s, -11.4 * s, 1.5 * s, 0, 7); ctx.fill();
    // cień policzka
    ctx.fillStyle = 'rgba(0,0,0,0.07)';
    ctx.beginPath(); ctx.arc(1.6 * s, -10 * s, 2.6 * s, 0, 7); ctx.fill();
    // włosy
    ctx.fillStyle = hair;
    ctx.beginPath(); ctx.arc(0, -13.2 * s, 5.8 * s, Math.PI * 0.98, Math.PI * 2.02); ctx.fill();
    ctx.beginPath(); ctx.arc(-4.2 * s, -12 * s, 2 * s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(4.2 * s, -12 * s, 2 * s, 0, 7); ctx.fill();
    if (e.hat) { ctx.fillStyle = '#1d1a17'; ctx.fillRect(-7.4 * s, -16.4 * s, 14.8 * s, 2.6 * s); }
    if (e.beard) {
      ctx.fillStyle = hair;
      ctx.beginPath(); ctx.arc(0, -9.4 * s, 4.8 * s, 0.15, Math.PI - 0.15); ctx.fill();
    }
    // oczy
    ctx.fillStyle = 'rgba(20,24,30,0.85)';
    ctx.beginPath(); ctx.arc(-2.1 * s, -11.9 * s, 0.85 * s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(2.1 * s, -11.9 * s, 0.85 * s, 0, 7); ctx.fill();
    // nos
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath(); ctx.arc(0, -10.4 * s, 1.2 * s, 0, 7); ctx.fill();
    if (e.glasses) {
      ctx.strokeStyle = 'rgba(226,236,246,0.85)'; ctx.lineWidth = 1 * s;
      ctx.beginPath(); ctx.moveTo(-4.8 * s, -11.9 * s); ctx.lineTo(4.8 * s, -11.9 * s); ctx.stroke();
      roundRect(-4.6 * s, -13.2 * s, 3.3 * s, 2.6 * s, 1 * s); ctx.stroke();
      roundRect(1.3 * s, -13.2 * s, 3.3 * s, 2.6 * s, 1 * s); ctx.stroke();
    }
    if (e.role === 'barber') {
      // łańcuszek i klejnot brata ceremonii
      ctx.strokeStyle = 'rgba(201,162,74,0.9)'; ctx.lineWidth = 0.9 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-4 * s, -6.4 * s); ctx.quadraticCurveTo(0, -3.4 * s, 4 * s, -6.4 * s); ctx.stroke();
      ctx.fillStyle = 'rgba(201,162,74,0.95)';
      ctx.beginPath(); ctx.arc(0, -3.6 * s, 1.2 * s, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(240,238,228,0.9)';
      ctx.beginPath(); ctx.moveTo(-3.6 * s, -6.8 * s); ctx.lineTo(0, -4.6 * s); ctx.lineTo(3.6 * s, -6.8 * s); ctx.closePath(); ctx.fill();
    }
    if (e.role === 'angry') {
      // kołnierz i łańcuch mistrza
      ctx.strokeStyle = 'rgba(201,162,74,0.9)'; ctx.lineWidth = 1.1 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-4.2 * s, -6.6 * s); ctx.lineTo(-4.2 * s, -3.4 * s); ctx.lineTo(4.2 * s, -3.4 * s); ctx.lineTo(4.2 * s, -6.6 * s); ctx.stroke();
      ctx.fillStyle = 'rgba(201,162,74,0.95)';
      ctx.beginPath(); ctx.arc(0, -3.4 * s, 1.1 * s, 0, 7); ctx.fill();
    }
    if (e.dog) {
      ctx.fillStyle = '#6b5a3c';
      ctx.beginPath(); ctx.ellipse(13 * s, 2 * s, 7 * s, 5 * s, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(19 * s, -3 * s, 4 * s, 0, 7); ctx.fill();
      ctx.fillStyle = '#221a12'; ctx.fillRect(18 * s, -3 * s, 2 * s, 2 * s);
    }
    if (opts.player) {
      ctx.strokeStyle = 'rgba(56,224,138,0.5)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 9 * s, 12 * s, 6 * s, 0, 0, 7); ctx.stroke();
    }
    ctx.restore();
  }

  function drawHazard(h) {
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.spin);
    if (h.t === 'kielich') {
      ctx.fillStyle = 'rgba(230,236,242,0.55)';
      ctx.beginPath(); ctx.moveTo(-5, -5); ctx.lineTo(5, -5); ctx.lineTo(2, 2); ctx.lineTo(-2, 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(140,38,48,0.9)';
      ctx.beginPath(); ctx.moveTo(-4, -3); ctx.lineTo(4, -3); ctx.lineTo(2, 1); ctx.lineTo(-2, 1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(230,236,242,0.7)'; ctx.fillRect(-0.9, 2, 1.8, 4);
    } else if (h.t === 'gavel') {
      ctx.fillStyle = '#7a5230'; ctx.fillRect(-7, -1.4, 11, 2.8);
      ctx.fillStyle = '#5b3a20'; ctx.fillRect(3, -5, 6, 10);
    } else if (h.t === 'paper') {
      ctx.fillStyle = 'rgba(238,234,222,0.95)'; ctx.fillRect(-7, -5, 14, 10);
      ctx.strokeStyle = 'rgba(90,84,70,0.55)'; ctx.lineWidth = 0.8;
      for (let i = -2; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-5, i * 2.4); ctx.lineTo(5, i * 2.4); ctx.stroke(); }
    } else {
      ctx.fillStyle = 'rgba(240,236,224,0.95)'; ctx.fillRect(-2, -4, 4, 10);
      ctx.fillStyle = 'rgba(255,226,160,0.95)';
      ctx.beginPath(); ctx.ellipse(0, -6, 2.2, 3.6, 0, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  function drawBubble(e) {
    if (!e.bubble) return;
    const p = worldToScreen(e.x, e.y - 34);
    ctx.save();
    ctx.font = '600 12.5px Archivo, sans-serif';
    const words = e.bubble.text.split(' ');
    const lines = []; let line = '';
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > 190) { if (line) lines.push(line); line = w; }
      else line = test;
    }
    if (line) lines.push(line);
    const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 18;
    const bh = lines.length * 15 + 14;
    let bx = p.x - bw / 2, by = p.y - bh - 8;
    bx = clamp(bx, 8, viewW - bw - 8);
    by = Math.max(8, by);
    ctx.globalAlpha = clamp(e.bubble.t / 0.6, 0, 1);
    ctx.fillStyle = 'rgba(241,231,211,0.96)';
    roundRect(bx, by, bw, bh, 5); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(p.x - 6, by + bh); ctx.lineTo(p.x, by + bh + 8); ctx.lineTo(p.x + 6, by + bh);
    ctx.fill();
    ctx.fillStyle = '#121820';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    lines.forEach((l, i) => ctx.fillText(l, bx + 9, by + 7 + i * 15));
    ctx.restore();
  }

  const COARSE = matchMedia('(pointer: coarse)').matches;
  function drawPrompt() {
    if (S.phase !== 'play') return;
    const z = interactZone();
    if (!z) return;
    const p = worldToScreen(z.x, z.y);
    ctx.save();
    ctx.font = '700 11px Archivo, sans-serif';
    const label = z.label;
    const w = ctx.measureText(label).width + 34;
    ctx.fillStyle = 'rgba(6,10,17,0.9)';
    roundRect(p.x - w / 2, p.y - 46, w, 22, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(56,224,138,0.8)'; ctx.lineWidth = 1.5;
    roundRect(p.x - w / 2, p.y - 46, w, 22, 3); ctx.stroke();
    ctx.fillStyle = C.green; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('[E]', p.x - w / 2 + 8, p.y - 35);
    ctx.fillStyle = '#eae3d2';
    ctx.fillText(label, p.x - w / 2 + 30, p.y - 35);
    ctx.restore();
  }


  // ---------- NAKŁADKA: noc, ziarno, linie, winieta ----------
  let postCanvas = null, postKey = '';
  function ensurePost(bx0, by0, bw, bh) {
    const key = Math.round(bx0) + ':' + Math.round(by0) + ':' + Math.round(bw) + ':' + Math.round(bh) + ':' + Math.round(viewW) + ':' + Math.round(viewH);
    if (postCanvas && key === postKey) return postCanvas;
    postKey = key;
    if (!postCanvas) postCanvas = document.createElement('canvas');
    const c = postCanvas;
    c.width = Math.max(1, Math.round(viewW)); c.height = Math.max(1, Math.round(viewH));
    const x = c.getContext('2d');
    x.clearRect(0, 0, c.width, c.height);
    // zimna noc na zewnątrz budynku
    const ng = x.createLinearGradient(0, Math.max(0, by0), 0, Math.max(1, c.height));
    ng.addColorStop(0, 'rgba(12,22,42,0.30)');
    ng.addColorStop(0.55, 'rgba(10,18,36,0.38)');
    ng.addColorStop(1, 'rgba(6,12,28,0.52)');
    x.fillStyle = ng;
    x.beginPath();
    x.rect(-8, -8, c.width + 16, c.height + 16);
    x.rect(bx0, by0, bw, bh);
    x.fill('evenodd');
    // ciepłe, lekko przygaszone wnętrze
    const ig = x.createRadialGradient(bx0 + bw * 0.5, by0 + bh * 0.32, bh * 0.12, bx0 + bw * 0.5, by0 + bh * 0.52, bh * 0.95);
    ig.addColorStop(0, 'rgba(255,214,168,0.10)');
    ig.addColorStop(0.65, 'rgba(52,42,32,0.04)');
    ig.addColorStop(1, 'rgba(10,10,12,0.16)');
    x.fillStyle = ig;
    x.fillRect(bx0 - 2, by0 - 2, bw + 4, bh + 4);
    // ziarno
    const gc = document.createElement('canvas'); gc.width = gc.height = 128;
    const gx = gc.getContext('2d');
    const id = gx.createImageData(128, 128);
    for (let i = 0; i < id.data.length; i += 4) {
      const v = 110 + Math.random() * 90;
      id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
      id.data[i + 3] = 26;
    }
    gx.putImageData(id, 0, 0);
    x.fillStyle = x.createPattern(gc, 'repeat');
    x.fillRect(0, 0, c.width, c.height);
    // linie poziome
    x.fillStyle = 'rgba(0,0,0,0.07)';
    for (let y = 0; y < c.height; y += 3) x.fillRect(0, y, c.width, 1);
    // winieta
    const vg = x.createRadialGradient(c.width / 2, c.height / 2, Math.min(c.width, c.height) * 0.32, c.width / 2, c.height / 2, Math.max(c.width, c.height) * 0.8);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(0.65, 'rgba(2,4,8,0.18)');
    vg.addColorStop(1, 'rgba(2,4,8,0.55)');
    x.fillStyle = vg; x.fillRect(0, 0, c.width, c.height);
    return c;
  }

  function render(dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewW, viewH);
    ctx.fillStyle = '#05080d'; ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    const sh = shake > 0 ? shake : 0;
    ctx.translate(viewW / 2 + (Math.random() - 0.5) * sh, viewH / 2 + (Math.random() - 0.5) * sh);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    if (bgDirty || !bgCanvas) bakeWorld();
    ctx.drawImage(bgCanvas, 0, 0);

    // sortowanie po y
    const ents = [{ e: player, player: true }, ...npcs.map((n) => ({ e: n })), ...hazards.map((h) => ({ h }))];
    ents.sort((a, b) => (a.e ? a.e.y : a.h.y) - (b.e ? b.e.y : b.h.y));
    for (const it of ents) {
      if (it.h) drawHazard(it.h);
      else drawCharacter(it.e, { player: it.player, scale: it.e.small ? 0.86 : 1, seated: it.player && S.seated });
    }

    // cząstki
    for (const p of particles) {
      ctx.globalAlpha = clamp(p.life * 2, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, 3, 3);
    }
    ctx.globalAlpha = 1;

    // para i kurz
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const m of motes) {
      const k = m.life / m.max;
      ctx.globalAlpha = k * 0.75;
      ctx.fillStyle = m.c;
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r * (1.5 - k * 0.5), 0, 7); ctx.fill();
    }
    ctx.restore();

    // nazwy nad postaciami
    ctx.font = '700 9px Archivo, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    for (const n of npcs) {
      if (n.outside) continue;
      const d = dist(player.x, player.y, n.x, n.y);
      if (d > 210) continue;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillText(n.name, n.x + 1, n.y - 21);
      ctx.fillStyle = n.role === 'barber' ? C.trim : n.role === 'angry' ? '#e0836f' : 'rgba(220,226,238,0.85)';
      ctx.fillText(n.name, n.x, n.y - 22);
    }
    ctx.restore();

    // jedna nakładka: noc, ziarno, linie, winieta
    const bx0 = (BUILD.x - cam.x) * cam.zoom + viewW / 2;
    const by0 = (BUILD.y - 20 - cam.y) * cam.zoom + viewH / 2;
    const bw = BUILD.w * cam.zoom, bh = (1160 - BUILD.y + 20) * cam.zoom;
    ctx.drawImage(ensurePost(bx0, by0, bw, bh), 0, 0, viewW, viewH);

    // nakładki ekranowe
    for (const n of npcs) if (!n.outside) drawBubble(n);
    if (S.phase === 'play') drawPrompt();

    // winieta
    const g = ctx.createRadialGradient(viewW / 2, viewH / 2, Math.min(viewW, viewH) * 0.35, viewW / 2, viewH / 2, Math.max(viewW, viewH) * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, viewH);
  }

  // ---------- 15. KONIEC GRY ----------
  function endGame(kind) {
    if (S.phase === 'end') return;
    S.phase = 'end';
    $('minigame').hidden = true;
    sfx(kind === 'win' ? 'good' : 'hit');
    const el = $('endScreen');
    const stats = $('endStats');
    const secs = Math.round(S.time);
    let title = '', kicker = '', sub = '';
    if (kind === 'win') {
      kicker = 'POSIEDZENIE ZAMKNIĘTE';
      title = 'WYCHODZISZ Z LOŻY';
      sub = S.perfect >= 2
        ? 'Trzy uderzenia, czysty rytm. Brat Kronikarz zapisał to dużymi literami.'
        : 'Wyszedłeś po schodach w górę. Protokół przeżył, młotek też.';
      stats.innerHTML = `
        <div class="stat"><span>CZAS</span><b>${secs}s</b></div>
        <div class="stat"><span>CIERPLIWOŚĆ</span><b>${Math.round(S.patience)}/100</b></div>
        <div class="stat"><span>HISTORIE</span><b>${S.stories}</b></div>
        <div class="stat"><span>UDERZENIA</span><b>${S.snips}/3</b></div>`;
    } else if (kind === 'out') {
      kicker = 'KONIEC POSIEDZENIA';
      title = 'CIERPLIWOŚĆ SIĘ SKOŃCZYŁA';
      sub = 'Wyszedłeś przed agapą. Zupa została podana bez ciebie, a Brat Mówca mówił dalej.';
      stats.innerHTML = `
        <div class="stat"><span>CZAS</span><b>${secs}s</b></div>
        <div class="stat"><span>CIERPLIWOŚĆ</span><b>0/100</b></div>
        <div class="stat"><span>HISTORIE</span><b>${S.stories}</b></div>
        <div class="stat"><span>MŁOTEK</span><b>brak</b></div>`;
    } else {
      kicker = 'KONIEC POSIEDZENIA';
      title = 'WYSZEDŁEŚ ZA WCZEŚNIE';
      sub = 'Protokół odnotuje nieobecność. Brat Sekretarz wpisze „duchem obecny”.';
      stats.innerHTML = `
        <div class="stat"><span>CZAS</span><b>${secs}s</b></div>
        <div class="stat"><span>CIERPLIWOŚĆ</span><b>${Math.round(S.patience)}/100</b></div>
        <div class="stat"><span>HISTORIE</span><b>${S.stories}</b></div>
        <div class="stat"><span>MŁOTEK</span><b>brak</b></div>`;
    }
    $('endKicker').textContent = kicker;
    $('endTitle').textContent = title;
    $('endSub').textContent = sub;
    el.hidden = false;
  }

  // ---------- 16. START ----------
  function startGame() {
    $('titleScreen').hidden = true;
    $('endScreen').hidden = true;
    $('pauseOverlay').hidden = true;
    initAudio();
    if (audio && audio.ac.state === 'suspended') audio.ac.resume();
    resetWorld();
    lastT = 0; acc = 0;
  }

  function togglePause(force) {
    if (S.phase !== 'play') return;
    S.paused = force !== undefined ? force : !S.paused;
    $('pauseOverlay').hidden = !S.paused;
  }

  function bindUI() {
    $('startBtn').addEventListener('click', startGame);
    $('againBtn').addEventListener('click', () => { $('endScreen').hidden = true; startGame(); });
    $('resumeBtn').addEventListener('click', () => togglePause(false));
    $('pauseBtn').addEventListener('click', () => togglePause());
    $('floorBtn').addEventListener('click', () => { if (S.phase === 'play') nextFloorPreset(); });
    $('muteBtn').addEventListener('click', () => {
      S.muted = !S.muted;
      $('muteBtn').classList.toggle('off', S.muted);
      $('muteBtn').textContent = S.muted ? '×' : '♪';
      if (audio) audio.musicGain.gain.value = S.muted ? 0 : 0.055;
    });
    addEventListener('keydown', (e) => {
      if (e.code === 'Escape' || e.code === 'KeyP') togglePause();
      if (e.code === 'KeyF' && S.phase === 'play') nextFloorPreset();
    });
  }

  // ---------- 17. PĘTLA ----------
  function frame(t) {
    requestAnimationFrame(frame);
    if (!lastT) lastT = t;
    let dt = (t - lastT) / 1000;
    lastT = t;
    if (dt > 0.1) dt = 0.1;
    if (!S.paused) {
      if (S.phase === 'play') update(dt);
      updateCamera(dt);
    }
    render(dt);
  }

  function init() {
    resize();
    addEventListener('resize', resize);
    initInput();
    bindUI();
    cam.x = player.x; cam.y = player.y;
    $('stars').innerHTML = '<i></i><i></i><i></i><i></i><i></i>';
    updateHUD();
    requestAnimationFrame(frame);

    // hooki do testów
    window.__atanor = {
      floorPreset: () => ({ index: FLOOR_PRESET, name: FLOOR_PRESETS[FLOOR_PRESET].name }),
      setFloorPreset,
      S, player, npcs, hazards: () => hazards,
      start: startGame,
      teleport: (x, y) => { player.x = x; player.y = y; },
      press: (code) => { just[code] = true; },
      state: () => ({ phase: S.phase, step: S.step, patience: Math.round(S.patience), stories: S.stories, seated: !!S.seated, x: Math.round(player.x), y: Math.round(player.y) }),
      zone: () => { const z = interactZone(); return z ? { kind: z.kind, label: z.label } : null; },
      interact: () => { const z = interactZone(); if (z) doInteract(z); return z && z.kind; },
      forceEnd: endGame,
      cam: () => ({ x: cam.x, y: cam.y, zoom: cam.zoom }),
      layout: () => ({ BUILD, ROOMS, WALLS, DOORS, STATIONS, FURN }),
      npc: (id) => { const n = npcs.find((q) => q.id === id); return n ? { x: n.x, y: n.y, role: n.role, name: n.name } : null; },
      seat: () => { const f = FURN.find((f) => f.t === 'dchair' && f.id === 'G10'); return { x: f.x + f.w / 2, y: f.y + f.h + 26 }; },
      view: (zoom, x, y) => { cam.forced = true; cam.zoom = zoom; cam.x = x; cam.y = y; },
      follow: () => { cam.forced = false; },
    };
  }

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {});
  init();
})();
