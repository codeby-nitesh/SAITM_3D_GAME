import {
  CampusLocation,
  CanteenMenuItem,
  CollectibleItem,
  ColliderBox,
  NPCDefinition,
  WalkableSurface,
} from '../types/game';

export const CAMPUS_BOUNDS = {
  minX: -120,
  maxX: 120,
  minZ: -116,
  maxZ: 112,
};

export const INITIAL_SPAWN: [number, number, number] = [0, 0, 92];

export interface AcademicBlockSpec {
  id: string;
  code: string;
  name: string;
  department: string;
  position: [number, number, number];
  width: number;
  depth: number;
  floors: number;
  accentColor: string;
  wallColor: string;
  archStyle: 'classic_red' | 'modern_louver';
  hasMissionClassroom?: boolean;
}

export const ACADEMIC_BLOCKS: AcademicBlockSpec[] = [
  {
    id: 'block_a',
    code: 'BLOCK A',
    name: 'Academic Block A',
    department: 'St. Andrews Main • CSE & Admin',
    position: [0, 0, -40],
    width: 28,
    depth: 14,
    floors: 4,
    accentColor: '#ffffff',
    wallColor: '#b33429',
    archStyle: 'classic_red',
    hasMissionClassroom: true,
  },
  {
    id: 'block_b',
    code: 'BLOCK B',
    name: 'Academic Block B',
    department: 'IT & AI Innovation Wing',
    position: [-34, 0, -40],
    width: 22,
    depth: 14,
    floors: 3,
    accentColor: '#d6d3d1',
    wallColor: '#9c4c38',
    archStyle: 'modern_louver',
  },
  {
    id: 'block_c',
    code: 'BLOCK C',
    name: 'Academic Block C',
    department: 'Electronics & Robotics Wing',
    position: [34, 0, -40],
    width: 22,
    depth: 14,
    floors: 3,
    accentColor: '#d6d3d1',
    wallColor: '#9c4c38',
    archStyle: 'modern_louver',
  },
  {
    id: 'block_d',
    code: 'BLOCK D',
    name: 'Academic Block D',
    department: 'Mechanical & Civil Engg.',
    position: [-82, 0, -40],
    width: 22,
    depth: 14,
    floors: 3,
    accentColor: '#ffffff',
    wallColor: '#b03227',
    archStyle: 'classic_red',
  },
  {
    id: 'block_e',
    code: 'BLOCK E',
    name: 'Academic Block E',
    department: 'Management (BBA / MBA)',
    position: [82, 0, -40],
    width: 22,
    depth: 14,
    floors: 3,
    accentColor: '#ffffff',
    wallColor: '#b03227',
    archStyle: 'classic_red',
  },
];

export interface HostelSpec {
  id: string;
  name: string;
  subtitle: string;
  position: [number, number, number];
  width: number;
  depth: number;
  floors: number;
  accentColor: string;
  wallColor: string;
}

export const HOSTELS: HostelSpec[] = [
  {
    id: 'hostel_columbus',
    name: 'Columbus Hostel',
    subtitle: 'Senior Boys Residence',
    position: [-56, 0, -96],
    width: 28,
    depth: 15,
    floors: 3,
    accentColor: '#2563eb',
    wallColor: '#f4efe6',
  },
  {
    id: 'hostel_xavier',
    name: 'Xavier Boys Hostel',
    subtitle: 'Freshers & Sports Wing',
    position: [0, 0, -96],
    width: 28,
    depth: 15,
    floors: 3,
    accentColor: '#0284c7',
    wallColor: '#f5efe6',
  },
  {
    id: 'hostel_girls',
    name: 'Girls Hostel',
    subtitle: 'Secured Residence & Courtyard',
    position: [56, 0, -96],
    width: 28,
    depth: 15,
    floors: 3,
    accentColor: '#be185d',
    wallColor: '#faf2f4',
  },
];

