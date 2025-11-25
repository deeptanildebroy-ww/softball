const softballLineup = {
  // Batting order (1-9) + Flex (10)
  lineup: [
    {
      battingOrder: 1,
      player: "Sarah Johnson",
      position: "LF",
      starter: true,
      batting: true,
      fielding: true,
      type: "regular"
    },
    {
      battingOrder: 2,
      player: "Mike Chen",
      position: "SS",
      starter: true,
      batting: true,
      fielding: true,
      type: "regular"
    },
    {
      battingOrder: 3,
      player: "Lisa Martinez",
      position: "CF",
      starter: true,
      batting: true,
      fielding: true,
      type: "regular"
    },
    {
      battingOrder: 4,
      player: "Emma Davis",
      position: "1B",
      starter: true,
      batting: true,
      fielding: true,
      type: "regular"
    },
    {
      battingOrder: 5,
      player: "Jake Wilson",
      position: "2B",
      starter: true,
      batting: true,
      fielding: true,
      type: "regular"
    },
    {
      battingOrder: 6,
      player: "Anna Rodriguez",
      position: "3B",
      starter: true,
      batting: true,
      fielding: true,
      type: "regular"
    },
    {
      battingOrder: 7,
      player: "Casey Thompson",
      position: null,
      starter: true,
      batting: true,
      fielding: false,
      type: "DP"  // Designated Player - bats only
    },
    {
      battingOrder: 8,
      player: "Tom Anderson",
      position: "RF",
      starter: true,
      batting: true,
      fielding: true,
      type: "regular"
    },
    {
      battingOrder: 9,
      player: "Zoe Parker",
      position: "P",
      starter: true,
      batting: true,
      fielding: true,
      type: "regular"
    },
    {
      battingOrder: 10,
      player: "Cameron Lee",
      position: "C",
      starter: true,
      batting: false,
      fielding: true,
      type: "FLEX"  // Flex Player - fields only
    }
  ],

  // Field positions (always 9 players)
  fieldPositions: {
    P: "Zoe Parker",
    C: "Cameron Lee",      // Flex player at Catcher
    "1B": "Emma Davis",
    "2B": "Jake Wilson",
    "3B": "Anna Rodriguez",
    SS: "Mike Chen",
    LF: "Sarah Johnson",
    CF: "Lisa Martinez",
    RF: "Tom Anderson"
  },

  // Bench players
  bench: [
    { name: "Jack Miller", starter: false, subsUsed: 0 },
    { name: "Kelly Brown", starter: false, subsUsed: 0 },
    { name: "Ryan White", starter: false, subsUsed: 0 },
    { name : "David Williams",starter: false, subsUsed: 0 }
  ],

  // Game status tracking
  status: {
    reentries: {
      "Sarah Johnson": 0,
      "Mike Chen": 0,
      "Lisa Martinez": 0,
      "Emma Davis": 0,
      "Jake Wilson": 0,
      "Anna Rodriguez": 0,
      "Casey Thompson": 0,    // DP
      "Tom Anderson": 0,
      "Zoe Parker": 0,
      "Cameron Lee": 0        // Flex
    },
    subsUsed: {
      "Jack Miller": 0,
      "Kelly Brown": 0,
      "Ryan White": 0
    },
    flexInField: true,      // Cameron Lee is fielding
    dpInField: false,       // Casey Thompson is batting only
    ops: [],                // No offensive-only players yet
    currentInning: 1,
    activePlayerCount: 10   // 9 regular + 1 Flex
  }
};

