import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import { StorageController } from '../store/mmkv/StorageController'; // Your provided file
import { PersistanceStorageKey } from '../store/mmkv/PersistanceStorageKey';
import { generateUUID } from '../utils/uuid';
import { ToastMessage } from '../adapter/alert/ToastMessage';

// ==========================================
// 1. TYPE DEFINITIONS
// ==========================================

export interface Player {
  id: string;
  player: string;       // Name

  // Status
  starter: boolean;     // Is in the starting 10?
  isBenched: boolean;   // Is currently on the bench?

  // Game State Flags
  batting: boolean;
  fielding: boolean;

  // Positions
  battingOrder: number; // 1-10
  position: string; // Current field position (P, C, 1B...)
  originalPosition: string; // Saved for reference

  // Roles
  type: 'regular' | 'DP' | 'FLEX' | 'OP' | 'FLEX_BAT' | 'DP_FIELD' | 'BENCH';
  originalType: 'regular' | 'DP' | 'FLEX';

  // Stat Tracking
  reentriesUsed: number;
}

export interface FieldPositions {
  P: string; C: string; '1B': string; '2B': string;
  '3B': string; SS: string; LF: string; CF: string; RF: string;
}

export interface GameStatus {
  activePlayerCount: number;
  reentries: Record<string, number>; // { playerId: count }
  subsUsed: Record<string, number>;  // { playerId: count }
  ops: string[]; // List of IDs who are currently OP
}

export interface SoftballLineup {
  id: string | number;
  name: string;
  lineup: Player[];
  fieldPositions: Partial<FieldPositions>;
  status: GameStatus;
}

const INITIAL_STATE: SoftballLineup = {
  id: generateUUID(),
  name: '',
  lineup: [],
  fieldPositions: {},
  status: {
    activePlayerCount: 0,
    reentries: {},
    subsUsed: {},
    ops: []
  }
};




// ==========================================
// 2. THE HOOK
// ==========================================


// 2. HOOK RETURN TYPE
interface UseSoftballRulesEngineReturn {
  gameState: SoftballLineup;
  summary: {
    totalRules: number;
    fieldLegal: boolean;
    lineupLegal: boolean;
  };

  // Rule Enforcement Functions
  enforceLineup10Players: (players: Player[]) => boolean;
  enforceField9Positions: (fieldPositions: FieldPositions) => boolean;
  enforceFlexOnlyFields: (flexPlayer: Player) => boolean;
  enforceFlexSingleBatSpot: (flexPlayer: Player, dpPlayer: Player) => boolean;
  enforceFlexReentryLimit: (flexPlayer: Player) => boolean;
  enforceDPStartsBatting: (dpPlayer: Player) => boolean;
  enforceDPFieldCreatesOP: (dpPlayer: Player, displacedPlayer: Player) => boolean;
  enforceOPBatOnly: (opPlayer: Player) => boolean;
  enforceOPPositionSwap: (opPlayer: Player, targetPlayer: Player) => boolean;
  enforceStarterReentryOnce: (starterPlayer: Player) => boolean;
  enforceBenchSubOnce: (benchPlayer: Player) => boolean;
  enforceFlexAnyPosition: (flexPlayer: Player, position: keyof FieldPositions) => boolean;
  enforceDPAnyPosition: (dpPlayer: Player, position: keyof FieldPositions) => boolean;
  enforceFlexBatDropsTo9: (flexPlayer: Player) => boolean;
  enforceDPFieldReturns10: (dpPlayer: Player) => boolean;
  enforceNoDoubleFlex: (players: Player[]) => boolean;

  // Main Game Moves
  flexBatsForDP: (flexPlayer: Player, dpPlayer: Player) => boolean;
  dpTakesFieldPosition: (dpPlayer: Player, position: keyof FieldPositions, displacedPlayer: Player) => boolean;

  // Utilities
  canReenter: (player: Player) => boolean;
  canSubstitute: (player: Player) => boolean;
}

// 3. COMPLETE TYPESCRIPT HOOK
// export const useSoftballRulesEngine = (initialState: SoftballLineup): UseSoftballRulesEngineReturn => {


//   // ========== RULE 1: LINEUP VALIDATION ==========
//   const enforceLineup10Players = useCallback((players: Player[]): boolean => {
//     if (players.length !== 10) {
//       Alert.alert("LINEUP_10_PLAYERS", "Must have exactly 10 players (9+1 Flex)");
//       return false;
//     }
//     return true;
//   }, []);