export const CAMPUS_LOCATIONS: CampusLocation[] = [
  {
    id: 'main_gate',
    name: 'SAITM Main Gate',
    shortName: 'Main Gate',
    subtitle: 'St. Andrews Institute Entrance',
    category: 'landmark',
    position: [0, 0, 106],
    spawnPoint: [0, 0, 94],
    radius: 14,
    color: '#f59e0b',
    description: 'The iconic grand entrance of St. Andrews Institute of Technology & Management.',
  },
  {
    id: 'central_quad',
    name: 'Central Fountain Quad',
    shortName: 'Central Quad',
    subtitle: 'Heart of SAITM Campus',
    category: 'landmark',
    position: [0, 0, 16],
    spawnPoint: [0, 0, 32],
    radius: 18,
    color: '#38bdf8',
    description: 'Lush student gathering plaza with the iconic SAITM fountain and shade trees.',
  },
  ...ACADEMIC_BLOCKS.map((b) => ({
    id: b.id,
    name: b.name,
    shortName: b.code,
    subtitle: b.department,
    category: 'academic' as const,
    position: b.position,
    spawnPoint: [b.position[0], 0, b.position[2] + b.depth / 2 + 5] as [number, number, number],
    radius: 17,
    color: '#3b82f6',
    description: `${b.name} housing ${b.department} classrooms, faculty rooms, and labs.`,
  })),
  {
    id: 'temple',
    name: 'SAITM College Temple',
    shortName: 'Temple',
    subtitle: 'Peaceful Prayer & Bell Courtyard',
    category: 'temple',
    position: [-84, 0, 20],
    spawnPoint: [-68, 0, 20],
    radius: 16,
    color: '#f97316',
    description: 'A serene sandstone temple surrounded by gardens, diyas, and a sacred hanging bell.',
  },
  {
    id: 'library',
    name: 'Library',
    shortName: 'Library',
    subtitle: 'Knowledge Hub & Reading Hall',
    category: 'library',
    position: [-34, 0, 16],
    spawnPoint: [-18, 0, 16],
    radius: 15,
    color: '#8b5cf6',
    description: 'Multi-aisle library stocked with thousands of volumes, reading desks, and study lamps.',
  },
  {
    id: 'canteen',
    name: 'SAITM Canteen',
    shortName: 'Canteen',
    subtitle: 'Cafeteria & Student Hangout',
    category: 'canteen',
    position: [34, 0, 16],
    spawnPoint: [18, 0, 16],
    radius: 15,
    color: '#ec4899',
    description: 'Hot samosas, masala chai, cold coffee, and endless campus conversations.',
  },
  ...HOSTELS.map((h) => ({
    id: h.id,
    name: h.name,
    shortName: h.name.replace(' Hostel', ''),
    subtitle: h.subtitle,
    category: 'hostel' as const,
    position: h.position,
    spawnPoint: [h.position[0], 0, h.position[2] + h.depth / 2 + 7] as [number, number, number],
    radius: 18,
    color: '#06b6d4',
    description: `${h.name} — ${h.subtitle} with gardens, balconies, and common lounges.`,
  })),
  {
    id: 'football_ground',
    name: 'Football Ground',
    shortName: 'Football',
    subtitle: 'Playground 1 — Turf Pitch',
    category: 'sports',
    position: [86, 0, 16],
    spawnPoint: [72, 0, 16],
    radius: 26,
    color: '#22c55e',
    description: 'Full-sized campus football pitch with interactive ball and goal scoring.',
  },
  {
    id: 'cricket_ground',
    name: 'Cricket Ground',
    shortName: 'Cricket',
    subtitle: 'Playground 2 — Oval Stadium',
    category: 'sports',
    position: [64, 0, 88],
    spawnPoint: [44, 0, 82],
    radius: 25,
    color: '#16a34a',
    description: 'Lush cricket oval with pitch strip, wickets, and interactive batting practice.',
  },
  {
    id: 'basketball_court',
    name: 'Basketball & Outdoor Court',
    shortName: 'Basketball',
    subtitle: 'Playground 3 — Courts & Fitness',
    category: 'sports',
    position: [-56, 0, 86],
    spawnPoint: [-40, 0, 86],
    radius: 18,
    color: '#ef4444',
    description: 'Hardcourt basketball arena and outdoor activity zone with interactive hoop shots.',
  },
];

