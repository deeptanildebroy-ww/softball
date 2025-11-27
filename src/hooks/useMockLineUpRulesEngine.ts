import { useState, useCallback } from 'react';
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
    
    if (gameState.lineup.length!=0) {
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



  return {
    players,
    setPlayers,
    saveMockGame,
    updatePlayerName,
    addingMockDataToOriginalLinesup,
    checkLineupStatus
  };
};
