import { useState, useCallback, useEffect } from 'react';
import { Alert } from 'react-native';
import { mmkvStorage, StorageController } from '../store/mmkv/StorageController'; // Your provided file
import { PersistanceStorageKey } from '../store/mmkv/PersistanceStorageKey';
import { generateUUID } from '../utils/uuid';
import { ToastMessage } from '../adapter/alert/ToastMessage';
import { MOCK_INITIAL_STATE } from '../model/data/constants';
import { useSoftballRulesEngine } from './useSoftballRulesEngine';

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
      type: index === 9 ? "FLEX" : index < 9 ? "regular" : "BENCH",
      originalType: "regular",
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
    }




  }, [gameState, players]);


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
        return { ...p, batting: true, battingOrder: dp.battingOrder, type: 'FLEX_BAT' };
      }
      if (p.id === dpId) {
        return { ...p, batting: false, position: 'Bench', isBenched: true, reentriesUsed: p.reentriesUsed + 1, type: 'BENCH' };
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

    console.log('dp', dp);
    console.log('reg', reg);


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
          battingOrder : 10,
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



  return {
    players,
    getPlayer,
    setPlayers,
    saveMockGame,
    updatePlayerName,
    addingMockDataToOriginalLinesup,
    checkLineupStatus,
    substitute,
    swapPositions,
    flexBatsForDP,
    dpPlaysDefenseForFlex,
    dpPlaysDefenseForRegular,
    reinstateDp
  };
};