export const COLLECTIBLES: CollectibleItem[] = [
  // 3 Hidden Books inside SAITM Central Library (Center [-34, 0, 16], size 24x18 -> x: -46..-22, z: 7..25)
  {
    id: 'book_algorithms',
    name: 'Algorithms of Tomorrow',
    hint: 'Northwest bookshelf aisle in the Library',
    position: [-42, 1.3, 10.5],
    kind: 'book',
    lore: 'An annotated classic left behind by a topper from SAITM’s Computer Science batch.',
  },
  {
    id: 'book_chronicles',
    name: 'SAITM Heritage Chronicles',
    hint: 'Central study table in the Library',
    position: [-33, 1.25, 16.5],
    kind: 'book',
    lore: 'Stories of college fests, hackathons, and midnight exam prep at St. Andrews.',
  },
  {
    id: 'book_quantum',
    name: 'Quantum Dreams & Circuits',
    hint: 'Southwest corner shelf in the Library',
    position: [-42, 1.3, 22.2],
    kind: 'book',
    lore: 'A rare reference edition on quantum computing and modern silicon architecture.',
  },

  // 6 Hidden Golden SAITM Crests across campus (Mission 8)
  {
    id: 'crest_fountain',
    name: 'Crest of Unity',
    hint: 'Near the Central Quad Fountain garden',
    position: [0, 1.35, 6.2],
    kind: 'crest',
    lore: 'Hidden beside the sparkling Central Quad where every SAITM friendship begins.',
  },
  {
    id: 'crest_block_a_balcony',
    name: 'Crest of Knowledge',
    hint: 'Upstairs on Academic Block A’s 2nd floor gallery',
    position: [-8, 5.2, -39],
    kind: 'crest',
    lore: 'Climb the stairs inside Block A to reach the upper gallery overlooking campus.',
  },
  {
    id: 'crest_temple_garden',
    name: 'Crest of Serenity',
    hint: 'Behind the peaceful College Temple garden',
    position: [-95, 1.3, 20],
    kind: 'crest',
    lore: 'Tucked quietly among the sacred trees behind SAITM Mandir.',
  },
  {
    id: 'crest_hostel_park',
    name: 'Crest of Brotherhood',
    hint: 'In the garden between Columbus & Xavier Hostels',
    position: [-28, 1.3, -96],
    kind: 'crest',
    lore: 'Celebrates late-night hostel guitar jams and exam-eve chai sessions.',
  },
  {
    id: 'crest_cricket_pavilion',
    name: 'Crest of Spirit',
    hint: 'Along the southern boundary of the Cricket Ground',
    position: [64, 1.3, 108],
    kind: 'crest',
    lore: 'Marks the legendary last-ball six from the annual SAITM Premier League.',
  },
  {
    id: 'crest_outdoor_zone',
    name: 'Crest of Horizon',
    hint: 'West of the Basketball Court in the shaded park',
    position: [-82, 1.3, 86],
    kind: 'crest',
    lore: 'A peaceful sunset spot cherished by graduating seniors.',
  },
];

export const CANTEEN_MENU: CanteenMenuItem[] = [
  {
    id: 'samosa',
    name: 'Crispy Aloo Samosa (2 pcs)',
    price: 30,
    emoji: '🥟',
    description: 'Golden flaky samosas served hot with mint & tamarind chutney.',
    energyBoost: '+15 Campus Spirit',
  },
  {
    id: 'masala_chai',
    name: 'Kulhad Masala Chai',
    price: 20,
    emoji: '☕',
    description: 'Steaming ginger-cardamom tea in an earthen clay cup.',
    energyBoost: '+20 Focus',
  },
  {
    id: 'cold_coffee',
    name: 'Frothy Cold Coffee',
    price: 55,
    emoji: '🧋',
    description: 'Thick iced coffee topped with chocolate drizzle — student favorite!',
    energyBoost: '+30 Speed Boost Vibe',
  },
  {
    id: 'chole_bhature',
    name: 'Special Chole Bhature',
    price: 75,
    emoji: '🍛',
    description: 'Fluffy bhature paired with spicy Amritsari chole and pickled onions.',
    energyBoost: '+40 Full Meal',
  },
  {
    id: 'veg_burger',
    name: 'SAITM Crispy Veg Burger',
    price: 60,
    emoji: '🍔',
    description: 'Toasted bun, crunchy patty, fresh lettuce, and tangy house sauce.',
    energyBoost: '+25 Energy',
  },
  {
    id: 'maggi',
    name: 'Cheese Masala Maggi',
    price: 45,
    emoji: '🍜',
    description: 'Hostel classic loaded with veggies, butter, and melted cheese.',
    energyBoost: '+25 Nostalgia',
  },
];

