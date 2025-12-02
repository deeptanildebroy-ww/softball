import { useState, useCallback, useEffect } from 'react';
import { Alert } from 'react-native';
import { mmkvStorage, StorageController } from '../store/mmkv/StorageController'; // Your provided file
import { PersistanceStorageKey } from '../store/mmkv/PersistanceStorageKey';
import { generateUUID } from '../utils/uuid';
import { ToastMessage } from '../adapter/alert/ToastMessage';
import { MOCK_INITIAL_STATE } from '../model/data/constants';
import { useSoftballRulesEngine } from './useSoftballRulesEngine';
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



export const useSoftballMockRulesEngine = () => {
  const { gameState, saveGame } = useSoftballRulesEngine()
  const { saveGameLog } = useGameLogEngine()

  const [players, setPlayers] = useState<any>(() => {
    const savedData = mmkvStorage.getString(PersistanceStorageKey.MOCKUP_LINEUP_STATE);
    if (savedData) {
      try {
        console.log('====================================');
        console.log('LOADED FROM MMKV');
        console.log(savedData);
        console.log('====================================');
        return JSON.parse(savedData);
      } catch (e) {
        console.error("Failed to parse saved game", e);
        return MOCK_INITIAL_STATE;
      }
    }
    return MOCK_INITIAL_STATE;
  });

  // --- HELPER: Save to State & MMKV ---
  const saveMockGame = useCallback((newPlayers: any) => {
    setPlayers(newPlayers);
    StorageController.SET_DATA(
      PersistanceStorageKey.MOCKUP_LINEUP_STATE,
      JSON.stringify(newPlayers)
    );
  }, []);
  // --- HELPER: Toast/Alert ---
  const toastError = (message: string) => {
    ToastMessage.TOAST_LONG_BOTTOM(message);
  };

  const toastSuccess = (message: string) => {
    ToastMessage.TOAST_LONG_BOTTOM(message);
  };
  // useEffect(() => {
  //   setPlayers(gameState.lineup);
  // }, [gameState.lineup]);



  // ==========================================
  // 3. CORE FUNCTIONS
  // ==========================================

  const updatePlayerName = useCallback((playerId: string, newName: string) => {
    // 1. Create a new array with the updated player name
    const updatedPlayers = players.map((p) => {
      if (p.id === playerId) {
        return { ...p, player: newName };
      }
      return p;
    });

    // 2. Update State
    setPlayers(updatedPlayers);

    // 3. Persist to Storage
    StorageController.SET_DATA(
      PersistanceStorageKey.MOCKUP_LINEUP_STATE,
      JSON.stringify(updatedPlayers)
    );
  }, [players]);

  const checkLineupStatus = useCallback(() => {

    if (gameState.lineup.length != 0) {
      return {
        error: true,
        message: "Lineup already exists — adding mock data will overwrite your current lineup.",
        type: true
      };
    }
    else {
      return {
        error: true,
        message: "No lineup detected. Mock lineup has been applied."
      };
    }

  }, [gameState, players])

  const addingMockDataToOriginalLinesup = useCallback((isLinesupAlreadyCreated: boolean) => {
    const mockPlayers = players; // from state (mock data)

    // Map mock players to lineup format
    const formattedPlayers = mockPlayers.map((pl: any, index: number) => ({
      ...pl,
      id: generateUUID(),
      starter: index < 10,
      isBenched: index >= 10,
      fielding: index < 10,
      batting: true,
      battingOrder: index + 1,
    }));

    const updatedFieldPositions = { ...gameState.fieldPositions };
    formattedPlayers.forEach(p => {
      if (p.starter && p.fielding && p.position) {
        updatedFieldPositions[p.position] = p.player;
      }
    });

    // Already have lineup
    if (isLinesupAlreadyCreated) {
      saveGame({
        ...gameState,
        lineup: formattedPlayers,
        fieldPositions: updatedFieldPositions,
        status: {
          ...gameState.status,
          activePlayerCount: formattedPlayers.filter(p => p.starter && !p.isBenched).length
        }
      });
      saveGameLog({
        id: generateUUID(),
        log: "Mock Line Up updated.",
        type: 'success',
        timestamp: new Date().toISOString()
      });
    } else {
      saveGame({
        ...gameState,
        lineup: formattedPlayers,
        fieldPositions: updatedFieldPositions,
        name: "Mock Line Up",
        status: {
          ...gameState.status,
          activePlayerCount: formattedPlayers.filter(p => p.starter && !p.isBenched).length
        }
      });
      saveGameLog({
        id: generateUUID(),
        log: "Mock Line Up created.",
        type: 'success',
        timestamp: new Date().toISOString()
      });
    }




  }, [gameState, players]);


  const getPlayer = (id: string, list: Player[]) => list.find(p => p.id === id);

  /**
   * Rule: Swap Player Names Only
   * - Swaps only the 'player' (name) property of two players.
   * - Keeps all other properties unchanged.
   * - Saves the updated lineup.
   */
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

    // Add success toast
    toastSuccess(`${incoming?.player} substituted in for ${outgoing?.player}.`);

    saveGameLog({
      id: generateUUID(),
      log: `${incoming?.player} substituted in for ${outgoing?.player}.`,
      type: 'swap',
      timestamp: new Date().toISOString()
    });

  }, [gameState, getPlayer, saveGame, saveGameLog, toastError, toastSuccess, generateUUID]);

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

    // Add success toast
    toastSuccess(`${pA?.player} and ${pB?.player} swapped positions: ${posA} ↔️ ${posB}.`);

    saveGameLog({
      id: generateUUID(),
      log: `${pA?.player} and ${pB?.player} swapped positions: ${posA} ↔️ ${posB}.`,
      type: 'swap',
      timestamp: new Date().toISOString()
    });
  }, [gameState, getPlayer, saveGame, saveGameLog, toastError, toastSuccess, generateUUID]);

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

    // Add success toast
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

    // Add success toast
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

    // Add success toast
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

    // Add success toast
    toastSuccess(`${incoming?.player} reinstated as DP, FLEX stopped batting.`);

    saveGameLog({
      id: generateUUID(),
      log: `${incoming?.player} reinstated as DP, FLEX stopped batting.`,
      type: 'success',
      timestamp: new Date().toISOString()
    });
  }, [gameState, getPlayer, saveGame, saveGameLog, toastError, generateUUID]);



  return {
    players,
    getPlayer,
    setPlayers,
    saveMockGame,
    updatePlayerName,
    addingMockDataToOriginalLinesup,
    checkLineupStatus,
    swapPlayersProperties,
    substitute,
    swapPositions,
    flexBatsForDP,
    dpPlaysDefenseForFlex,
    dpPlaysDefenseForRegular,
    reinstateDp
  };
};