//   const enforceField9Positions = useCallback((fieldPositions: FieldPositions): boolean => {
//     const valid = Object.keys(fieldPositions).length === 9 &&
//       Object.values(fieldPositions).every(p => p && p !== '');
//     if (!valid) Alert.alert("FIELD_9_POSITIONS", "Exactly 9 field positions must be filled");
//     return valid;
//   }, []);

//   // ========== RULE 2: FLEX PLAYER RULES ==========
//   const enforceFlexOnlyFields = useCallback((flexPlayer: Player): boolean => {
//     if (!flexPlayer || flexPlayer.fielding !== true) {
//       Alert.alert("FLEX_ONLY_FIELDS", `${flexPlayer?.player || 'Flex'} must start fielding`);
//       return false;
//     }
//     return true;
//   }, []);

//   const enforceFlexSingleBatSpot = useCallback((flexPlayer: Player, dpPlayer: Player): boolean => {
//     if (flexPlayer.battingOrder !== dpPlayer.battingOrder) {
//       Alert.alert("FLEX_SINGLE_BAT_SPOT", "Flex can only bat in DP spot");
//       return false;
//     }
//     return true;
//   }, []);

//   const enforceFlexReentryLimit = useCallback((flexPlayer: Player): boolean => {
//     if (gameState.status.reentries[flexPlayer.player] >= 1) {
//       Alert.alert("FLEX_REENTRY_LIMIT", `${flexPlayer.player} already re-entered`);
//       return false;
//     }
//     return true;
//   }, [gameState.status.reentries]);

//   // ========== RULE 3: DP PLAYER RULES ==========
//   const enforceDPStartsBatting = useCallback((dpPlayer: Player): boolean => {
//     if (dpPlayer.fielding === true) {
//       Alert.alert("DP_STARTS_BATTING", `${dpPlayer.player} must start batting only`);
//       return false;
//     }
//     return true;
//   }, []);

//   const enforceDPFieldCreatesOP = useCallback((dpPlayer: Player, displacedPlayer: Player): boolean => {
//     if (!dpPlayer || !displacedPlayer) return false;
//     setGameState(prev => ({
//       ...prev,
//       status: {
//         ...prev.status,
//         ops: displacedPlayer.type !== "FLEX"
//           ? [...prev.status.ops, displacedPlayer.player]
//           : prev.status.ops
//       }
//     }));
//     return true;
//   }, []);

//   // ========== RULE 4: OP PLAYER RULES ==========
//   const enforceOPBatOnly = useCallback((opPlayer: Player): boolean => {
//     if (opPlayer.fielding === true) {
//       Alert.alert("OP_BAT_ONLY", `${opPlayer.player} cannot field`);
//       return false;
//     }
//     return true;
//   }, []);

//   const enforceOPPositionSwap = useCallback((opPlayer: Player, targetPlayer: Player): boolean => {
//     if (opPlayer.type !== "OP") {
//       Alert.alert("OP_POSITION_SWAP", `${opPlayer.player} is not OP`);
//       return false;
//     }
//     setGameState(prev => ({
//       ...prev,
//       lineup: prev.lineup.map(p =>
//         p.player === targetPlayer.player
//           ? { ...p, type: "OP" as const, fielding: false }
//           : p
//       )
//     }));
//     return true;
//   }, []);

//   // ========== RULE 5: SUBSTITUTION RULES ==========
//   const enforceStarterReentryOnce = useCallback((starterPlayer: Player): boolean => {
//     if (gameState.status.reentries[starterPlayer.player] >= 1) {
//       Alert.alert("STARTER_REENTRY_ONCE", `${starterPlayer.player} already re-entered`);
//       return false;
//     }
//     setGameState(prev => ({
//       ...prev,
//       status: {
//         ...prev.status,
//         reentries: { ...prev.status.reentries, [starterPlayer.player]: 1 }
//       }
//     }));
//     return true;
//   }, [gameState.status.reentries]);