export const NPCS: NPCDefinition[] = [
  {
    id: 'npc_guard_gate',
    name: 'Rajesh Singh',
    role: 'guard',
    roleLabel: 'Campus Security Guard',
    position: [7.5, 0, 100],
    rotationY: -0.6,
    shirtColor: '#1e3a5f',
    pantsColor: '#172554',
    skinColor: '#c68642',
    hairColor: '#1c1917',
    gender: 'male',
    locationId: 'main_gate',
    greeting:
      'Welcome to St. Andrews Institute of Technology & Management! Keep your ID card ready and enjoy exploring the SAITM campus.',
    options: [
      {
        label: 'Where is Block A for my first class?',
        reply:
          'Walk straight north along the Main Avenue past the Central Fountain. Block A is the big blue-trimmed flagship building right ahead!',
        action: 'track_mission',
        missionId: 'mission_classroom',
      },
      {
        label: 'Where are the sports grounds?',
        reply:
          'The Football Ground is east of the Canteen, the Cricket Oval is southeast near the gate, and the Basketball Court is to the southwest.',
        action: 'track_mission',
        missionId: 'mission_sports',
      },
      { label: 'Thanks, have a great shift!', reply: 'Stay safe and have a wonderful day at SAITM!', action: 'close' },
    ],
  },
  {
    id: 'npc_prof_sharma',
    name: 'Prof. Arvind Sharma',
    role: 'teacher',
    roleLabel: 'HOD — Computer Science',
    position: [5.5, 0, -29],
    rotationY: 0,
    shirtColor: '#e2e8f0',
    pantsColor: '#334155',
    skinColor: '#d49a6a',
    hairColor: '#475569',
    gender: 'male',
    locationId: 'block_a',
    greeting:
      'Good day! Welcome to Academic Block A. Our Data Structures & AI orientation is happening right inside Room A-101.',
    options: [
      {
        label: 'Where exactly is Room A-101?',
        reply:
          'Step right through the main entrance behind me and turn left! You can also take the interior stairs to the 2nd floor gallery.',
        action: 'track_mission',
        missionId: 'mission_classroom',
      },
      {
        label: 'Tell me about the five Academic Blocks.',
        reply:
          'Block A is CSE, Block B is IT & AI, Block C is Electronics & Robotics, Block D is Mechanical & Civil, and Block E is Management. Try visiting all five!',
        action: 'track_mission',
        missionId: 'mission_blocks',
      },
      { label: 'Thank you, Professor!', reply: 'Keep innovating! See you in lecture.', action: 'close' },
    ],
  },
  {
    id: 'npc_prof_mehta',
    name: 'Dr. Kavita Mehta',
    role: 'teacher',
    roleLabel: 'Faculty — Robotics & ECE',
    position: [34, 0, -30],
    rotationY: 0.2,
    shirtColor: '#0d9488',
    pantsColor: '#1e293b',
    skinColor: '#d9a074',
    hairColor: '#1c1917',
    gender: 'female',
    locationId: 'block_c',
    greeting:
      'Hello! Block C is buzzing today — our students are calibrating autonomous rovers for the annual SAITM Tech Fest.',
    options: [
      {
        label: 'Can I explore inside the blocks?',
        reply:
          'Of course! All five academic blocks have open corridors, classrooms, and upper stairs you can walk right into.',
      },
      { label: 'Sounds awesome!', reply: 'Drop by the Robotics Club anytime!', action: 'close' },
    ],
  },
  {
    id: 'npc_librarian',
    name: 'Mrs. Sunita Verma',
    role: 'librarian',
    roleLabel: 'Chief Librarian',
    position: [-26.5, 0, 12.5],
    rotationY: 1.5,
    shirtColor: '#7c3aed',
    pantsColor: '#1e1b4b',
    skinColor: '#d59a6e',
    hairColor: '#292524',
    gender: 'female',
    locationId: 'library',
    greeting:
      'Shhh… welcome to the SAITM Library! Three rare glowing volumes were misplaced between the aisles today. Could you help locate them?',
    options: [
      {
        label: 'I’ll find the 3 rare books!',
        reply:
          'Wonderful! Check the northwest shelf aisle, the central reading table, and the southwest bookshelf corner. Press E near each glowing book.',
        action: 'track_mission',
        missionId: 'mission_library',
      },
      {
        label: 'How many books does the library hold?',
        reply: 'Over 45,000 engineering, management, and research volumes plus digital journals!',
      },
      { label: 'I’ll start searching!', reply: 'Happy reading, scholar!', action: 'close' },
    ],
  },
  {
    id: 'npc_canteen_staff',
    name: 'Ramesh Bhaiya',
    role: 'canteen_staff',
    roleLabel: 'SAITM Canteen Chef',
    position: [40.5, 0, 16],
    rotationY: -Math.PI / 2,
    shirtColor: '#f59e0b',
    pantsColor: '#1f2937',
    skinColor: '#be7c45',
    hairColor: '#111827',
    gender: 'male',
    locationId: 'canteen',
    greeting:
      'Namaste! Fresh samosas just came out of the kadhai and kulhad masala chai is piping hot. What can I get you today?',
    options: [
      {
        label: 'Open the Canteen Menu to order!',
        reply: 'Coming right up! Take a look at today’s menu.',
        action: 'open_canteen',
      },
      {
        label: 'What’s the most popular item?',
        reply: 'Students can’t get enough of our Frothy Cold Coffee and Cheese Masala Maggi!',
      },
      { label: 'Maybe later, thanks!', reply: 'Anytime! The canteen is always open for you.', action: 'close' },
    ],
  },
  {
    id: 'npc_student_quad_1',
    name: 'Aarav Patel',
    role: 'student',
    roleLabel: 'B.Tech CSE — 3rd Year',
    position: [-8, 0, 32],
    patrolPoints: [
      [-10, 0, 32],
      [10, 0, 32],
      [10, 0, 0],
      [-10, 0, 0],
    ],
    shirtColor: '#2563eb',
    pantsColor: '#1e293b',
    skinColor: '#d19361',
    hairColor: '#1c1917',
    gender: 'male',
    locationId: 'central_quad',
    greeting:
      'Hey! Loving the vibe at the Central Quad today? I heard there are 6 hidden Golden SAITM Crests scattered in secret spots around campus!',
    options: [
      {
        label: 'Give me a hint for the hidden crests!',
        reply:
          'Check behind the College Temple, upstairs on Block A’s 2nd floor gallery, and in the park between Columbus and Xavier Hostels!',
        action: 'track_mission',
        missionId: 'mission_secrets',
      },
      {
        label: 'Have you visited the College Temple?',
        reply:
          'Yes! Ringing the brass bell at SAITM Mandir right before exams is practically a campus tradition.',
        action: 'track_mission',
        missionId: 'mission_temple',
      },
      { label: 'Catch you later!', reply: 'See you around campus!', action: 'close' },
    ],
  },
  {
    id: 'npc_student_quad_2',
    name: 'Ananya Verma',
    role: 'student',
    roleLabel: 'BBA — Cultural Club Lead',
    position: [12, 0, 56],
    patrolPoints: [
      [12, 0, 56],
      [-26, 0, 56],
      [-26, 0, 36],
      [12, 0, 36],
    ],
    shirtColor: '#ec4899',
    pantsColor: '#312e81',
    skinColor: '#e0ac7c',
    hairColor: '#271a13',
    gender: 'female',
    locationId: 'central_quad',
    greeting:
      'Hi! We’re planning the annual SAITM Fiesta at the amphitheatre and playgrounds. Have you checked out the Football and Basketball courts yet?',
    options: [
      {
        label: 'Tell me about the sports challenges!',
        reply:
          'Run up to the football on the East pitch to dribble or press E to shoot a rocket into the goal! Or try shooting hoops on the Basketball Court.',
        action: 'track_mission',
        missionId: 'mission_sports',
      },
      { label: 'See you at the fest!', reply: 'Don’t forget to grab a cold coffee from the canteen!', action: 'close' },
    ],
  },
  {
    id: 'npc_student_academic',
    name: 'Rohan Malhotra',
    role: 'student',
    roleLabel: 'B.Tech IT — 2nd Year',
    position: [-24, 0, -20],
    patrolPoints: [
      [-60, 0, -20],
      [55, 0, -20],
    ],
    shirtColor: '#10b981',
    pantsColor: '#1f2937',
    skinColor: '#c98a55',
    hairColor: '#111827',
    gender: 'male',
    locationId: 'block_b',
    greeting:
      'Walking between Block D and Block E really gets your steps in! Press SHIFT to sprint when you’re late for an 8:30 AM lecture.',
    options: [
      {
        label: 'Any tips for exploring fast?',
        reply: 'Press M anytime to open the Campus Map — you can even click any building to set a glowing waypoint or Fast Travel there!',
      },
      { label: 'Thanks for the tip!', reply: 'Good luck with classes!', action: 'close' },
    ],
  },
  {
    id: 'npc_student_canteen',
    name: 'Priya Nair',
    role: 'student',
    roleLabel: 'B.Tech AI — 4th Year',
    position: [31, 0, 19.5],
    rotationY: 0.7,
    shirtColor: '#f43f5e',
    pantsColor: '#1e293b',
    skinColor: '#c2804d',
    hairColor: '#18181b',
    gender: 'female',
    locationId: 'canteen',
    greeting:
      'Best cold coffee in Gurgaon is right here at SAITM Canteen! Talk to Ramesh Bhaiya at the counter to place your order.',
    options: [
      {
        label: 'Let me order something!',
        reply: 'Go for the Samosa + Masala Chai combo — unbeatable!',
        action: 'open_canteen',
      },
      { label: 'Enjoy your snack!', reply: 'Thanks! See you in the lab!', action: 'close' },
    ],
  },
  {
    id: 'npc_student_library',
    name: 'Siddharth Rao',
    role: 'student',
    roleLabel: 'M.Tech Research Scholar',
    position: [-30, 0, 19.5],
    rotationY: -0.9,
    shirtColor: '#6366f1',
    pantsColor: '#0f172a',
    skinColor: '#d19462',
    hairColor: '#1c1917',
    gender: 'male',
    locationId: 'library',
    greeting:
      'Quiet focus in the library is unmatched. I spotted a golden glow near the back shelves earlier — must be one of the rare books!',
    options: [
      { label: 'I’ll go check the shelves!', reply: 'Good luck finding all three books!', action: 'close' },
    ],
  },
  {
    id: 'npc_hostel_columbus',
    name: 'Kabir Joshi',
    role: 'hostel_student',
    roleLabel: 'Columbus Hostel Resident',
    position: [-52, 0, -83],
    patrolPoints: [
      [-64, 0, -83],
      [-44, 0, -83],
    ],
    shirtColor: '#3b82f6',
    pantsColor: '#1e293b',
    skinColor: '#c98b5b',
    hairColor: '#1c1917',
    gender: 'male',
    locationId: 'hostel_columbus',
    greeting:
      'Welcome to Columbus Hostel! Evening volleyball matches and midnight Maggi parties happen right out here in our garden.',
    options: [
      {
        label: 'Where are the other two hostels?',
        reply:
          'Xavier Boys Hostel is right in the middle to the east, and Girls Hostel is further east along Hostel Road.',
        action: 'track_mission',
        missionId: 'mission_hostels',
      },
      { label: 'Cool place!', reply: 'Drop by anytime!', action: 'close' },
    ],
  },
  {
    id: 'npc_hostel_xavier',
    name: 'Vikram Deshmukh',
    role: 'hostel_student',
    roleLabel: 'Xavier Boys Hostel Captain',
    position: [4, 0, -83],
    rotationY: -0.3,
    shirtColor: '#0ea5e9',
    pantsColor: '#0f172a',
    skinColor: '#b97744',
    hairColor: '#111827',
    gender: 'male',
    locationId: 'hostel_xavier',
    greeting:
      'Yo! This is Xavier Boys Hostel — home of half the SAITM football and cricket squad. Fancy a match down at the playgrounds?',
    options: [
      {
        label: 'Count me in for the sports challenge!',
        reply: 'Head southeast to the Football Ground or Cricket Oval and show us what you’ve got!',
        action: 'track_mission',
        missionId: 'mission_sports',
      },
      { label: 'See you on the field!', reply: 'Bring your A-game!', action: 'close' },
    ],
  },
  {
    id: 'npc_hostel_girls',
    name: 'Meera Kapoor',
    role: 'hostel_student',
    roleLabel: 'Girls Hostel Representative',
    position: [52, 0, -83],
    patrolPoints: [
      [44, 0, -83],
      [64, 0, -83],
    ],
    shirtColor: '#db2777',
    pantsColor: '#1e293b',
    skinColor: '#dfb086',
    hairColor: '#271a13',
    gender: 'female',
    locationId: 'hostel_girls',
    greeting:
      'Welcome to the Girls Hostel wing! Our courtyard garden looks extra magical during sunset when the campus street lights switch on.',
    options: [
      {
        label: 'Can I change the time of day?',
        reply: 'Yes! Open Settings (ESC) anytime to experience Dawn, Noon, Golden Sunset, or Starry Night — or even campus rain!',
      },
      { label: 'It looks lovely!', reply: 'Enjoy your campus adventure!', action: 'close' },
    ],
  },
  {
    id: 'npc_guard_hostel',
    name: 'Suresh Yadav',
    role: 'guard',
    roleLabel: 'Hostel Security Guard',
    position: [40, 0, -86],
    rotationY: 0.4,
    shirtColor: '#1e3a5f',
    pantsColor: '#172554',
    skinColor: '#bd7c46',
    hairColor: '#1c1917',
    gender: 'male',
    locationId: 'hostel_girls',
    greeting:
      'Evening! All three SAITM hostels have 24/7 security and lush walking trails along Hostel Road.',
    options: [
      { label: 'Everything looks well managed!', reply: 'Always keeping our SAITM students safe!', action: 'close' },
    ],
  },
  {
    id: 'npc_sports_coach',
    name: 'Coach Devendra',
    role: 'teacher',
    roleLabel: 'Sports Director',
    position: [68, 0, 12],
    rotationY: 1.2,
    shirtColor: '#dc2626',
    pantsColor: '#111827',
    skinColor: '#b7743f',
    hairColor: '#18181b',
    gender: 'male',
    locationId: 'football_ground',
    greeting:
      'Ready to sweat? Step onto the Football Ground and kick the ball into either goal, try batting at the Cricket Oval, or sink a three-pointer at the Basketball Court!',
    options: [
      {
        label: 'How do I score in Football?',
        reply:
          'Walk into the football to dribble it, or get close and press E to take a powerful curved shot toward the nearest goal!',
      },
      { label: 'Let’s play!', reply: 'Go win it for SAITM!', action: 'close' },
    ],
  },
];

