import { useState, useCallback } from 'react';
import { Alert } from 'react-native';
import { StorageController } from '../store/mmkv/StorageController'; // Your provided file
import { PersistanceStorageKey } from '../store/mmkv/PersistanceStorageKey';
import { generateUUID } from '../utils/uuid';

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
  enforceBenchSubOnce: (benchPlayer: BenchPlayer) => boolean;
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
  canSubstitute: (player: BenchPlayer) => boolean;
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

    console.log("==============", newState);

  };

  // --- HELPER: Toast/Alert ---
  const toastError = (title: string, message: string) => {
    Alert.alert(title, message);
  };

  // ==========================================
  // 3. CORE FUNCTIONS
  // ==========================================


  /**
 * UPDATE LINEUP NAME
 * - Updates only the name of the lineup/game.
 * - Persists immediately to MMKV.
 */
  const updateLineupName = useCallback((newName: string) => {
    saveGame({
      ...gameState,
      name: newName
    });

    console.log(newName);

  }, [gameState]);


  /**
   * ADD PLAYER
   * - Auto-detects starter vs bench based on count (<10).
   * - Validates DP/Flex uniqueness if starter.
   * - Validates Position uniqueness if starter & fielding.
   */
  const addPlayer = useCallback((newPlayer: Player) => {
    // 1. Check Lineup Size for Auto-Assignment
    const currentCount = gameState.lineup.length;
    const isStarter = currentCount < 10;

    // 2. Configure Player Object
    const playerToAdd: Player = {
      ...newPlayer,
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

    // 3. Validation: Role Constraints (Only for Starters)
    if (playerToAdd.starter) {
      const hasDP = gameState.lineup.some(p => p.starter && p.originalType === 'DP');
      const hasFlex = gameState.lineup.some(p => p.starter && p.originalType === 'FLEX');

      if (playerToAdd.type === 'DP' && hasDP) {
        toastError("Config Error", "Lineup already has a DP.");
        return;
      }
      if (playerToAdd.type === 'FLEX' && hasFlex) {
        toastError("Config Error", "Lineup already has a Flex player.");
        return;
      }
    }

    // 4. Validation: Position Uniqueness (Only for Active Fielders)
    if (playerToAdd.starter && playerToAdd.fielding && playerToAdd.position) {
      const validPositions = ['P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF'];

      if (!validPositions.includes(playerToAdd.position)) {
        toastError("Data Error", `Invalid position: ${playerToAdd.position}`);
        return;
      }

      const positionTaken = gameState.lineup.some(p =>
        !p.isBenched &&             // Active
        p.fielding &&               // Fielding
        p.position === playerToAdd.position // Same Spot
      );

      if (positionTaken) {
        toastError("Position Error", `Position ${playerToAdd.position} is already taken.`);
        return;
      }
    }

    // 5. Execute Update
    const updatedLineup = [...gameState.lineup, playerToAdd];
    let updatedFieldPositions = { ...gameState.fieldPositions };

    if (playerToAdd.starter && playerToAdd.fielding && playerToAdd.position) {
      updatedFieldPositions[playerToAdd.position as keyof FieldPositions] = playerToAdd.player;
    }

    saveGame({
      ...gameState,
      lineup: updatedLineup,
      fieldPositions: updatedFieldPositions,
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
    updates: { name?: string; position?: string; originalPosition?: string }
  ) => {

    // 1. Find the existing player
    const playerIndex = gameState.lineup.findIndex(p => p.id === playerId);
    if (playerIndex === -1) {
      toastError("Update Error", "Player not found.");
      return;
    }
    const existingPlayer = gameState.lineup[playerIndex];

    // Determine final values (use new update or keep existing)
    const finalName = updates.name !== undefined ? updates.name : existingPlayer.player;
    const finalPos = updates.position !== undefined ? updates.position : existingPlayer.position;
    const finalOrigPos = updates.originalPosition !== undefined ? updates.originalPosition : existingPlayer.originalPosition;

    // 2. VALIDATION: Position (Only if position changed & player is active)
    if (updates.position && finalPos !== existingPlayer.position) {
      // We only care about collisions if they are currently on the field
      if (existingPlayer.starter && existingPlayer.fielding && !existingPlayer.isBenched) {

        // A. Check format
        const validPositions = ['P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF'];
        if (!validPositions.includes(finalPos!)) {
          toastError("Data Error", `Invalid position code: ${finalPos}`);
          return;
        }

        // B. Check collision (Exclude SELF)
        const positionTaken = gameState.lineup.some(p =>
          p.id !== playerId &&    // Not me
          !p.isBenched &&         // Active
          p.fielding &&           // Fielding
          p.position === finalPos // Same Spot
        );

        if (positionTaken) {
          toastError("Position Error", `Position ${finalPos} is already taken.`);
          return;
        }
      }
    }

    // 3. UPDATE FIELD MAP (Visual Sync)
    let updatedFieldPositions = { ...gameState.fieldPositions };

    // Scenario A: Position Changed
    // Remove from old spot, add to new spot
    if (updates.position && finalPos !== existingPlayer.position) {
      // Clear old spot if it exists
      if (existingPlayer.position) {
        const oldKey = existingPlayer.position as keyof FieldPositions;
        // Only delete if it currently holds THIS player's name
        if (updatedFieldPositions[oldKey] === existingPlayer.player) {
          delete updatedFieldPositions[oldKey];
        }
      }
      // Set new spot (if they are currently fielding)
      if (existingPlayer.fielding && !existingPlayer.isBenched && finalPos) {
        updatedFieldPositions[finalPos as keyof FieldPositions] = finalName;
      }
    }
    // Scenario B: Only Name Changed (But position stayed same)
    // Update the name text at their current position
    else if (updates.name && finalName !== existingPlayer.player) {
      if (existingPlayer.position) {
        const posKey = existingPlayer.position as keyof FieldPositions;
        if (updatedFieldPositions[posKey] === existingPlayer.player) {
          updatedFieldPositions[posKey] = finalName;
        }
      }
    }

    // 4. APPLY UPDATES TO LINEUP
    const updatedLineup = [...gameState.lineup];
    updatedLineup[playerIndex] = {
      ...existingPlayer,
      player: finalName,           // Update Name
      position: finalPos,          // Update Current Pos
      originalPosition: finalOrigPos // Update Original Pos
    };

    // 5. SAVE
    saveGame({
      ...gameState,
      lineup: updatedLineup,
      fieldPositions: updatedFieldPositions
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
      toastError("Delete Error", "Player not found.");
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
  const validateFullLineup = useCallback((): boolean => {
    const activePlayers = gameState.lineup.filter(p => p.starter && !p.isBenched);

    // --- 1. Player Count Check ---
    // Rule: "Minimum 10 Players Required" (9 including DP + 1 Flex)
    if (activePlayers.length !== 10) {
      toastError(
        "Lineup Error",
        `You need exactly 10 active players. Current count: ${activePlayers.length}`
      );
      return false;
    }

    // --- 2. Role Existence Check ---
    // Check if DP and Flex exist in the active lineup
    const dpCount = activePlayers.filter(p => p.originalType === 'DP').length;
    const flexCount = activePlayers.filter(p => p.originalType === 'FLEX').length;

    if (dpCount !== 1) {
      toastError(
        "Role Error",
        dpCount === 0 ? "Missing a DP (Designated Player)." : "Multiple DPs found."
      );
      return false;
    }

    if (flexCount !== 1) {
      toastError(
        "Role Error",
        flexCount === 0 ? "Missing a Flex Player." : "Multiple Flex Players found."
      );
      return false;
    }

    // --- 3. Field Completeness Check ---
    // Ensure all 9 field positions have a player assigned
    const requiredPositions: (keyof FieldPositions)[] = [
      'P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF'
    ];

    const missingPositions = requiredPositions.filter(pos => {
      const assignedName = gameState.fieldPositions[pos];
      return !assignedName || assignedName.trim() === '';
    });

    if (missingPositions.length > 0) {
      toastError(
        "Fielding Error",
        `Missing players for: ${missingPositions.join(', ')}`
      );
      return false;
    }

    // --- 4. Position Uniqueness Check ---
    // Ensure no two active players claim the same position string
    // (We extract all positions from active players who are fielding)
    const takenPositions = activePlayers
      .filter(p => p.fielding && p.position)
      .map(p => p.position);

    // Check for duplicates using a Set
    const uniquePositions = new Set(takenPositions);
    if (takenPositions.length !== uniquePositions.size) {
      // Find the specific duplicate for a better error message
      const duplicates = takenPositions.filter((item, index) => takenPositions.indexOf(item) !== index);
      toastError(
        "Duplicate Position",
        `Multiple players are assigned to: ${Array.from(new Set(duplicates)).join(', ')}`
      );
      return false;
    }

    // Passed all checks
    return true;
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
      toastError("Rule Violation", `${incoming.player} is a bench player who has already been used.`);
      return;
    }

    // Validate Rule 3 (Starter Re-entry Limit) - Exception for Flex
    if (incoming.starter) {
      const usedCount = gameState.status.reentries[incoming.id] || 0;
      if (incoming.originalType !== 'FLEX' && usedCount >= 1) {
        toastError("Rule Violation", `Starter ${incoming.player} has already re-entered once.`);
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
      toastError("Error", "Selected player is not a DP.");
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
      toastError("Error", "Player is not Flex.");
      return;
    }
    if (!dp) {
      toastError("Error", "No active DP found to replace.");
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

  /**
   * RESET GAME
   */
  const resetGame = useCallback(() => {
    StorageController.REMOVE_DATA(PersistanceStorageKey.CURRENT_LINEUP_STATE);
    setGameState(INITIAL_STATE);
  }, []);

  return {
    gameState,
    updateLineupName,
    addPlayer,
    updatePlayer,
    deletePlayer,
    substitutePlayer,
    dpTakesField,
    flexBats,
    resetGame,
    validateFullLineup
  };
};