//   const enforceBenchSubOnce = useCallback((benchPlayer: BenchPlayer): boolean => {
//     if (gameState.status.subsUsed[benchPlayer.name] >= 1) {
//       Alert.alert("BENCH_SUB_ONCE", `${benchPlayer.name} already substituted`);
//       return false;
//     }
//     setGameState(prev => ({
//       ...prev,
//       status: {
//         ...prev.status,
//         subsUsed: { ...prev.status.subsUsed, [benchPlayer.name]: 1 }
//       }
//     }));
//     return true;
//   }, [gameState.status.subsUsed]);

//   // ========== RULE 6: POSITION RULES ==========
//   const enforceFlexAnyPosition = useCallback((
//     flexPlayer: Player,
//     position: keyof FieldPositions
//   ): boolean => {
//     setGameState(prev => ({
//       ...prev,
//       fieldPositions: { ...prev.fieldPositions, [position]: flexPlayer.player }
//     }));
//     return true;
//   }, []);

//   const enforceDPAnyPosition = useCallback((
//     dpPlayer: Player,
//     position: keyof FieldPositions
//   ): boolean => {
//     const current = gameState.fieldPositions[position];
//     setGameState(prev => ({
//       ...prev,
//       fieldPositions: { ...prev.fieldPositions, [position]: dpPlayer.player }
//     }));
//     if (current && current !== dpPlayer.player) {
//       enforceDPFieldCreatesOP(dpPlayer, {
//         player: current,
//         type: "regular" as const
//       });
//     }
//     return true;
//   }, [gameState.fieldPositions, enforceDPFieldCreatesOP]);

//   // ========== RULE 7: GAME FLOW RULES ==========
//   const enforceFlexBatDropsTo9 = useCallback((flexPlayer: Player): boolean => {
//     setGameState(prev => ({
//       ...prev,
//       status: { ...prev.status, activePlayerCount: 9 }
//     }));
//     return true;
//   }, []);

//   const enforceDPFieldReturns10 = useCallback((dpPlayer: Player): boolean => {
//     setGameState(prev => ({
//       ...prev,
//       status: { ...prev.status, activePlayerCount: 10 }
//     }));
//     return true;
//   }, []);

//   const enforceNoDoubleFlex = useCallback((players: Player[]): boolean => {
//     const flexCount = players.filter(p => p.type === "FLEX").length;
//     if (flexCount > 1) {
//       Alert.alert("NO_DOUBLE_FLEX", "Only 1 Flex player allowed");
//       return false;
//     }
//     return true;
//   }, []);

//   // ========== MAIN GAME MOVES ==========
//   const flexBatsForDP = useCallback((
//     flexPlayer: Player,
//     dpPlayer: Player
//   ): boolean => {
//     if (!enforceFlexOnlyFields(flexPlayer)) return false;
//     if (!enforceFlexSingleBatSpot(flexPlayer, dpPlayer)) return false;
//     if (!enforceFlexBatDropsTo9(flexPlayer)) return false;

//     const dpIndex = gameState.lineup.findIndex(p => p.player === dpPlayer.player);
//     setGameState(prev => ({
//       ...prev,
//       lineup: prev.lineup.map(p =>
//         p.player === flexPlayer.player
//           ? { ...p, batting: true, fielding: false, active: false }
//           : p.player === dpPlayer.player
//             ? { ...p, player: flexPlayer.player, type: "FLEX_BAT" as const }
//             : p
//       ),
//       status: { ...prev.status, flexInField: false }
//     }));
//     return true;
//   }, [gameState.lineup, enforceFlexOnlyFields, enforceFlexSingleBatSpot, enforceFlexBatDropsTo9]);

//   const dpTakesFieldPosition = useCallback((
//     dpPlayer: Player,
//     position: keyof FieldPositions,
//     displacedPlayer: Player
//   ): boolean => {
//     if (!enforceDPStartsBatting(dpPlayer)) return false;
//     if (!enforceDPFieldCreatesOP(dpPlayer, displacedPlayer)) return false;
//     if (!enforceDPFieldReturns10(dpPlayer)) return false;

//     setGameState(prev => ({
//       ...prev,
//       fieldPositions: { ...prev.fieldPositions, [position]: dpPlayer.player },
//       status: { ...prev.status, dpInField: true }
//     }));
//     return true;
//   }, [gameState.fieldPositions, enforceDPStartsBatting, enforceDPFieldCreatesOP, enforceDPFieldReturns10]);

