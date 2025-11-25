
type FieldConfig = {

}

interface PlayerInfo<T> {
  id : number | string,
  name : string,
  fielding_position : string,
  status : 0 | 1
}


const dummyLineup = {
  // Batting lineup: 9 regular spots + Flex (10)
  lineup: {
    1: { player: "Sarah", position: "LF", starter: true, batting: true, fielding: true },
    2: { player: "Mike", position: "SS", starter: true, batting: true, fielding: true },
    3: { player: "Lisa", position: "CF", starter: true, batting: true, fielding: true },
    4: { player: "Emma", position: "1B", starter: true, batting: true, fielding: true },
    5: { player: "Jake", position: "2B", starter: true, batting: true, fielding: true },
    6: { player: "Anna", position: "3B", starter: true, batting: true, fielding: true },
    7: { player: "Casey", dp: true, starter: true, batting: true, fielding: false }, // DP bats only
    8: { player: "Tom", position: "RF", starter: true, batting: true, fielding: true },
    9: { player: "Zoe", position: "P", starter: true, batting: true, fielding: true },
    10: { player: "Cameron", flex: true, starter: true, batting: false, fielding: true } // Flex fields only
  },

  // Current field positions (always 9)
  fieldPositions: {
    P: "Zoe",
    C: "Cameron",  // Flex at Catcher
    "1B": "Emma",
    "2B": "Jake",
    "3B": "Anna",
    SS: "Mike",
    LF: "Sarah",
    CF: "Lisa",
    RF: "Tom"
  },

  // Bench players (unlimited but sub limit applies)
  bench: [
    "Bench1-Jack",
    "Bench2-Kelly",
    "Bench3-Ryan"
  ],

  // Game status tracking
  status: {
    reentries: { "Sarah": 0, "Mike": 0, "Lisa": 1, "Casey": 0, "Cameron": 0 }, // Lisa used re-entry
    subsUsed: { "Bench1-Jack": 0, "Bench2-Kelly": 1 }, // Kelly used sub
    flexInField: true,    // Cameron fielding at C
    dpInField: false,     // Casey batting only (spot 7)
    ops: []               // No OPs yet
  }
};
0