/**
 * Generates solid AABB colliders for all buildings while keeping doorways
 * completely open so the player can walk smoothly inside Academic Blocks,
 * Library, Canteen, and up onto the Temple plinth!
 */
export function buildCampusColliders(): ColliderBox[] {
  const boxes: ColliderBox[] = [];

  // 1. Five Academic Blocks — enterable ground floor + 2nd floor outer perimeter
  for (const b of ACADEMIC_BLOCKS) {
    const [cx, , cz] = b.position;
    const hw = b.width / 2;
    const hd = b.depth / 2;
    const doorHalf = 2.4;
    const t = 0.65;

    // Back wall
    boxes.push({
      id: `${b.id}_back`,
      minX: cx - hw,
      maxX: cx + hw,
      minZ: cz - hd,
      maxZ: cz - hd + t,
    });
    // Left wall
    boxes.push({
      id: `${b.id}_left`,
      minX: cx - hw,
      maxX: cx - hw + t,
      minZ: cz - hd,
      maxZ: cz + hd,
    });
    // Right wall
    boxes.push({
      id: `${b.id}_right`,
      minX: cx + hw - t,
      maxX: cx + hw,
      minZ: cz - hd,
      maxZ: cz + hd,
    });
    // Front wall left of doorway
    boxes.push({
      id: `${b.id}_front_l`,
      minX: cx - hw,
      maxX: cx - doorHalf,
      minZ: cz + hd - t,
      maxZ: cz + hd,
    });
    // Front wall right of doorway
    boxes.push({
      id: `${b.id}_front_r`,
      minX: cx + doorHalf,
      maxX: cx + hw,
      minZ: cz + hd - t,
      maxZ: cz + hd,
    });
  }

  // 2. Central Library (center [-34, 0, 16], size 24x18, open door facing East +X at x=-22, z=16)
  {
    const cx = -34,
      cz = 16,
      hw = 12,
      hd = 9,
      t = 0.65,
      doorHalf = 2.6;
    boxes.push({ id: 'lib_west', minX: cx - hw, maxX: cx - hw + t, minZ: cz - hd, maxZ: cz + hd });
    boxes.push({ id: 'lib_north', minX: cx - hw, maxX: cx + hw, minZ: cz - hd, maxZ: cz - hd + t });
    boxes.push({ id: 'lib_south', minX: cx - hw, maxX: cx + hw, minZ: cz + hd - t, maxZ: cz + hd });
    boxes.push({
      id: 'lib_east_n',
      minX: cx + hw - t,
      maxX: cx + hw,
      minZ: cz - hd,
      maxZ: cz - doorHalf,
    });
    boxes.push({
      id: 'lib_east_s',
      minX: cx + hw - t,
      maxX: cx + hw,
      minZ: cz + doorHalf,
      maxZ: cz + hd,
    });
  }

  // 3. SAITM Canteen (center [34, 0, 16], size 22x16, wide open front facing West -X at x=23, z=16)
  {
    const cx = 34,
      cz = 16,
      hw = 11,
      hd = 8,
      t = 0.65,
      doorHalf = 3.2;
    boxes.push({ id: 'can_east', minX: cx + hw - t, maxX: cx + hw, minZ: cz - hd, maxZ: cz + hd });
    boxes.push({ id: 'can_north', minX: cx - hw, maxX: cx + hw, minZ: cz - hd, maxZ: cz - hd + t });
    boxes.push({ id: 'can_south', minX: cx - hw, maxX: cx + hw, minZ: cz + hd - t, maxZ: cz + hd });
    boxes.push({
      id: 'can_west_n',
      minX: cx - hw,
      maxX: cx - hw + t,
      minZ: cz - hd,
      maxZ: cz - doorHalf,
    });
    boxes.push({
      id: 'can_west_s',
      minX: cx - hw,
      maxX: cx - hw + t,
      minZ: cz + doorHalf,
      maxZ: cz + hd,
    });
    // Serving counter inside canteen
    boxes.push({
      id: 'can_counter',
      minX: cx + 5.6,
      maxX: cx + 7.2,
      minZ: cz - 5.2,
      maxZ: cz + 5.2,
    });
  }

  // 4. College Temple sanctum core (center [-84, 0, 20] — plinth & porch walkable, sanctum wall solid)
  boxes.push({
    id: 'temple_sanctum',
    minX: -88.5,
    maxX: -81.5,
    minZ: 16.5,
    maxZ: 23.5,
  });

  // 5. Three Hostels (solid main blocks with walkable front entrance porches)
  for (const h of HOSTELS) {
    const [cx, , cz] = h.position;
    const hw = h.width / 2;
    const hd = h.depth / 2;
    boxes.push({
      id: `${h.id}_body`,
      minX: cx - hw,
      maxX: cx + hw,
      minZ: cz - hd,
      maxZ: cz + hd,
    });
  }

  // 6. Central Fountain basin
  boxes.push({
    id: 'central_fountain',
    minX: -4.2,
    maxX: 4.2,
    minZ: 11.8,
    maxZ: 20.2,
  });

  // 7. Main Gate pillars (terracotta outer + central divider pillar)
  boxes.push({ id: 'gate_pillar_l', minX: -12, maxX: -7.5, minZ: 105.5, maxZ: 109.5 });
  boxes.push({ id: 'gate_pillar_r', minX: 7.5, maxX: 12, minZ: 105.5, maxZ: 109.5 });

  // 8. Parked Yellow SAITM College Buses along East side of Main Avenue
  boxes.push({ id: 'saitm_bus_1', minX: 11.2, maxX: 15.6, minZ: 88.5, maxZ: 97.5 });
  boxes.push({ id: 'saitm_bus_2', minX: 11.2, maxX: 15.6, minZ: 76.5, maxZ: 85.5 });
  boxes.push({ id: 'saitm_bus_3', minX: 11.2, maxX: 15.6, minZ: 64.5, maxZ: 73.5 });

  return boxes;
}