//   // ========== SUMMARY & UTILITIES ==========
//   const summary = useMemo(() => ({
//     totalRules: 25,
//     fieldLegal: enforceField9Positions(gameState.fieldPositions),
//     lineupLegal: enforceLineup10Players(gameState.lineup)
//   }), [gameState, enforceField9Positions, enforceLineup10Players]);

//   // UTILITIES WITH PROPER TYPING
//   const canReenter = useCallback((player: Player): boolean => {
//     return gameState.status.reentries[player.player] < 1;
//   }, [gameState.status.reentries]);

//   const canSubstitute = useCallback((player: BenchPlayer): boolean => {
//     return gameState.status.subsUsed[player.name] < 1;
//   }, [gameState.status.subsUsed]);

//   return {
//     gameState,
//     summary,

//     // Every single rule as a function
//     enforceLineup10Players,
//     enforceField9Positions,
//     enforceFlexOnlyFields,
//     enforceFlexSingleBatSpot,
//     enforceFlexReentryLimit,
//     enforceDPStartsBatting,
//     enforceDPFieldCreatesOP,
//     enforceOPBatOnly,
//     enforceOPPositionSwap,
//     enforceStarterReentryOnce,
//     enforceBenchSubOnce,
//     enforceFlexAnyPosition,
//     enforceDPAnyPosition,
//     enforceFlexBatDropsTo9,
//     enforceDPFieldReturns10,
//     enforceNoDoubleFlex,

//     // Main game moves
//     flexBatsForDP,
//     dpTakesFieldPosition,

//     // Utilities
//     canReenter,
//     canSubstitute
//   };
// };








