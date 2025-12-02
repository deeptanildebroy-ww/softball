import { useState, useCallback } from 'react';
import { StorageController } from '../store/mmkv/StorageController'; // Your provided file
import { PersistanceStorageKey } from '../store/mmkv/PersistanceStorageKey';
import { generateUUID } from '../utils/uuid';
import { ToastMessage } from '../adapter/alert/ToastMessage';
import { useFocusEffect } from '@react-navigation/native';
import { useGameLogEngine } from './useGameLogEngine';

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

  const { saveGameLog } = useGameLogEngine();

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
    },[])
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

  const toastSuccess = (message: string) => {
    ToastMessage.TOAST_LONG_BOTTOM(message);
  };

  // ==========================================
  // 3. CORE FUNCTIONS
  // ==========================================

  /**
   * GET AVAILABLE POSITIONS FOR DROPDOWN
   *
   * Rules:
   * ✔ Keep exact softball order (1B → SS → DP → FLEX → BENCH)
   * ✔ BENCH must ALWAYS be visible (should NOT count toward starter total)
   * ✔ < 8 starters → only remaining defensive positions + BENCH
   * ✔ 8 starters & SS not selected:
   *      → Show DP next (because DP fills batting only)
   * ✔ If DP selected (8 starters) & SS not selected:
   *      → Show FLEX next
   * ✔ If SS selected before DP:
   *      → 9 starters completed → only BENCH allowed
   * ✔ 10 players total (DP + FLEX + 8 fielders) → only BENCH
   * ✔ FLEX detection is based on TYPE (not position)
   */

  const getAvailablePositions = useCallback(() => {
    const FIELD_ORDER = ["1B", "2B", "3B", "C", "P", "LF", "CF", "RF", "SS"];

    const lineup = gameState?.lineup ?? [];

    // Count players who are fielding (defenders only)
    const takenFieldPositions = lineup
      .filter(p => p.fielding === true)
      .map(p => p.position);

    const defensiveCount = takenFieldPositions.length;

    const dpSelected = lineup.some(p => p.type === "DP");
    const flexSelected = lineup.some(p => p.type === "FLEX");

    const remainingFieldPositions = FIELD_ORDER
      .filter(pos => !takenFieldPositions.includes(pos))
      .map(pos => ({ label: pos, value: pos }));

    const dropdown: { label: string; value: string }[] = [];

    // ============================================================
    // CASE 1: < 8 defenders → remaining positions + DP not allowed yet
    // ============================================================
    if (defensiveCount < 8) {
      dropdown.push(...remainingFieldPositions);
      dropdown.push({ label: "BENCH", value: "BENCH" });
      return dropdown;
    }

    // ============================================================
    // CASE 2: Exactly 8 defenders
    // ============================================================
    if (defensiveCount === 8) {
      if (!dpSelected) {
        dropdown.push(...remainingFieldPositions);
        dropdown.push({ label: "DP", value: "DP" });
        dropdown.push({ label: "BENCH", value: "BENCH" });
        return dropdown;
      }


      if (dpSelected && !flexSelected) {
        // DP already selected → FLEX (NOT remaining field), BENCH still remains
        dropdown.push({ label: "FLEX", value: "FLEX" });
        dropdown.push({ label: "BENCH", value: "BENCH" });
        return dropdown;
      }
    }

    // ============================================================
    // CASE 2: Exactly 9 defenders without dp and flex
    // ============================================================
    if (defensiveCount === 9 && !flexSelected && !dpSelected) {
      if (!dpSelected) {
        dropdown.push({ label: "BENCH", value: "BENCH" });
        return dropdown;
      }

      if (!dpSelected && flexSelected) {
        dropdown.push({ label: "DP", value: "DP" });
        dropdown.push({ label: "BENCH", value: "BENCH" });
        return dropdown;
      }
    }

    // ============================================================
    // CASE 2: Exactly 9 defenders without dp but flex selected
    // ============================================================
    if (defensiveCount === 9 && flexSelected && !dpSelected) {
      if (!dpSelected && flexSelected) {
        dropdown.push({ label: "DP", value: "DP" });
        dropdown.push({ label: "BENCH", value: "BENCH" });
        return dropdown;
      }
    }




    // ============================================================
    // CASE 3: 9 defenders and DP selected and FLEX not selected
    // ============================================================
    if (defensiveCount === 9 && dpSelected && !flexSelected) {
      dropdown.push({ label: "FLEX", value: "FLEX" });
      dropdown.push({ label: "BENCH", value: "BENCH" });


      console.log(dropdown, "=====fggfg=======");

      return dropdown;
    }

    // ============================================================
    // CASE 4: FLEX already selected OR 10 full defenders
    // ============================================================
    dropdown.push({ label: "BENCH", value: "BENCH" });
    return dropdown;
  }, [gameState]);



  /**
   * ADD PLAYER
   *
   * Responsibilities:
   * -----------------------------------------------------
   * 1️⃣ Auto-detect Starter vs Bench
   *    - If total non-bench players < 10 → player becomes a starter.
   *    - Else → player automatically becomes BENCH.
   *
   * 2️⃣ DP / FLEX Logic
   *    - If "DP" selected → added as DP (batting only).
   *    - If "FLEX" selected → auto-assigns the last remaining defensive position.
   *    - FLEX cannot be assigned a manual position.
   *
   * 3️⃣ Position & Role Integrity
   *    - Starters must have unique fielding positions (except DP).
   *    - BENCH never contributes to defensive positions or starting count.
   *    - DP becomes the 10th starter (even if 9 defensive positions already filled).
   *
   * 4️⃣ System Behavior After Add
   *    - Updates fieldPositions map only for fielding players (not DP or BENCH).
   *    - Auto-increments batting order in starter sequence.
   *    - Preserves originalPosition / originalType for later substitutions.
   */
  const addPlayer = useCallback((newPlayer: Player, lineupname: string) => {
    const lineup = gameState.lineup;

    // checking if player is already existed or not  except bench
    if (newPlayer.position != "BENCH") {
      const player = lineup.map(ele => {
        if (ele.position == newPlayer.position) {
          return toastError("Player already exists");
        };

        if (ele.type == newPlayer.position) {
          return toastError("Player already exists");
        }
      })
    }


    const getNextBattingOrder = () => {
      const starterOrders = lineup
        .filter(p => p.type !== "BENCH")
        .map(p => p.battingOrder)
        .sort((a, b) => a - b);

      for (let i = 1; i <= starterOrders.length; i++) {
        if (!starterOrders.includes(i)) return i; // fill missing number first
      }
      return starterOrders.length + 1; // otherwise next number
    };

    // Count starters excluding BENCH
    const startersCount = lineup.filter(p => p.type !== "BENCH").length;

    const FIELD_ORDER = ["1B", "2B", "3B", "C", "P", "LF", "CF", "RF", "SS"];
    const getRemainingPosition = () => {
      const taken = lineup.map(p => p.position);
      return FIELD_ORDER.find(pos => !taken.includes(pos)) ?? null;
    };

    let playerToAdd: Player;

    if (newPlayer?.position === "FLEX") {
      // FLEX selected → assign remaining fielding position
      const remainingPos = getRemainingPosition();
      if (!remainingPos) {
        console.warn("No remaining fielding position available for FLEX");
        return;
      }

      playerToAdd = {
        ...newPlayer,
        id: generateUUID(),
        starter: true,
        isBenched: false,
        batting: true,
        fielding: true,
        battingOrder: getNextBattingOrder(),
        position: remainingPos,
        originalPosition: remainingPos,
        type: "FLEX",
        originalType: "FLEX",
        reentriesUsed: 0,
      };
    } else if (newPlayer?.position === "DP") {
      // DP selected → assign "DP" to position & originalPosition
      playerToAdd = {
        ...newPlayer,
        id: generateUUID(),
        starter: true,
        isBenched: false,
        batting: true,
        fielding: false, // DP does not field
        battingOrder: getNextBattingOrder(),
        position: "DP",           // <-- set position
        originalPosition: "DP",   // <-- set originalPosition
        type: "DP",
        originalType: "DP",       // <-- set originalType as DP
        reentriesUsed: 0,
      };
    } else {
      // Normal add (any other position / regular / BENCH)
      playerToAdd = {
        ...newPlayer,
        id: generateUUID(),
        starter: newPlayer.position !== "BENCH",
        isBenched: newPlayer.position === "BENCH",
        batting: true,
        fielding: newPlayer.position !== "BENCH",
        battingOrder: getNextBattingOrder(),
        position: newPlayer.position,
        originalPosition: newPlayer.position,
        type: newPlayer.position === "BENCH" ? "BENCH" : "regular",
        originalType: "regular",
        reentriesUsed: 0,
      };
    }

    const updatedLineup = [...lineup, playerToAdd];
    let updatedFieldPositions = { ...gameState.fieldPositions };

    // Assign fieldPositions for actual fielding players
    if (playerToAdd.fielding && playerToAdd.position) {
      updatedFieldPositions[playerToAdd.position as keyof FieldPositions] = playerToAdd.player;
    }

    saveGame({
      ...gameState,
      lineup: updatedLineup,
      fieldPositions: updatedFieldPositions,
      name: lineupname,
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => p.type !== "BENCH").length,
      }
    });

    // add success toast
    toastSuccess(`${playerToAdd.player} added to the lineup.`);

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

    // add success toast
    toastSuccess(`${updates.name} has been updated.`)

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

    // add success toast
    toastSuccess(`${playerToDelete.player} removed from the lineup.`);

  }, [gameState]);


  // **
  //  * VALIDATE FULL LINEUP (Submit Check)
  //  *
  //  * Rules Checked:
  //  * -----------------------------------------------------
  //  * 1️⃣ Exact Player Count
  //  *    - Standard lineup requires 9 starters.
  //  *    - If DP or FLEX is selected → total must become 10 starters.
  //  *
  //  * 2️⃣ Role Integrity
  //  *    - FLEX cannot exist without DP.
  //  *    - BENCH players never count toward starting lineup count.
  //  *
  //  * 3️⃣ Field Completeness
  //  *    - All 9 defensive positions must be filled:
  //  *      P, C, 1B, 2B, 3B, SS, LF, CF, RF
  //  *
  //  * 4️⃣ Position Uniqueness
  //  *    - No two players can be assigned the same defensive position.
  //  *
  //  * Result:
  //  *    - Returns { error: false } if lineup is valid.
  //  *    - Returns { error: true, message: "...reason..." } if any rule fails.
  //  */
  const validateFullLineup = useCallback((): { error: boolean; message?: string } => {
    const activePlayers = gameState.lineup;

    const corePositions = ["P", "C", "1B", "2B", "3B", "SS", "LF", "CF", "RF"];

    const positions = activePlayers.map(p => p.position);
    const types = activePlayers.map(p => p.type);

    const hasDP = positions.includes("DP");
    const hasFlex = types.includes("FLEX");   // FLEX is stored in type
    const coreFilledPositions = positions.filter(pos => corePositions.includes(pos));

    // Always exclude BENCH from count
    const starterCount = activePlayers.filter(p => p.position !== "BENCH").length;

    // -----------------------------
    // 1️⃣  Player count rule
    // -----------------------------
    const requiredCount = hasFlex || hasDP ? 10 : 9;

    if (starterCount < requiredCount) {
      const missing = requiredCount - starterCount;
      const missingCorePositions = corePositions.filter(pos => !coreFilledPositions.includes(pos));

      // If only 1 missing and it's clear
      if (missing === 1 && missingCorePositions.length === 1) {
        return {
          error: true,
          message: `You need 1 more player: ${missingCorePositions[0]}`
        };
      }

      // If 2 missing & clear
      if (missing === 2 && missingCorePositions.length === 2) {
        return {
          error: true,
          message: `You need 2 more players: ${missingCorePositions.join(", ")}`
        };
      }

      return {
        error: true,
        message: `You need ${missing} more player${missing > 1 ? "s" : ""} to continue.`
      };
    }

    // -----------------------------
    // 2️⃣  Must have all 9 core positions
    // -----------------------------
    const missingCore = corePositions.filter(pos => !coreFilledPositions.includes(pos));
    if (missingCore.length > 0) {
      return {
        error: true,
        message: `Missing required positions: ${missingCore.join(", ")}`
      };
    }

    // -----------------------------
    // 3️⃣  Duplicate core positions not allowed
    // -----------------------------
    const duplicateCore = coreFilledPositions.filter(
      (pos, idx) => coreFilledPositions.indexOf(pos) !== idx
    );
    if (duplicateCore.length > 0) {
      return {
        error: true,
        message: `Multiple players assigned to: ${[...new Set(duplicateCore)].join(", ")}`
      };
    }

    // -----------------------------
    // 4️⃣  DP + FLEX rule check
    // FLEX is only valid if DP also exists
    // -----------------------------
    if (hasFlex && !hasDP) {
      return {
        error: true,
        message: `FLEX can be selected only when DP is selected.`
      };
    }

    return { error: false };
  }, [gameState]);



  const getPlayer = (id: string, list: Player[]) => list.find(p => p.id === id);

    /**
   * Rule: Swap Players Properties
   * - Swaps all properties of two players except id.
   * - Keeps id of both players unchanged.
   * - Saves the updated lineup.
   * */
  const swapPlayersProperties = useCallback((idA: string, idB: string) => {
    const playerA = getPlayer(idA, gameState.lineup);
    const playerB = getPlayer(idB, gameState.lineup);

    if (!playerA || !playerB) {
      toastError("One or both players not found.");
      return;
    }

    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === idA) {
        return { ...p, player: playerB.player };
      }
      if (p.id === idB) {
        return { ...p, player: playerA.player };
      }
      return p;
    });

    toastSuccess(`${playerA.player} and ${playerB.player} swapped names.`);

    const newState = {
      ...gameState,
      lineup: updatedLineup,
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => !p.isBenched).length
      }
    };

    saveGame(JSON.parse(JSON.stringify(newState)));

    saveGameLog({
      id: generateUUID(),
      log: `${playerA.player} and ${playerB.player} swapped names.`,
      type: 'info',
      timestamp: new Date().toISOString()
    });
  }, [gameState, getPlayer, saveGame, toastError, toastSuccess, saveGameLog, generateUUID]);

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

    if (!incoming.isBenched) {
      toastError(`${incoming.player} is not on the bench.`);
      return;
    }

    if (!incoming.starter && incoming.reentriesUsed > 0) {
      toastError(`${incoming.player} is a substitute who has already played. They cannot re-enter.`);
      return;
    }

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
          position: 'Bench',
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

    // add success toast
    toastSuccess(`${incoming?.player} substituted in for ${outgoing?.player}.`);

    saveGameLog({
      id: generateUUID(),
      log: `${incoming?.player} substituted in for ${outgoing?.player}.`,
      type: 'swap',
      timestamp: new Date().toISOString()
    });
  }, [gameState, getPlayer, saveGame, saveGameLog, toastError, generateUUID]);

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

    // add success toast
    toastSuccess(`${pA?.player} and ${pB?.player} swapped positions: ${posA} ↔️ ${posB}.`);

    saveGameLog({
      id: generateUUID(),
      log: `${pA?.player} and ${pB?.player} swapped positions: ${posA} ↔️ ${posB}.`,
      type: 'swap',
      timestamp: new Date().toISOString()
    });
  }, [gameState, getPlayer, saveGame, saveGameLog, toastError, generateUUID]);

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
        return { ...p, batting: true, battingOrder: dp.battingOrder, type: 'FLEX_BAT' };
      }
      if (p.id === dpId) {
        return { ...p, batting: false, position: 'Bench', isBenched: true, reentriesUsed: p.reentriesUsed + 1, type: 'BENCH' };
      }
      return p;
    });

    saveGame(JSON.parse(JSON.stringify({
      ...gameState,
      lineup: updatedLineup,
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => !p.isBenched).length
      }
    })));

    // add success toast
    toastSuccess(`${getPlayer(flexId, updatedLineup)?.player} now bats for ${getPlayer(dpId, updatedLineup)?.player}(DP left the field).`);

    saveGameLog({
      id: generateUUID(), // generate unique id
      log: `${getPlayer(flexId, updatedLineup)?.player} now bats for ${getPlayer(dpId, updatedLineup)?.player}(DP left the field).`,
      type: "swap",
      timestamp: new Date().toISOString()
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

    // add success toast
    toastSuccess(`${dp.player} now fields at ${flex.position} as FLEX leaves the field.`);

    saveGameLog({
      id: generateUUID(),
      log: `${dp.player} now fields at ${flex.position} as FLEX leaves the field.`,
      type: "swap",
      timestamp: new Date().toISOString()
    });
  }, [gameState, getPlayer, saveGame, saveGameLog, toastError, generateUUID])

  /**
   * Rule: DP plays Defense for REGULAR (Creating an 'OP')
   * - DP fields at Regular's position.
   * - Regular stops fielding (becomes OP - Offensive Player only).
   * - Nobody leaves the game.
   */
  const dpPlaysDefenseForRegular = useCallback((dpId: string, regularId: string) => {
    const dp = getPlayer(dpId, gameState.lineup);
    const reg = getPlayer(regularId, gameState.lineup);

    if (dp?.position !== 'DP') {
      toastError("First player must be DP.");
      return;
    }
    if (reg?.type === 'FLEX' || reg?.position === 'DP') {
      toastError("Second player must be a regular player.");
      return;
    }

    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === dpId) {
        return { ...p, fielding: true, position: reg!.position };
      }
      if (p.id === regularId) {
        return { ...p, fielding: false, position: 'OP', type: 'OP' as PlayerType };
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

    // add success toast
    toastSuccess(`${dp?.player} takes defensive position of ${reg?.player}, who becomes OP.`);

    saveGameLog({
      id: generateUUID(),
      log: `${dp?.player} takes defensive position of ${reg?.player}, who becomes OP.`,
      type: 'swap',
      timestamp: new Date().toISOString()
    });
  }, [gameState, saveGame, getPlayer, saveGameLog, toastError, generateUUID]);


  /**
   * Rule: DP re-instates FLEX
   * - FLEX is currently batting.
   * - Incoming DP must be on bench.
   * - Lineup drops to 9 players.
   */
  const reinstateDp = useCallback((incomingDpId: string) => {
    const currentFlex = gameState.lineup.find(p => p.type === 'FLEX_BAT');
    const incoming = getPlayer(incomingDpId, gameState.lineup);

    if (!currentFlex) {
      toastError("The FLEX is not currently batting, so there is no DP to re-instate.");
      return;
    }
    if (!incoming) return;

    if (!incoming.isBenched) {
      toastError("The returning/new DP must be selected from the bench.");
      return;
    }

    if (!incoming.starter && incoming.reentriesUsed > 0) {
      toastError("This substitute is ineligible to enter the game.");
      return;
    }

    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === currentFlex.id) {
        return {
          ...p,
          batting: false,
          battingOrder: 10,
          type: 'FLEX',
        };
      }

      if (p.id === incomingDpId) {
        return {
          ...p,
          isBenched: false,
          batting: true,
          fielding: false,
          type: 'DP',
          battingOrder: currentFlex.battingOrder,
          position: 'DP',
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

    // add success toast
    toastSuccess(`${incoming?.player} reinstated as DP, FLEX stopped batting.`);

    saveGameLog({
      id: generateUUID(),
      log: `${incoming?.player} reinstated as DP, FLEX stopped batting.`,
      type: 'success',
      timestamp: new Date().toISOString()
    });
  }, [gameState, getPlayer, saveGame, saveGameLog, toastError, generateUUID]);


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
    swapPlayersProperties,
    substitute,
    swapPositions,
    flexBatsForDP,
    dpPlaysDefenseForFlex,
    dpPlaysDefenseForRegular,
    reinstateDp
  };
};









