import { useState, useCallback } from 'react';
import { StorageController } from '../store/mmkv/StorageController'; // Your provided file
import { PersistanceStorageKey } from '../store/mmkv/PersistanceStorageKey';
import { generateUUID } from '../utils/uuid';
import { ToastMessage } from '../adapter/alert/ToastMessage';
import { useFocusEffect } from '@react-navigation/native';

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

  // ⬇️ ADD THIS — auto reload on screen focus
  useFocusEffect(
    useCallback(() => {
      const savedData = StorageController.GET_STRING(PersistanceStorageKey.CURRENT_LINEUP_STATE);
      if (savedData) {
        try {
          setGameState(JSON.parse(savedData));
        } catch (e) {
          console.error("Failed to parse saved game", e);
        }
      }
    }, [])
  );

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


  const getPlayer = (id: string, list: Player[]) => list.find(p => p.id === id);

  /**
   * Rule: Standard Substitution
   * - Incoming must be on BENCH.
   * - Outgoing must be ACTIVE.
   * - Re-entry Rule: Starters can re-enter ONCE. Substitutes cannot re-enter.
   */
  const substitute = useCallback((incomingId: string, outgoingId: string) => {
    const incoming = getPlayer(incomingId, gameState.lineup);
    const outgoing = getPlayer(outgoingId, gameState.lineup);

    if (!incoming || !outgoing) return;

    // 1. Validate Status
    if (!incoming.isBenched) {
      toastError(`${incoming.player} is not on the bench.`);
      return;
    }

    // 2. Validate Eligibility (Dead Sub Rule)
    // If a non-starter has used re-entries (meaning they played and left), they are done.
    if (!incoming.starter && incoming.reentriesUsed > 0) {
      toastError(`${incoming.player} is a substitute who has already played. They cannot re-enter.`);
      return;
    }

    // 3. Validate Starter Re-entry Limit
    // Starters can usually re-enter once. (0 used = fresh, 1 used = re-entering, 2 = done)
    if (incoming.starter && incoming.reentriesUsed >= 2) {
      toastError(`${incoming.player} has already used their re-entry allowance.`);
      return;
    }

    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === incomingId) {
        return {
          ...p,
          isBenched: false,
          batting: outgoing.batting,
          fielding: outgoing.fielding,
          battingOrder: outgoing.battingOrder,
          position: outgoing.position,
          type: outgoing.type === 'FLEX' ? 'FLEX' : (outgoing.type === 'DP' ? 'DP' : 'regular')
        };
      }
      if (p.id === outgoingId) {
        return {
          ...p,
          isBenched: true,
          batting: false,
          fielding: false,
          position: null,
          reentriesUsed: p.reentriesUsed + 1
        };
      }
      return p;
    });

    saveGame({
      ...gameState,
      lineup: updatedLineup,
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
      }
    });
  }, [gameState]);

  /**
   * Rule: Defensive Swap
   * - Both players must be currently fielding.
   */
  const swapPositions = useCallback((idA: string, idB: string) => {
    const pA = getPlayer(idA, gameState.lineup);
    const pB = getPlayer(idB, gameState.lineup);

    if (!pA?.fielding || !pB?.fielding) {
      toastError("Both players must be currently fielding to swap positions.");
      return;
    }

    const posA = pA.position;
    const posB = pB.position;

    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === idA) return { ...p, position: posB };
      if (p.id === idB) return { ...p, position: posA };
      return p;
    });

    saveGame({
      ...gameState,
      lineup: updatedLineup,
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
      }
    });
  }, [gameState]);

  /**
   * Rule: FLEX Bats for DP
   * - FLEX batting becomes true.
   * - DP leaves game (benched).
   * - Lineup drops to 9 players.
   */
  const flexBatsForDP = useCallback((flexId: string, dpId: string) => {
    const dp = getPlayer(dpId, gameState.lineup);
    if (!dp) return;

    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === flexId) {
        return { ...p, batting: true, battingOrder: dp.battingOrder, type: 'FLEX_BAT' as PlayerType };
      }
      if (p.id === dpId) {
        return { ...p, batting: false, isBenched: true, reentriesUsed: p.reentriesUsed + 1 };
      }
      return p;
    });

    saveGame({
      ...gameState,
      lineup: updatedLineup,
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
      }
    });
  }, [gameState]);

  /**
   * Rule: DP plays Defense for FLEX
   * - DP fielding becomes true.
   * - FLEX leaves game (benched).
   */
  const dpPlaysDefenseForFlex = useCallback((dpId: string, flexId: string) => {
    const flex = getPlayer(flexId, gameState.lineup);
    const dp = getPlayer(dpId, gameState.lineup);

    if (flex?.type !== 'FLEX' || dp?.type !== 'DP') {
      toastError("Invalid selection: Requires specific DP and FLEX players.");
      return;
    }

    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === dpId) {
        return { ...p, fielding: true, position: flex.position, type: 'DP_FIELD' as PlayerType };
      }
      if (p.id === flexId) {
        return { ...p, fielding: false, position: null, isBenched: true, reentriesUsed: p.reentriesUsed + 1 };
      }
      return p;
    });

    saveGame({
      ...gameState,
      lineup: updatedLineup,
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
      }
    });
  }, [gameState]);

  /**
   * Rule: DP plays Defense for REGULAR (Creating an 'OP')
   * - DP fields at Regular's position.
   * - Regular stops fielding (becomes OP - Offensive Player only).
   * - Nobody leaves the game.
   */
  const dpPlaysDefenseForRegular = useCallback((dpId: string, regularId: string) => {
    const dp = getPlayer(dpId, gameState.lineup);
    const reg = getPlayer(regularId, gameState.lineup);

    if (dp?.type !== 'DP') {
      toastError("First player must be DP.");
      return;
    }
    if (reg?.type === 'FLEX' || reg?.type === 'DP') {
      toastError("Second player must be a regular player.");
      return;
    }

    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === dpId) {
        return { ...p, fielding: true, position: reg!.position };
      }
      if (p.id === regularId) {
        return { ...p, fielding: false, position: null, type: 'OP' as PlayerType };
      }
      return p;
    });

    saveGame({
      ...gameState,
      lineup: updatedLineup,
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
      }
    });
  }, [gameState]);

  const reinstateDp = useCallback((incomingDpId: string) => {
    const currentFlex = gameState.lineup.find(p => p.type === 'FLEX_BAT');
    const incoming = getPlayer(incomingDpId, gameState.lineup);

    if (!currentFlex) {
      toastError("The FLEX is not currently batting, so there is no DP to re-instate.");
      return;
    }
    if (!incoming) return;

    // Validation: Incoming must be on bench
    if (!incoming.isBenched) {
      toastError("The returning/new DP must be selected from the bench.");
      return;
    }

    // Validation: Eligibility
    if (!incoming.starter && incoming.reentriesUsed > 0) {
      toastError("This substitute is ineligible to enter the game.");
      return;
    }

    const updatedLineup = gameState.lineup.map(p => {
      // 1. Reset the FLEX (stops batting)
      if (p.id === currentFlex.id) {
        return {
          ...p,
          batting: false,
          type: 'FLEX', // Goes back to normal FLEX
        };
      }

      // 2. Activate the DP (starts batting)
      if (p.id === incomingDpId) {
        return {
          ...p,
          isBenched: false,
          batting: true,
          fielding: false, // DP usually doesn't field
          type: 'DP',
          battingOrder: currentFlex.battingOrder, // Inherit the slot the Flex was holding
          position: 'DP', // Set explicit position string
        };
      }

      return p;
    });

    saveGame({
      ...gameState,
      lineup: updatedLineup,
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
      }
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
    saveGame,
    getAvailablePositions,
    addPlayer,
    updatePlayer,
    deletePlayer,
    resetGame,
    validateFullLineup,
    substitute,
    swapPositions,
    flexBatsForDP,
    dpPlaysDefenseForFlex,
    dpPlaysDefenseForRegular,
    reinstateDp
  };
};