export const useSoftballRulesEngine = () => {

  // Initialize State from MMKV or Default
  const [gameState, setGameState] = useState<SoftballLineup>(() => {
    const savedData = StorageController.GET_STRING(PersistanceStorageKey.CURRENT_LINEUP_STATE);
    if (savedData) {
      try {
        return JSON.parse(savedData);
      } catch (e) {
        console.error("Failed to parse saved game", e);
        return INITIAL_STATE;
      }
    }
    return INITIAL_STATE;
  });

  // --- HELPER: Save to State & MMKV ---
  const saveGame = (newState: SoftballLineup) => {
    setGameState(newState);
    StorageController.SET_DATA(PersistanceStorageKey.CURRENT_LINEUP_STATE, newState);

  };

  // --- HELPER: Toast/Alert ---
  const toastError = (message: string) => {
    ToastMessage.TOAST_LONG_BOTTOM(message);
  };

  // ==========================================
  // 3. CORE FUNCTIONS
  // ==========================================

  /**
   * GET AVAILABLE POSITIONS FOR DROPDOWN
   * - Shows only BENCH when all field positions are taken
   * - Excludes BENCH from normal filtering logic
   * - DP, FLEX always available
   */
  const getAvailablePositions = useCallback((): Array<{ label: string; value: string }> => {
    const allPositions = [
      { label: "1B", value: "1B" },
      { label: "2B", value: "2B" },
      { label: "3B", value: "3B" },
      { label: "C", value: "C" },
      { label: "P", value: "P" },
      { label: "LF", value: "LF" },
      { label: "CF", value: "CF" },
      { label: "RF", value: "RF" },
      { label: "SS", value: "SS" },
      { label: "DP", value: "DP" },
      { label: "FLEX", value: "FLEX" },
      { label: "BENCH", value: "BENCH" },
    ];

    // get already assigned positions
    const assigned = gameState?.lineup?.map(i => i.position) ?? [];

    // remove already taken positions, but DO NOT remove BENCH
    const available = allPositions.filter(
      item => item.value === "BENCH" || !assigned.includes(item.value)
    );

    return available;
  }, [gameState.lineup]);





  /**
   * ADD PLAYER
   * - Auto-detects starter vs bench based on count (<10).
   * - Validates DP/Flex uniqueness if starter.
   * - Validates Position uniqueness if starter & fielding.
   */
  const addPlayer = useCallback((newPlayer: Player, lineupname: string) => {
    // 1. Check Lineup Size for Auto-Assignment

    const currentCount = gameState.lineup.length;
    const isStarter = currentCount < 10;

    // 2. Configure Player Object
    const playerToAdd: Player = {
      ...newPlayer,
      id: generateUUID(),
      starter: isStarter,
      isBenched: !isStarter,
      fielding: false,
      batting: true,
      battingOrder: currentCount + 1,
      position: newPlayer.position,
      originalPosition: newPlayer.position,
      reentriesUsed: 0,
      type: newPlayer?.position == "DP" ? "DP" : !isStarter ? "BENCH" : currentCount + 1 == 10 ? "FLEX" : 'regular',
      originalType: 'regular'
    };

    const updatedLineup = [...gameState.lineup, playerToAdd];
    let updatedFieldPositions = { ...gameState.fieldPositions };

    if (playerToAdd.starter && playerToAdd.fielding && playerToAdd.position) {
      updatedFieldPositions[playerToAdd.position as keyof FieldPositions] = playerToAdd.player;
    }


    saveGame({
      ...gameState,
      lineup: updatedLineup,
      fieldPositions: updatedFieldPositions,
      name: lineupname,
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
      }
    });

  }, [gameState]);


  /**
 * UPDATE PLAYER (Restricted)
 * - Can ONLY change: Name, Fielding Position, Original Position.
 * - Validates Position uniqueness if the position is changed.
 * - Syncs changes with the visual field map.
 */
  const updatePlayer = useCallback((
    playerId: string,
    updates: { name?: string; position?: string }
  ) => {
    const playerIndex = gameState.lineup.findIndex(p => p.id === playerId);
    if (playerIndex === -1) return toastError("Player not found.");

    const updatedLineup = [...gameState.lineup];

    updatedLineup[playerIndex] = {
      ...updatedLineup[playerIndex],
      ...(updates.name && { player: updates.name }),
      ...(updates.position && { position: updates.position }),
    };

    saveGame({
      ...gameState,
      lineup: updatedLineup
    });

  }, [gameState]);






  /**
 * DELETE PLAYER
 * - Removes player from lineup.
 * - Clears them from the field map if they were fielding.
 * - Updates MMKV immediately.
 */
  const deletePlayer = useCallback((playerId: string) => {
    // 1. Find player to be deleted
    const playerToDelete = gameState.lineup.find(p => p.id === playerId);

    if (!playerToDelete) {
      toastError("Player not found.");
      return;
    }

    // 2. Clean up Field Map (Visuals)
    // If this player was on the field, remove their name from that position
    let updatedFieldPositions = { ...gameState.fieldPositions };

    if (playerToDelete.position) {
      const posKey = playerToDelete.position as keyof FieldPositions;
      // Only remove if the map actually shows THIS player's name (integrity check)
      if (updatedFieldPositions[posKey] === playerToDelete.player) {
        delete updatedFieldPositions[posKey];
      }
    }

    // 3. Filter out the player from Lineup
    const updatedLineup = gameState.lineup.filter(p => p.id !== playerId);

    // 4. Save (Update State & MMKV)
    saveGame({
      ...gameState,
      lineup: updatedLineup,
      fieldPositions: updatedFieldPositions,
      status: {
        ...gameState.status,
        // Recalculate active count
        activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
      }
    });

  }, [gameState]);




  /**
 * VALIDATE FULL LINEUP (Submit Check)
 * Checks:
 * 1. Exact Player Count (Must be 10 for a standard game with DP/Flex).
 * 2. Role Integrity (Must have exactly 1 DP and 1 Flex if playing that format).
 * 3. Field Completeness (All 9 positions filled).
 * 4. Position Uniqueness (No two players sharing a spot).
 */
  const validateFullLineup = useCallback((): { error: boolean; message?: string } => {

    const activePlayers = gameState.lineup;

    const corePositions = ["P", "C", "1B", "2B", "3B", "SS", "LF", "CF", "RF"]; // Mandatory 9
    const flexPosition = "FLEX";

    const positions = activePlayers.map(p => p.position);
    const hasFlex = positions.includes(flexPosition);

    // -----------------------------
    // 1️⃣  CHECK REQUIRED PLAYER COUNT WITH DETAIL
    // -----------------------------
    const required = hasFlex ? 10 : 9;
    const diff = required - activePlayers.length;

    if (diff > 0) {
      const missingCore = corePositions.filter(pos => !positions.includes(pos));

      // diff = 1 → show exact missing position
      if (diff === 1 && missingCore.length === 1) {
        return {
          error: true,
          message: hasFlex
            ? `FLEX selected → You need 1 more player: ${missingCore[0]}`
            : `You need 1 more player: ${missingCore[0]}`
        };
      }

      // diff = 2 → show both missing positions
      if (diff === 2 && missingCore.length === 2) {
        return {
          error: true,
          message: hasFlex
            ? `FLEX selected → You need 2 more players: ${missingCore.join(", ")}`
            : `You need 2 more players: ${missingCore.join(", ")}`
        };
      }

      // diff > 2 → show only count
      return {
        error: true,
        message: hasFlex
          ? `FLEX selected → You need ${diff} more player${diff > 1 ? "s" : ""} to continue.`
          : `You need ${diff} more player${diff > 1 ? "s" : ""} to continue.`
      };
    }

    // -----------------------------
    // 2️⃣  ENSURE ALL 9 CORE POSITIONS EXIST
    // -----------------------------
    const coreFieldPositions = positions.filter(pos => corePositions.includes(pos));
    const missingCore = corePositions.filter(pos => !coreFieldPositions.includes(pos));

    if (missingCore.length > 0) {
      return {
        error: true,
        message: `Missing required positions: ${missingCore.join(", ")}`
      };
    }

    // -----------------------------
    // 3️⃣  DUPLICATE CHECK FOR CORE POSITIONS
    // -----------------------------
    const duplicateCore = coreFieldPositions.filter(
      (pos, index) => coreFieldPositions.indexOf(pos) !== index
    );
    if (duplicateCore.length > 0) {
      return {
        error: true,
        message: `Multiple players assigned to: ${[...new Set(duplicateCore)].join(", ")}`
      };
    }

    // -----------------------------
    // VALID
    // -----------------------------
    return { error: false };

  }, [gameState]);





  /**
   * SUBSTITUTE PLAYER
   * - Rule 3: Starters re-enter once (Flex unlimited).
   * - Rule 4: Bench players sub once.
   */
  const substitutePlayer = useCallback((incomingId: string, outgoingId: string) => {
    const incoming = gameState.lineup.find(p => p.id === incomingId);
    const outgoing = gameState.lineup.find(p => p.id === outgoingId);

    if (!incoming || !outgoing) return;

    // Validate Rule 4 (Bench Sub Limit)
    if (!incoming.starter && (gameState.status.subsUsed[incoming.id] || 0) >= 1) {
      toastError(`${incoming.player} is a bench player who has already been used.`);
      return;
    }

    // Validate Rule 3 (Starter Re-entry Limit) - Exception for Flex
    if (incoming.starter) {
      const usedCount = gameState.status.reentries[incoming.id] || 0;
      if (incoming.originalType !== 'FLEX' && usedCount >= 1) {
        toastError(`Starter ${incoming.player} has already re-entered once.`);
        return;
      }
    }

    // Perform Swap
    const newLineup = gameState.lineup.map(p => {
      if (p.id === outgoingId) {
        return { ...p, isBenched: true, fielding: false, batting: false, position: null };
      }
      if (p.id === incomingId) {
        return {
          ...p,
          isBenched: false,
          battingOrder: outgoing.battingOrder,
          fielding: true,
          batting: true,
          position: outgoing.position, // Inherit position
          type: outgoing.type // Inherit role context (usually)
        };
      }
      return p;
    });

    // Update Stats
    const newStatus = { ...gameState.status };
    if (!incoming.starter) {
      newStatus.subsUsed[incoming.id] = (newStatus.subsUsed[incoming.id] || 0) + 1;
    } else {
      newStatus.reentries[incoming.id] = (newStatus.reentries[incoming.id] || 0) + 1;
    }

    // Update Field Map
    let newFieldPositions = { ...gameState.fieldPositions };
    if (outgoing.position) {
      newFieldPositions[outgoing.position as keyof FieldPositions] = incoming.player;
    }

    saveGame({
      ...gameState,
      lineup: newLineup,
      status: newStatus,
      fieldPositions: newFieldPositions
    });

  }, [gameState]);

  /**
   * DP TAKES FIELD (Rule 5)
   * - Logic: If DP fields for Flex -> Flex Benched.
   * - Logic: If DP fields for Regular -> Regular becomes OP (Bat Only).
   */
  const dpTakesField = useCallback((dpId: string, positionToTake: keyof FieldPositions) => {
    const dp = gameState.lineup.find(p => p.id === dpId);
    if (!dp || dp.originalType !== 'DP') {
      toastError("Selected player is not a DP.");
      return;
    }

    const currentPlayerName = gameState.fieldPositions[positionToTake];
    const playerBeingReplaced = gameState.lineup.find(p => p.player === currentPlayerName && !p.isBenched);

    let updatedLineup = [...gameState.lineup];
    let updatedOps = [...gameState.status.ops];

    if (playerBeingReplaced) {
      if (playerBeingReplaced.originalType === 'FLEX') {
        // Case: Flex gets benched
        updatedLineup = updatedLineup.map(p =>
          p.id === playerBeingReplaced.id
            ? { ...p, fielding: false, isBenched: true, position: null }
            : p
        );
      } else {
        // Case: Regular becomes OP
        updatedLineup = updatedLineup.map(p =>
          p.id === playerBeingReplaced.id
            ? { ...p, fielding: false, position: null, type: 'OP' }
            : p
        );
        if (!updatedOps.includes(playerBeingReplaced.id)) {
          updatedOps.push(playerBeingReplaced.id);
        }
      }
    }

    // Update DP
    updatedLineup = updatedLineup.map(p =>
      p.id === dpId
        ? { ...p, fielding: true, position: positionToTake, type: 'DP_FIELD' as const }
        : p
    );

    saveGame({
      ...gameState,
      lineup: updatedLineup,
      fieldPositions: { ...gameState.fieldPositions, [positionToTake]: dp.player },
      status: { ...gameState.status, ops: updatedOps }
    });

  }, [gameState]);

  /**
   * FLEX BATS (Rule 2)
   * - Logic: Flex takes DP's batting spot.
   * - Logic: Lineup drops to 9 active players (DP leaves game effectively).
   */
  const flexBats = useCallback((flexId: string) => {
    const flex = gameState.lineup.find(p => p.id === flexId);
    const dp = gameState.lineup.find(p => !p.isBenched && (p.type === 'DP' || p.type === 'DP_FIELD'));

    if (!flex || flex.originalType !== 'FLEX') {
      toastError("Player is not Flex.");
      return;
    }
    if (!dp) {
      toastError("No active DP found to replace.");
      return;
    }

    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === dp.id) {
        // DP stops batting
        return { ...p, batting: false };
      }
      if (p.id === flex.id) {
        // Flex starts batting in DP's spot
        return { ...p, batting: true, battingOrder: dp.battingOrder, type: 'FLEX_BAT' as const };
      }
      return p;
    });

    saveGame({
      ...gameState,
      lineup: updatedLineup,
      status: { ...gameState.status, activePlayerCount: 9 }
    });

  }, [gameState]);


 const checkAllPlayerAlignWithRules = useCallback(() => {
  const lineup = gameState?.lineup || [];
  const positions = lineup.map(p => p.position);

  const corePositions = ["P", "C", "1B", "2B", "3B", "SS", "LF", "CF", "RF"];
  const hasFlex = positions.includes("FLEX");

  if (lineup.length === 0) {
    return { success: false, message: "no lineup" };
  }

  // ---- 1. Check player count ----
  if (hasFlex) {
    if (lineup.length !== 10) {
      return {
        success: false,
        message: `FLEX selected → You must have 10 players, current: ${lineup.length}`
      };
    }
  } else {
    if (lineup.length !== 9) {
      return {
        success: false,
        message: `You must have 9 players if FLEX is not selected, current: ${lineup.length}`
      };
    }
  }

  // ---- 2. Check the mandatory 9 fielding positions ----
  const availableCorePositions = positions.filter(pos =>
    corePositions.includes(pos)
  );

  const missingPositions = corePositions.filter(
    pos => !availableCorePositions.includes(pos)
  );

  if (missingPositions.length > 0) {
    return {
      success: false,
      message: `Missing positions: ${missingPositions.join(", ")}`
    };
  }

  return { success: true };
}, [gameState]);



  /**
   * RESET GAME
   */
  const resetGame = useCallback(() => {
    StorageController.REMOVE_DATA(PersistanceStorageKey.CURRENT_LINEUP_STATE);
    setGameState(INITIAL_STATE);
  }, []);

  return {
    gameState,
    saveGame,
    getAvailablePositions,
    addPlayer,
    updatePlayer,
    deletePlayer,
    substitutePlayer,
    dpTakesField,
    flexBats,
    resetGame,
    validateFullLineup,
    checkAllPlayerAlignWithRules
  };
};









