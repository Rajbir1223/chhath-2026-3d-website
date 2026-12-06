// Scroll-Driven Timeline for Chhath 2026: The Pop-Up Website (0..45 s mapped linearly to page scroll)
export const DUR = 45.0;
export const OPEN = [0.85, 2.55];
export const CLOSE = [43.45, 44.65];
export const TURNS = [
  [7.20, 8.05],   // Nahay-Khay -> Kharna
  [18.35, 19.25], // Kharna -> Sandhya Arghya
  [25.70, 26.55], // Sandhya Arghya -> Usha Arghya
  [33.20, 34.05], // Usha Arghya -> Tribute & Shaadi
];
export const POST_CREDITS_AT = 40.55;

// Navigation targets for chapter pills (maps smoothly to scroll position)
export const NAV_STOPS = [
  { label: 'Cover',       hindi: 'छठ २०२६', t: 0.35 },
  { label: 'Nahay-Khay',  hindi: 'नहाय-खाय', t: 4.20 },
  { label: 'Kharna',      hindi: 'खरना',     t: 9.80 },
  { label: 'Rooftop',     hindi: 'कॉन्सर्ट',  t: 14.60 },
  { label: 'Sandhya',     hindi: 'संध्या',   t: 22.40 },
  { label: 'Usha',        hindi: 'उषा',      t: 31.80 },
  { label: 'Memories',    hindi: 'खास पल',   t: 36.80 },
  { label: 'Shaadi',      hindi: 'शुभ विवाह', t: 42.60 },
];

// Full Script Story Captions (displayed along bottom synchronized to scroll)
export const CAPTIONS = [
  [0.40,  3.20, "Aurangabad, Nov 2026 — it wasn't memorable because of the festival,", 'छठ २०२६ • AURANGABAD'],
  [3.25,  6.70, 'Suitcase in hand with Yash & the gang, the best 4 days of our lives began.', 'DAY 1 • नहाय-खाय'],
  [8.40, 12.10, 'Kharna Chaos #1: WE WERE LATE — and punctual Nanaji really got angry!', 'खरना • CHAOS #1'],
  [12.75, 15.65, "Chaos #2: Midnight concert & pizza night planned at Madam Phua's house!", 'MIDNIGHT ROOFTOP'],
  [15.70, 18.25, 'Captain America Mohan & GunGun Didi rescued Harshit Bhaiya from prasad duty.', 'PIZZA SAVED'],
  [19.40, 22.55, 'Day 3: Making thekua prasad together & queuing across 2 crowded bathrooms!', 'संध्या अर्घ्य • DAY 3'],
  [22.60, 25.60, 'The 4 queens offered Sandhya Arghya at sunset — while Vaibhav soaked me!', 'THE 4 VRATIS'],
  [26.85, 30.25, '2:00 AM freezing ice bath, folding chairs & Shinu-Vaibhav Bomb Squad fireworks!', 'उषा अर्घ्य • 2:00 AM'],
  [30.30, 33.15, 'First sunrise rays broke through cold mist for the final Arghya — pure cinema.', 'A NEW DAWN'],
  [34.20, 37.20, "To Tushar (the hardworker), our Vratis & Nihit's Toblerone babysitting treats…", 'खास पल • TRIBUTE'],
  [37.25, 40.25, 'Arya, Adi Bhaiya, Yash Bhaiya & Rahul Bhaiya — thank you for making it real.', 'GRATEFUL ALWAYS'],
  [40.10, 41.55, 'Before this story closes, there is one more moment to share…', 'ONE LAST THING'],
  [41.65, 43.55, "Let's meet again at Mohan Bhaiya's Shaadi.", 'NEXT GRAND MEET UP'],
];

// Typed Paper-Mario Speech Bubbles tied cleanly to scroll position
export const BUB = [
  ['narrator', 2.85, 6.50, 'Sleepy arrival... best 4 days ahead!', 'छठ २०२६'],
  ['nanaji',   8.55, 12.05, 'WE WERE LATE! Move it!', ''],
  ['mohan',   13.15, 16.90, 'Concert & pizza party saved!', ''],
  ['vaibhav', 22.05, 25.55, 'Splash! Freezing water!', ''],
  ['narrator',26.75, 30.25, 'Brrr... 2 AM fireworks!', ''],
  ['nihit_card', 36.45, 40.10, 'Toblerone treats earned!', ''],
];

// Swinging Cardboard Chapter Signs
export const CHAPTERS = [
  [2.45,  5.95, 'DAY 1', 'Nahay-Khay', 'नहाय-खाय'],
  [8.20, 11.65, 'DAY 2', 'Kharna Chaos', 'खरना'],
  [12.75,16.25, 'CHAOS #2', 'Rooftop Pizza', 'खरना'],
  [19.45,23.60, 'DAY 3', 'Sandhya Arghya', 'संध्या अर्घ्य'],
  [26.70,30.40, 'DAY 4', 'Usha Arghya', 'उषा अर्घ्य'],
  [34.15,37.80, 'MEMORIES', 'Hall of Thanks', 'खास पल'],
];

export const CREDITS = [
  'Paper Pop-Up Interactive Memoir · Chhath 2026 (Aurangabad)',
  'Family Archive Photographs & Story · Real Desk Props: Poly Haven (CC0) · Calm Audio: Kalimba Synthesis',
];