/**
 * Walkable elevated surfaces: Temple steps & plinth, plus Block A–E interior staircases & 2nd floor gallery!
 */
export function buildWalkableSurfaces(): WalkableSurface[] {
  const surfaces: WalkableSurface[] = [
    // Temple approach ramp (East side, walking west from x=-71.5 to x=-75 climbs y=0 -> y=0.8)
    {
      id: 'temple_stairs',
      minX: -75.2,
      maxX: -71.5,
      minZ: 17.2,
      maxZ: 22.8,
      type: 'rampX',
      yStart: 0.8,
      yEnd: 0,
    },
    // Temple raised marble plinth
    {
      id: 'temple_plinth',
      minX: -91,
      maxX: -75,
      minZ: 13,
      maxZ: 27,
      type: 'flat',
      yStart: 0.8,
      yEnd: 0.8,
    },
  ];

  // Add walkable stairs & 2nd floor gallery inside all Academic Blocks
  for (const b of ACADEMIC_BLOCKS) {
    const [cx, , cz] = b.position;
    const hw = b.width / 2;
    // Staircase on right-back side climbing along X from right to left (or Z from front to back)
    // Ramp climbs from z = cz + 3.5 (y=0) to z = cz - 5.5 (y=4.0) on the right corridor
    surfaces.push({
      id: `${b.id}_stair_ramp`,
      minX: cx + hw - 4.2,
      maxX: cx + hw - 1.0,
      minZ: cz - 5.5,
      maxZ: cz + 3.5,
      type: 'rampZ',
      yStart: 4.0,
      yEnd: 0.0,
    });
    // 2nd-floor walkable gallery slab (back & left side)
    surfaces.push({
      id: `${b.id}_floor2_back`,
      minX: cx - hw + 0.7,
      maxX: cx + hw - 0.7,
      minZ: cz - 6.3,
      maxZ: cz - 4.2,
      type: 'flat',
      yStart: 4.0,
      yEnd: 4.0,
    });
    surfaces.push({
      id: `${b.id}_floor2_left`,
      minX: cx - hw + 0.7,
      maxX: cx - 1.5,
      minZ: cz - 6.3,
      maxZ: cz + 5.8,
      type: 'flat',
      yStart: 4.0,
      yEnd: 4.0,
    });
  }

  return surfaces;
}

export const CAMPUS_COLLIDERS = buildCampusColliders();
export const WALKABLE_SURFACES = buildWalkableSurfaces();
