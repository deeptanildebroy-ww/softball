
import React, { createContext, useContext, useState, useCallback, ReactNode, useMemo } from 'react';
import { StorageController } from '../store/mmkv/StorageController';
import { PersistanceStorageKey } from '../store/mmkv/PersistanceStorageKey';
import { ToastMessage } from '../adapter/alert/ToastMessage';
import { generateUUID } from '../utils/uuid';
import { useGameLogEngine } from './GameLogContext';
import { showToast } from '../utils/showToast';
import { MOCK_INITIAL_STATE } from '../model/data/constants';

// ==========================================
// 1. TYPE DEFINITIONS
// ==========================================

export type PlayerType = 'regular' | 'DP' | 'FLEX' | 'OP' | 'FLEX_BAT' | 'DP_FIELD' | 'BENCH';

export interface Player {
  id: string;
  player: string;       // Name
  starter: boolean;     // Is in the starting 10?
  isBenched: boolean;   // Is currently on the bench?
  batting: boolean;
  fielding: boolean;
  battingOrder: number; // 1-10
  position: string; // Current field position (P, C, 1B...)
  originalPosition: string; // Saved for reference
  type: PlayerType;
  originalType: 'regular' | 'DP' | 'FLEX' | 'BENCH';
  reentriesUsed: number;
  pendingPositionAssignment?: boolean;
}

export interface FieldPositions {
  P: string; C: string; '1B': string; '2B': string;
  '3B': string; SS: string; LF: string; CF: string; RF: string;
}

export interface GameStatus {
  activePlayerCount: number;
  reentries: Record<string, number>;
  subsUsed: Record<string, number>;
  ops: string[];
}

export interface SoftballLineup {
  id: string | number;
  name: string;
  lineup: Player[];
  fieldPositions: Partial<FieldPositions>;
  isMock?: boolean;
  isSubmitted?: boolean;
  vacantPosition?: string | null;
  status: GameStatus;
}

// --- CONTEXT INTERFACE ---
interface SoftballContextType {
  gameState: SoftballLineup;
  saveGame: (newState: SoftballLineup) => void;

  lineupList: SoftballLineup[];
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  startNewLineup: (name: string) => void;
  switchLineup: (id: string) => void;
  deleteLineup: (id: string) => void;
  duplicateLineup: (id: string) => SoftballLineup | null;
  renameLineup: (id: string, newName: string) => SoftballLineup | null;


  getAvailablePositions: () => { label: string; value: string }[];
  addPlayer: (newPlayer: Player) => void;
  updatePlayer: (playerId: string, updates: { name?: string; position?: string }) => void;
  deletePlayer: (playerId: string) => void;
  resetGame: () => void;
  validateFullLineup: () => { error: boolean; message?: string; requiresAction?: string };
  convertPlayerToDPAndAddFlex : (playerId: string , flexPlayerData: Player) => void;
  convertPlayerToFlexAndAddDP : (playerId: string , dpPlayerData: Player) => void;
  assignFlexToPosition : (position: string, flexPlayerData : Player) => void;
  assignFlexFieldingPosition : (flexPlayerData: Player, replacedPlayerId: string) => void;
  swapPlayersProperties: (idA: string, idB: string) => void;
  swapFieldingPositions: (idA: string, idB: string) => void;
  substitute: (incomingId: string, outgoingId: string) => void;
  swapPositions: (idA: string, idB: string) => void;
  flexBatsForDP: (flexId: string, dpId: string) => void;
  dpPlaysDefenseForFlex: (dpId: string, flexId: string) => void;
  dpPlaysDefenseForRegular: (dpId: string, regularId: string) => void;
  substituteBenchForDP: (benchPlayerId: string) => void;
  substituteBenchForFlex: (benchPlayerId: string) => void;
  opToFieldFlexToBatDpToBench: (opPlayerId: string, flexPlayerId: string, dpPlayerId: string) => void;
  reinstateDp: (incomingDpId: string) => void;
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
  },
  isSubmitted: false
};

const SoftballContext = createContext<SoftballContextType | undefined>(undefined);

// ==========================================
// 2. PROVIDER COMPONENT
// ==========================================

export const SoftballProvider = ({ children }: { children: ReactNode }) => {
  const { saveGameLog } = useGameLogEngine(); // Using your GameLog hook/context


  // 1. LOAD ALL LINEUPS
  const [lineupList, setLineupList] = useState<SoftballLineup[]>(() => {
    const saved = StorageController.GET_STRING(PersistanceStorageKey.ALL_LINEUPS);
    return saved ? JSON.parse(saved) : [];
  });

  // 2. TRACK ACTIVE ID
  const [activeId, setActiveId] = useState<string | null>(null);

  // --- INITIALIZE STATE ---


  const gameState = useMemo(() => {
    return lineupList.find(l => l.id === activeId) || INITIAL_STATE;
  }, [lineupList, activeId]);

  // --- PERSISTENCE HELPER ---
  const saveGame = useCallback((newState: SoftballLineup) => {
    setLineupList(prevList => {
      const index = prevList.findIndex(l => l.id === newState.id);
      let newList;

      if (index >= 0) {
        // Update existing
        newList = [...prevList];
        newList[index] = { ...newState };
      } else {
        // Create new (edge case safety)
        newList = [...prevList, { ...newState }];
      }

      // Save to Disk
      StorageController.SET_DATA(PersistanceStorageKey.ALL_LINEUPS, JSON.stringify(newList));
      return newList;
    });
  }, []);


  const startNewLineup = useCallback((name: string) => {
    const newGame: SoftballLineup = {
      ...INITIAL_STATE,
      id: generateUUID(),
      name: name,
    };
    setLineupList(prev => [...prev, newGame]);
    setActiveId(newGame.id as string); // Switch to it immediately
    saveGame(newGame);       // Persist it
  }, [saveGame]);

  const switchLineup = useCallback((id: string) => {
    setActiveId(id);
  }, []);

  const deleteLineup = useCallback((id: string) => {
    setLineupList(prev => {
      const newList = prev.filter(l => l.id !== id);
      StorageController.SET_DATA(PersistanceStorageKey.ALL_LINEUPS, JSON.stringify(newList));
      return newList;
    });
    if (activeId === id) setActiveId(null);
  }, [activeId]);

  // const overwriteLineup = useCallback((id: string) => {
  //   const target = lineupList.find(l => String(l.id) === String(id));

  //   if (!target) {
  //     showToast({ type: "warning", title: "Lineup not found", message: "Unable to overwrite lineup." });
  //     return null;
  //   }

  //   const updated: SoftballLineup = {
  //     ...target,
  //     lineup: [],
  //     fieldPositions: {},
  //     status: {
  //       activePlayerCount: 0,
  //       reentries: {},
  //       subsUsed: {},
  //       ops: []
  //     },
  //     isSubmitted: false,
  //     vacantPosition: null
  //   };

  //   saveGame(updated);
  //   setActiveId(String(id));
  //   StorageController.SET_DATA(PersistanceStorageKey.CURRENT_LINEUP_STATE, updated);

  //   saveGameLog({
  //     id: generateUUID(),
  //     log: `${target.name} reset to draft state for editing.`,
  //     type: 'info',
  //     timestamp: new Date().toISOString()
  //   });

  //   showToast({ type: "success", title: "Lineup Reset", message: `${target.name} is ready to edit.` });

  //   return updated;
  // }, [lineupList, saveGame, setActiveId, saveGameLog]);

  const duplicateLineup = useCallback((id: string) => {
    const source = lineupList.find(l => String(l.id) === String(id));

    if (!source) {
      showToast({ type: "warning", title: "Lineup not found", message: "Unable to duplicate lineup." });
      return null;
    }

    const baseName = source.name?.trim() || 'LineUp';
    const existingNames = new Set(lineupList.map(l => l.name));

    let copyName = `${baseName} (Copy)`;
    let counter = 2;
    while (existingNames.has(copyName)) {
      copyName = `${baseName} (Copy ${counter})`;
      counter += 1;
    }

    const clonedLineup = source.lineup.map(player => ({ ...player }));
    const newId = generateUUID();

    const duplicated: SoftballLineup = {
      ...source,
      id: newId,
      name: copyName,
      lineup: clonedLineup,
      fieldPositions: { ...source.fieldPositions },
      status: {
        activePlayerCount: clonedLineup.filter(p => !p.isBenched).length,
        reentries: { ...source.status.reentries },
        subsUsed: { ...source.status.subsUsed },
        ops: []
      },
      isSubmitted: false,
      vacantPosition: source.vacantPosition ?? null
    };

    saveGame(duplicated);
    setActiveId(String(newId));
    StorageController.SET_DATA(PersistanceStorageKey.CURRENT_LINEUP_STATE, duplicated);

    // saveGameLog({
    //   id: generateUUID(),
    //   log: `${source.name} duplicated as ${copyName}.`,
    //   type: 'success',
    //   timestamp: new Date().toISOString()
    // });

    // showToast({ type: "success", title: "Lineup Copied", message: `${copyName} created.` });

    return duplicated;
  }, [lineupList, saveGame, setActiveId, saveGameLog]);

  const renameLineup = useCallback((id: string, newName: string) => {
    const trimmedName = newName.trim();

    if (!trimmedName) {
      showToast({ type: "warning", title: "Invalid Name", message: "Lineup name cannot be empty." });
      return null;
    }

    const target = lineupList.find(l => String(l.id) === String(id));

    if (!target) {
      showToast({ type: "warning", title: "Lineup not found", message: "Unable to rename lineup." });
      return null;
    }

    const renamedLineup: SoftballLineup = {
      ...target,
      name: trimmedName,
    };

    saveGame(renamedLineup);

    if (String(activeId) === String(id)) {
      StorageController.SET_DATA(PersistanceStorageKey.CURRENT_LINEUP_STATE, renamedLineup);
    }

    // saveGameLog({
    //   id: generateUUID(),
    //   log: `${target.name} renamed to ${trimmedName}.`,
    //   type: 'info',
    //   timestamp: new Date().toISOString()
    // });

    // showToast({ type: "success", title: "Lineup Renamed", message: `${trimmedName} saved.` });

    return renamedLineup;
  }, [lineupList, saveGame, activeId, saveGameLog]);

  // --- TOAST HELPER ---
  const toastError = useCallback((message: string) => {
    ToastMessage.TOAST_LONG_BOTTOM(message);
  }, []);

  const toastSuccess = useCallback((message: string) => {
    ToastMessage.TOAST_LONG_BOTTOM(message);
  }, []);

  // ==========================================
  // 3. LOGIC FUNCTIONS
  // =========================================

  const getAvailablePositions = useCallback(() => {
    const FIELD_ORDER = ["P", "C", "1B", "2B", "3B", "SS", "LF", "CF", "RF"];
    const lineup = gameState?.lineup ?? [];

    const takenFieldPositions = lineup
      .filter(p => p.fielding === true)
      .map(p => p.position);

    const dpSelected = lineup.some(p => p.type === "DP" || p.originalType === "DP");
    const flexSelected = lineup.some(p => p.type === "FLEX" || p.originalType === "FLEX");

    const remainingFieldPositions = FIELD_ORDER
      .filter(pos => !takenFieldPositions.includes(pos))
      .map(pos => ({ label: pos, value: pos }));

    const dropdown: { label: string; value: string }[] = [];

    // 1. Add remaining field positions (if any)
    dropdown.push(...remainingFieldPositions);

    // 2. Always show DP option (until selected)
    if (!dpSelected) {
      dropdown.push({ label: "DP", value: "DP" });
    }

    // 3. Always show FLEX option (until selected)
    if (!flexSelected) {
      dropdown.push({ label: "FLEX", value: "FLEX" });
    }

    // 4. Always add BENCH as last option
    dropdown.push({ label: "BENCH", value: "BENCH" });

    return dropdown;
  }, [gameState]);


  // Modified
  // const addPlayer = useCallback((newPlayer: Player) => {
  //   const lineup = gameState.lineup;
  //   // Check if position already exists (except BENCH)
  //   if (newPlayer.position !== "BENCH") {
  //     const exists = lineup.some(ele =>
  //       ele.position === newPlayer.position || ele.type === newPlayer.position
  //     );
  //     if (exists && newPlayer.position !== "FLEX" && newPlayer.position !== "DP") {
  //       return showToast({
  //         type: "warning",
  //         title: "Already exists",
  //         message: "This position is already filled"
  //       });
  //     }
  //   }

  //   let playerToAdd: Player;

  //   // SCENARIO 1: Adding FLEX (temporary state - no fielding position yet)
  //   if (newPlayer?.position === "FLEX") {
  //     playerToAdd = {
  //       ...newPlayer,
  //       id: generateUUID(),
  //       starter: true,
  //       isBenched: false,
  //       batting: false,
  //       fielding: gameState.vacantPosition ? true : false, // Temporarily not fielding
  //       battingOrder: 10,
  //       // position: gameState.vacantPosition ? gameState.vacantPosition : 'FLEX',
  //       // originalPosition: gameState.vacantPosition ? gameState.vacantPosition : 'FLEX',
  //       type: "FLEX",
  //       originalType: "FLEX",
  //       reentriesUsed: 0,
  //       pendingPositionAssignment: gameState.vacantPosition ? false : true
  //     };
  //   }
  //   // SCENARIO 2: Adding DP (batting only)
  //   else if (newPlayer?.position === "DP") {
  //     playerToAdd = {
  //       ...newPlayer,
  //       id: generateUUID(),
  //       starter: true,
  //       isBenched: false,
  //       batting: true,
  //       fielding: false,
  //       battingOrder: lineup.filter(p => !p.isBenched && p.type !== "FLEX").length + 1,
  //       position: "DP",
  //       originalPosition: "DP",
  //       type: "DP",
  //       originalType: "DP",
  //       reentriesUsed: 0,
  //     };
  //   }
  //   // Scenario 3 : Adding Bench 
  //   else if (newPlayer?.position === "BENCH") {
  //     playerToAdd = {
  //       ...newPlayer,
  //       id: generateUUID(),
  //       starter: false,
  //       isBenched: true,
  //       batting: true,
  //       fielding: false,
  //       battingOrder: lineup.filter(p => !p.isBenched).length + 1,
  //       position: newPlayer.position,
  //       originalPosition: newPlayer.position,
  //       type: "BENCH",
  //       originalType: "BENCH",
  //       reentriesUsed: 0,
  //     };
  //   }
  //   // for regular player
  //   else {
  //     playerToAdd = {
  //       ...newPlayer,
  //       id: generateUUID(),
  //       starter: false,
  //       isBenched: false,
  //       batting: true,
  //       fielding: true,
  //       battingOrder: lineup.filter(p => !p.isBenched && p.type !== "FLEX").length + 1,
  //       position: newPlayer.position,
  //       originalPosition: newPlayer.position,
  //       type: "regular",
  //       originalType: "regular",
  //       reentriesUsed: 0,
  //     };
  //   }

  //   const updatedLineup = [...lineup, playerToAdd];
  //   let updatedFieldPositions = { ...gameState.fieldPositions };

  //   if (playerToAdd.fielding && playerToAdd.position && playerToAdd.position !== "FLEX") {
  //     updatedFieldPositions[playerToAdd.position as keyof FieldPositions] = playerToAdd.player;
  //   }

  //   saveGame({
  //     ...gameState,
  //     lineup: updatedLineup,
  //     fieldPositions: updatedFieldPositions,
  //     status: {
  //       ...gameState.status,
  //       activePlayerCount: updatedLineup.filter(p => !p.isBenched).length,
  //     }
  //   });

  //   showToast({
  //     type: "success",
  //     title: "Player added",
  //     message: `${playerToAdd.player} has been added.`
  //   });
  // }, [gameState, saveGame]);

  const addPlayer = useCallback((newPlayer: Player) => {
    const lineup = gameState.lineup;

    // Basic validation: Check if position already exists (except BENCH/FLEX/DP)
    if (newPlayer.position !== "BENCH" && newPlayer.position !== "FLEX" && newPlayer.position !== "DP") {
      const exists = lineup.some(ele => ele.position === newPlayer.position);
      if (exists) {
        return showToast({
          type: "warning",
          title: "Already exists",
          message: "This position is already filled"
        });
      }
    }

    const hasDP = lineup.some(p => p.type === "DP");
    const hasFlex = lineup.some(p => p.type === "FLEX");
    const fieldingCount = lineup.filter(p => p.fielding && !p.isBenched).length;

    // ============================================
    // SCENARIO 1: Adding FLEX (No DP exists yet)
    // ============================================
    if (newPlayer?.position === "FLEX" && !hasDP) {

      // CASE 1A: 9 players already fielding - need to convert one to DP
      if (fieldingCount === 9) {
        throw {
          requiresModal: 'selectPlayerForDP',
          flexPlayerData: newPlayer,
          availablePlayers: lineup.filter(p => p.fielding && !p.isBenched)
        };
      }

      // CASE 1B: Less than 9 players - need to select vacant position for FLEX
      else {
        const FIELD_ORDER = ["P", "C", "1B", "2B", "3B", "SS", "LF", "CF", "RF"];
        const takenPositions = lineup.filter(p => p.fielding).map(p => p.position);
        const vacantPositions = FIELD_ORDER.filter(pos => !takenPositions.includes(pos));

        if (vacantPositions.length === 0) {
          return showToast({
            type: "error",
            title: "No Positions Available",
            message: "All field positions are taken."
          });
        }

        throw {
          requiresModal: 'selectPositionForFlex',
          flexPlayerData: newPlayer,
          vacantPositions: vacantPositions
        };
      }
    }

    // ============================================
    // SCENARIO 2: Adding FLEX (DP already exists)
    // ============================================
  if (newPlayer?.position === "FLEX" && hasDP) {

    const FIELD_ORDER = ["P", "C", "1B", "2B", "3B", "SS", "LF", "CF", "RF"];
    const takenPositions = lineup.filter(p => p.fielding).map(p => p.position);
    const vacantPositions = FIELD_ORDER.filter(pos => !takenPositions.includes(pos));
    
    // CASE 2A: There are vacant positions - show modal to select
    if (vacantPositions.length > 0) {
      throw {
        requiresModal: 'selectPositionForFlex',
        flexPlayerData: newPlayer,
        vacantPositions: vacantPositions
      };
    }
    
    // CASE 2B: All 9 positions filled - need to replace someone
    else if (fieldingCount === 9) {
      throw {
        requiresModal: 'assignFlexPosition',
        flexPlayerData: newPlayer,
        availableFielders: lineup.filter(p => p.fielding && !p.isBenched && p.type !== 'DP')
      };
    }
    
    // CASE 2C: Edge case - shouldn't happen
    else {
      return showToast({
        type: "error",
        title: "Invalid State",
        message: "Cannot add FLEX in current lineup state."
      });
    }
  }

    // ============================================
    // SCENARIO 3: Adding DP (No FLEX exists yet)
    // ============================================
    if (newPlayer?.position === "DP" && !hasFlex) {

      // CASE 3A: 9 players fielding - need to convert one to FLEX
      if (fieldingCount === 9) {
        throw {
          requiresModal: 'selectPlayerForFlex',
          dpPlayerData: newPlayer,
          availablePlayers: lineup.filter(p => p.fielding && !p.isBenched)
        };
      }

      // CASE 3B: Less than 9 players - add DP normally
      else {
        const playerToAdd: Player = {
          ...newPlayer,
          id: generateUUID(),
          starter: true,
          isBenched: false,
          batting: true,
          fielding: false,
          battingOrder: lineup.filter(p => !p.isBenched && p.type !== "FLEX").length + 1,
          position: "DP",
          originalPosition: "DP",
          type: "DP",
          originalType: "DP",
          reentriesUsed: 0,
        };

        const updatedLineup = [...lineup, playerToAdd];

        saveGame({
          ...gameState,
          lineup: updatedLineup,
          fieldPositions: gameState.fieldPositions,
          status: {
            ...gameState.status,
            activePlayerCount: updatedLineup.filter(p => !p.isBenched).length,
          }
        });

        return showToast({
          type: "success",
          title: "DP Added",
          message: `${playerToAdd.player} has been added.`
        });
      }
    }

    // ============================================
    // SCENARIO 4: Adding DP (FLEX already exists)
    // ============================================
    if (newPlayer?.position === "DP" && hasFlex) {
      const playerToAdd: Player = {
        ...newPlayer,
        id: generateUUID(),
        starter: true,
        isBenched: false,
        batting: true,
        fielding: false,
        battingOrder: lineup.filter(p => !p.isBenched && p.type !== "FLEX").length + 1,
        position: "DP",
        originalPosition: "DP",
        type: "DP",
        originalType: "DP",
        reentriesUsed: 0,
      };

      const updatedLineup = [...lineup, playerToAdd];

      saveGame({
        ...gameState,
        lineup: updatedLineup,
        fieldPositions: gameState.fieldPositions,
        status: {
          ...gameState.status,
          activePlayerCount: updatedLineup.filter(p => !p.isBenched).length,
        }
      });

      return showToast({
        type: "success",
        title: "DP Added",
        message: `${playerToAdd.player} has been added.`
      });
    }

    // ============================================
    // BENCH PLAYER
    // ============================================
    if (newPlayer?.position === "BENCH") {
      const playerToAdd: Player = {
        ...newPlayer,
        id: generateUUID(),
        starter: false,
        isBenched: true,
        batting: true,
        fielding: false,
        battingOrder: lineup.filter(p => !p.isBenched).length + 1,
        position: "BENCH",
        originalPosition: "BENCH",
        type: "BENCH",
        originalType: "BENCH",
        reentriesUsed: 0,
      };

      const updatedLineup = [...lineup, playerToAdd];

      saveGame({
        ...gameState,
        lineup: updatedLineup,
        fieldPositions: gameState.fieldPositions,
        status: {
          ...gameState.status,
          activePlayerCount: updatedLineup.filter(p => !p.isBenched).length,
        }
      });

      return showToast({
        type: "success",
        title: "Bench Player Added",
        message: `${playerToAdd.player} added to bench.`
      });
    }

    // ============================================
    // REGULAR FIELDING PLAYER
    // ============================================
    const playerToAdd: Player = {
      ...newPlayer,
      id: generateUUID(),
      starter: true,
      isBenched: false,
      batting: true,
      fielding: true,
      battingOrder: lineup.filter(p => !p.isBenched && p.type !== "FLEX").length + 1,
      position: newPlayer.position,
      originalPosition: newPlayer.position,
      type: "regular",
      originalType: "regular",
      reentriesUsed: 0,
    };

    const updatedLineup = [...lineup, playerToAdd];
    let updatedFieldPositions = { ...gameState.fieldPositions };
    updatedFieldPositions[playerToAdd.position as keyof FieldPositions] = playerToAdd.player;

    saveGame({
      ...gameState,
      lineup: updatedLineup,
      fieldPositions: updatedFieldPositions,
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => !p.isBenched).length,
      }
    });

    showToast({
      type: "success",
      title: "Player added",
      message: `${playerToAdd.player} has been added.`
    });

  }, [gameState, saveGame]);


  const updatePlayer = useCallback((
    playerId: string,
    updates: { name?: string; position?: string }
  ) => {
    const playerIndex = gameState.lineup.findIndex(p => p.id === playerId);
    if (playerIndex === -1) return showToast({ type: "warning", title: "Player not found", message: "Player not found" })

    const updatedLineup = [...gameState.lineup];
    updatedLineup[playerIndex] = {
      ...updatedLineup[playerIndex],
      ...(updates.name && { player: updates.name }),
      ...(updates.position && { position: updates.position }),
    };

    saveGame({ ...gameState, lineup: updatedLineup });

    showToast({ type: "success", title: "Player updated", message: `${updates.name} has been updated.` })
  }, [gameState, saveGame, toastError]);

  const deletePlayer = useCallback((playerId: string) => {
    const playerToDelete = gameState.lineup.find(p => p.id === playerId);
    if (!playerToDelete) {
      showToast({ type: "warning", title: "Player not found", message: "Player not found" });
      return;
    }

    // Store deleted player's batting order before removal
    const deletedBattingOrder = playerToDelete.battingOrder;

    let updatedFieldPositions = { ...gameState.fieldPositions };
    if (playerToDelete.position) {
      const posKey = playerToDelete.position as keyof FieldPositions;
      if (updatedFieldPositions[posKey] === playerToDelete.player) {
        delete updatedFieldPositions[posKey];
      }
    }

    // Remove the player from lineup
    const updatedLineup = gameState.lineup.filter(p => p.id !== playerId);

    console.log('updatedLineup', updatedLineup);

    // Update batting orders: shift down all players after the deleted player
    const reorderedLineup = updatedLineup.map((p) => {
      // Skip benched players and FLEX (or players without batting order)
      if (p.isBenched || p.type === 'FLEX' || !p.battingOrder) {
        return p;
      }

      // If player's batting order is greater than deleted player's order, decrement by 1
      if (deletedBattingOrder && p.battingOrder > deletedBattingOrder) {
        return {
          ...p,
          battingOrder: p.battingOrder - 1
        };
      }

      return p;
    });

    const remainingFieldPositions = Object.keys(updatedFieldPositions);
    
    


    saveGame({
      ...gameState,
      lineup: reorderedLineup,
      fieldPositions: updatedFieldPositions,
      vacantPosition: null,
      status: {
        ...gameState.status,
        activePlayerCount: reorderedLineup.filter(p => p.starter && !p.isBenched).length
      }
    });

    showToast({
      type: "success",
      title: "Player removed",
      message: `${playerToDelete.player} has been removed.`
    });
  }, [gameState, saveGame]);

  const validateFullLineup = useCallback((): {
    error: boolean;
    message?: string;
    requiresAction?: 'needFLEX' | 'needDP' | 'assignFlexPosition' | 'battingOrderGap';
  } => {
    const lineup = gameState.lineup;
    const corePositions = ["P", "C", "1B", "2B", "3B", "SS", "LF", "CF", "RF"];

    const hasDP = lineup.some(p => p.type === "DP" || p.originalType === "DP");
    const hasFlex = lineup.some(p => p.type === "FLEX" || p.originalType === "FLEX");

    const fieldingPlayers = lineup.filter(p => p.fielding && p.type !== "FLEX");
    const coreFilledPositions = lineup
      .filter(p => p.fielding)
      .map(p => p.position)
      .filter(pos => corePositions.includes(pos));

    // IMPORTANT: DP exists with 9 fielders but no FLEX
    if (hasDP && !hasFlex && fieldingPlayers.length === 9) {
      return {
        error: true,
        message: "You have DP in the Lineup. Add a FLEX player to complete the 10-player lineup.",
        requiresAction: 'needFLEX'
      };
    }

    // NEW: FLEX exists but no DP
    if (hasFlex && !hasDP) {
      return {
        error: true,
        message: "You have FLEX in the Lineup. Add a DP player to complete the 10-player lineup.",
        requiresAction: 'needDP'
      };
    }

    // Check all 9 core positions filled
    const missingCore = corePositions.filter(pos => !coreFilledPositions.includes(pos));
    if (missingCore.length > 0) {
      return {
        error: true,
        message: `Missing positions: ${missingCore.join(", ")}`
      };
    }

    // Check duplicates
    const duplicates = coreFilledPositions.filter(
      (pos, idx) => coreFilledPositions.indexOf(pos) !== idx
    );
    if (duplicates.length > 0) {
      return {
        error: true,
        message: `Duplicate positions: ${[...new Set(duplicates)].join(", ")}`
      };
    }

    // NEW: Check batting order integrity
    const battingOrders = lineup
      .filter(p => !p.isBenched && p.type !== 'FLEX' && p.battingOrder)
      .map(p => p.battingOrder)
      .sort((a, b) => a - b);

    const expectedLength = hasDP ? 9 : fieldingPlayers.length;
    if (battingOrders.length !== expectedLength) {
      return {
        error: true,
        message: "Batting order count mismatch.",
        requiresAction: 'battingOrderGap'
      };
    }

    // Success
    return { error: false };
  }, [gameState]);


  // Scenario 1: Convert existing player to DP, FLEX takes their position
const convertPlayerToDPAndAddFlex = useCallback((playerId: string, flexPlayerData: Player) => {
  const player = gameState.lineup.find(p => p.id === playerId);
  
  if (!player) {
    return showToast({ type: "error", title: "Error", message: "Player not found" });
  }

  const flexPosition = player.position; // FLEX will take this
  const playerBattingOrder = player.battingOrder;

  // 1. Convert selected player to DP
  let updatedLineup = gameState.lineup.map(p => {
    if (p.id === playerId) {
      return {
        ...p,
        batting: true,
        fielding: false,
        position: 'DP',
        originalPosition: 'DP',
        type: 'DP' as PlayerType,
        originalType: 'DP',
        battingOrder: playerBattingOrder // Keep same batting order
      };
    }
    return p;
  });

  // 2. Add FLEX player to the position
  const flexPlayer: Player = {
    ...flexPlayerData,
    id: generateUUID(),
    starter: true,
    isBenched: false,
    batting: false,
    fielding: true,
    battingOrder: 10,
    position: flexPosition,
    originalPosition: flexPosition,
    type: "FLEX",
    originalType: "FLEX",
    reentriesUsed: 0,
  };

  const finalLineup = [...updatedLineup, flexPlayer];

  // 3. Update field positions
  const updatedFieldPositions = { ...gameState.fieldPositions };
  updatedFieldPositions[flexPosition as keyof FieldPositions] = flexPlayer.player;

  saveGame({
    ...gameState,
    lineup: finalLineup as Player[],
    fieldPositions: updatedFieldPositions,
    status: {
      ...gameState.status,
      activePlayerCount: finalLineup.filter(p => !p.isBenched).length
    }
  });

  showToast({
    type: "success",
    title: "FLEX & DP Added",
    message: `${player.player} is now DP. ${flexPlayer.player} fields at ${flexPosition}.`
  });

}, [gameState, saveGame, saveGameLog]);

// Scenario 2: Assign FLEX to a vacant position (no DP conversion needed)
const assignFlexToPosition = useCallback((position: string, flexPlayerData: Player) => {
  const flexPlayer: Player = {
    ...flexPlayerData,
    id: generateUUID(),
    starter: true,
    isBenched: false,
    batting: false,
    fielding: true,
    battingOrder: 10,
    position: position,
    originalPosition: position,
    type: "FLEX",
    originalType: "FLEX",
    reentriesUsed: 0,
  };

  const updatedLineup = [...gameState.lineup, flexPlayer];
  const updatedFieldPositions = { ...gameState.fieldPositions };
  updatedFieldPositions[position as keyof FieldPositions] = flexPlayer.player;

  saveGame({
    ...gameState,
    lineup: updatedLineup,
    fieldPositions: updatedFieldPositions,
    status: {
      ...gameState.status,
      activePlayerCount: updatedLineup.filter(p => !p.isBenched).length
    }
  });

  showToast({
    type: "success",
    title: "FLEX Added",
    message: `${flexPlayer.player} assigned to ${position}.`
  });

}, [gameState, saveGame]);

// Scenario 3: Convert existing player to FLEX, add DP
const convertPlayerToFlexAndAddDP = useCallback((playerId: string, dpPlayerData: Player) => {
  const player = gameState.lineup.find(p => p.id === playerId);
  
  if (!player) {
    return showToast({ type: "error", title: "Error", message: "Player not found" });
  }

  const playerBattingOrder = player.battingOrder;

  // 1. Convert selected player to FLEX
  let updatedLineup = gameState.lineup.map(p => {
    if (p.id === playerId) {
      return {
        ...p,
        batting: false,         // FLEX doesn't bat
        fielding: true,         // Keeps fielding
        battingOrder: 10,       // FLEX is always 10th
        type: 'FLEX' as PlayerType,
        originalType: 'FLEX'
      };
    }
    return p;
  });

  // 2. Reorder batting orders (close the gap)
  updatedLineup = updatedLineup.map(p => {
    if (p.isBenched || p.type === 'FLEX' || !p.battingOrder) {
      return p;
    }
    if (p.battingOrder > playerBattingOrder) {
      return { ...p, battingOrder: p.battingOrder - 1 };
    }
    return p;
  });

  // 3. Add DP player
  const dpPlayer: Player = {
    ...dpPlayerData,
    id: generateUUID(),
    starter: true,
    isBenched: false,
    batting: true,
    fielding: false,
    battingOrder: updatedLineup.filter(p => !p.isBenched && p.type !== "FLEX").length + 1,
    position: "DP",
    originalPosition: "DP",
    type: "DP",
    originalType: "DP",
    reentriesUsed: 0,
  };

  const finalLineup = [...updatedLineup, dpPlayer];

  saveGame({
    ...gameState,
    lineup: finalLineup as Player[],
    fieldPositions: gameState.fieldPositions,
    status: {
      ...gameState.status,
      activePlayerCount: finalLineup.filter(p => !p.isBenched).length
    }
  });

  showToast({
    type: "success",
    title: "DP & FLEX Added",
    message: `${player.player} is now FLEX. ${dpPlayer.player} added as DP.`
  });

}, [gameState, saveGame, saveGameLog]);

const assignFlexFieldingPosition = useCallback((flexPlayerData: Player, replacedPlayerId: string) => {
    const replacedPlayer = gameState.lineup.find(p => p.id === replacedPlayerId);

    if (!replacedPlayer) {
      return showToast({
        type: "warning",
        title: "Player not found",
        message: "Unable to complete FLEX assignment"
      });
    }

    const benchedBattingOrder = replacedPlayer.battingOrder;
    const takenPosition = replacedPlayer.position; // FLEX will take this position

    // 1. Create the FLEX player object
    const flexPlayer: Player = {
      ...flexPlayerData,
      id: generateUUID(),
      starter: true,
      isBenched: false,
      batting: false,
      fielding: true,
      battingOrder: 10,
      position: takenPosition,
      originalPosition: takenPosition,
      type: "FLEX",
      originalType: "FLEX",
      reentriesUsed: 0,
    };

    // 2. Update lineup - bench replaced player and add FLEX
    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === replacedPlayerId) {
        return {
          ...p,
          starter: false,
          isBenched: true,
          batting: false,
          fielding: false,
          position: 'BENCH',
          originalPosition: 'BENCH',
          type: 'BENCH' as PlayerType,
          originalType: 'BENCH',
          battingOrder: null,
        };
      }
      return p;
    });

    // 3. Add FLEX to the lineup
    const lineupWithFlex = [...updatedLineup, flexPlayer];

    // 4. Reorder batting orders (shift down after benched player)
    const reorderedLineup = lineupWithFlex.map((p) => {
      if (p.isBenched || p.type === 'FLEX' || !p.battingOrder) {
        return p;
      }

      if (benchedBattingOrder && p.battingOrder > benchedBattingOrder) {
        return {
          ...p,
          battingOrder: p.battingOrder - 1
        };
      }

      return p;
    });

    console.log('reorderedList,',reorderedLineup);
    

    // 5. Update field positions map
    const updatedFieldPositions = { ...gameState.fieldPositions };
    updatedFieldPositions[takenPosition as keyof FieldPositions] = flexPlayer.player;

    // 6. Save game state
    saveGame({
      ...gameState,
      lineup: reorderedLineup as Player[],
      fieldPositions: updatedFieldPositions,
      status: {
        ...gameState.status,
        activePlayerCount: reorderedLineup.filter(p => !p.isBenched).length
      }
    });

    showToast({
      type: "success",
      title: "FLEX Position Assigned",
      message: `${flexPlayer.player} now fields at ${takenPosition}. ${replacedPlayer.player} moved to bench.`
    });
}, [gameState, saveGame, saveGameLog]);

  const getPlayer = (id: string, list: Player[]) => list.find(p => p.id === id);

  const swapPlayersProperties = useCallback((idA: string, idB: string) => {
    const playerA = gameState.lineup.find(p => p.id === idA);
    const playerB = gameState.lineup.find(p => p.id === idB);

    if (!playerA || !playerB) {
      showToast({
        type: "warning",
        title: "Player not found",
        message: "One or both players not found."
      });
      return;
    }

    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === idA) {
        // FLEX case: only swap names
        if (playerA.type === 'FLEX' || playerB.type === 'FLEX') {
          console.log('Player FLEX swap:', playerA, playerB);
          
          return { ...p, player: playerB.player };
        }

        // Regular case: both active players → swap battingOrder only
        if (!playerA.isBenched && !playerB.isBenched) {

          console.log('Regular active player swap:', playerA, playerB);
          return { ...p, battingOrder: playerB.battingOrder };
        }



        console.log('Benched player swap:', playerA, playerB);

        // One or both benched → swap all properties
        return {
          ...p,
          player: playerB.player,
          // starter: playerB.starter,
          // isBenched: playerB.isBenched,
          // battingOrder : playerB.battingOrder,
          // batting : playerB.batting,
          // fielding : playerB.fielding,
          // position : playerB.position,
          // originalPosition : playerB.originalPosition,
          // type : playerB.type,
          // originalType : playerB.originalType
        };
      }

      if (p.id === idB) {
        // FLEX case: only swap names
        if (playerA.type === 'FLEX' || playerB.type === 'FLEX') {
          console.log('Player B FLEX swap:', playerB, playerA);
          return { ...p, player: playerA.player };
        }

        // Regular case: both active players → swap battingOrder only
        if (!playerA.isBenched && !playerB.isBenched) {
          console.log('Regular active player B swap:', playerB, playerA);
          return { ...p, battingOrder: playerA.battingOrder };
        }

        // One or both benched → swap all properties
        console.log('Benched player B swap:', playerB, playerA);
        return {
          ...p,
          player: playerA.player,
          // starter: playerA.starter,
          // isBenched: playerA.isBenched,
          // battingOrder : playerA.battingOrder,
          // batting : playerA.batting,
          // fielding : playerA.fielding,
          // position : playerA.position,
          // originalPosition : playerA.originalPosition,
          // type : playerA.type,
          // originalType : playerA.originalType
        };
      }

      return p;
    });


    // Sync with MMKV
    StorageController.SET_DATA(
      PersistanceStorageKey.CURRENT_LINEUP_STATE,
      JSON.stringify(updatedLineup)
    );

    const newState = {
      ...gameState,
      lineup: updatedLineup,
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => !p.isBenched).length,
      },
    };

    saveGame(newState);

    saveGameLog({
      id: generateUUID(),
      log: `${playerA.player} and ${playerB.player} swapped properties.`,
      type: 'info',
      timestamp: new Date().toISOString(),
    });

    // showToast({
    //   type: "success",
    //   title: "Position Swap",
    //   message: `${playerA.player} and ${playerB.player} swapped positions.`,
    // });
  }, [gameState, saveGame, saveGameLog]);

  /**
 * Swaps fielding positions between two active fielders.
 * Does NOT affect batting order.
 */
  const swapFieldingPositions = useCallback((idA: string, idB: string) => {
    const playerA = gameState.lineup.find(p => p.id === idA);
    const playerB = gameState.lineup.find(p => p.id === idB);

    // 1. Validation
    if (!playerA || !playerB) {
      showToast({ type: "warning", title: "Error", message: "Player not found." });
      return;
    }

    // Ensure they are eligible fielders (Not Bench, Not DP-Batting-Only)
    if (!playerA.fielding || !playerB.fielding) {
      showToast({
        type: "warning",
        title: "Invalid Swap",
        message: "Both players must be active fielders to swap positions."
      });
      return;
    }

    // Capture current positions
    const posA = playerA.position;
    const originalPosA = playerA.originalPosition;

    const posB = playerB.position;
    const originalPosB = playerB.originalPosition;

    // 2. Perform Swap
    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === idA) {
        return {
          ...p,
          position: posB,                // A takes B's current position
          originalPosition: originalPosB // A takes B's original designation
        };
      }
      if (p.id === idB) {
        return {
          ...p,
          position: posA,                // B takes A's current position
          originalPosition: originalPosA // B takes A's original designation
        };
      }
      return p;
    });

    // 3. Update Visual Field Map (Optional but recommended if you use fieldPositions object)
    const updatedFieldPositions = { ...gameState.fieldPositions };
    updatedFieldPositions[posA as keyof typeof gameState.fieldPositions] = playerB.player;
    updatedFieldPositions[posB as keyof typeof gameState.fieldPositions] = playerA.player;

    // 4. Save State
    saveGame({
      ...gameState,
      lineup: updatedLineup,
      fieldPositions: updatedFieldPositions
    });

    // 5. Log & Feedback
    const msg = `${playerA.player} (${posA}) swapped field positions with ${playerB.player} (${posB}).`;

    showToast({ type: "success", title: "Field Swap", message: msg });

    saveGameLog({
      id: generateUUID(),
      log: msg,
      type: 'swap',
      timestamp: new Date().toISOString()
    });

  }, [gameState, saveGame, saveGameLog]);


  const swapPlayersInCreateLine = useCallback((idA: string, idB: string) => {
    // setGameState(prevState => {
    //   const playerA = getPlayer(idA, prevState.lineup);
    //   const playerB = getPlayer(idB, prevState.lineup);

    //   if (!playerA || !playerB) {
    //     showToast({
    //       type: "warning",
    //       title: "Player not found",
    //       message: "One or both players not found.",
    //     });
    //     return prevState; // no state change
    //   }

    //   const updatedLineup = prevState.lineup.map(p => {
    //     if (p.id === idA) return { ...p, player: playerB.player };
    //     if (p.id === idB) return { ...p, player: playerA.player };
    //     return p;
    //   });

    //   const newState = {
    //     ...prevState,
    //     lineup: updatedLineup,
    //     status: {
    //       ...prevState.status,
    //       activePlayerCount: updatedLineup.filter(p => !p.isBenched).length,
    //     }
    //   };

    //   // Persist storage (doesn’t need clone)
    //   StorageController.SET_DATA(
    //     PersistanceStorageKey.CURRENT_LINEUP_STATE,
    //     newState
    //   );

    //   showToast({
    //     type: "success",
    //     title: "Position Swap",
    //     message: `${playerA.player} and ${playerB.player} swapped positions.`,
    //   });

    //   return newState;  // ⬅ React gets a brand new correct state
    // });
  }, [showToast, getPlayer]);


  const substitute = useCallback((incomingId: string, outgoingId: string) => {
    const incoming = getPlayer(incomingId, gameState.lineup);
    const outgoing = getPlayer(outgoingId, gameState.lineup);

    if (!incoming || !outgoing) return;

    if (!incoming.isBenched) {
      showToast({ type: "warning", title: "Player Not on Bench", message: `${incoming.player} is not on the bench.` })
      return;
    }

    if (!incoming.starter && incoming.reentriesUsed >= 1) {
      showToast({
        type: "warning",
        title: "Re-Entry Not Allowed",
        message: `${incoming.player} is a substitute who has already played. They cannot re-enter.`
      });
      return;
    }

    if (incoming.starter && incoming.reentriesUsed >= 2) {
      showToast({
        type: "warning",
        title: "Re-Entry Not Allowed",
        message: `${incoming.player} has already used their re-entry allowance.`
      });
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
          type: (outgoing.type === 'FLEX' ? 'FLEX' : (outgoing.type === 'DP' ? 'DP' : 'regular')) as PlayerType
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

    showToast({ type: "success", title: "Player Substituted", message: `${incoming?.player} substituted in for ${outgoing?.player}.` })

    saveGameLog({
      id: generateUUID(),
      log: `${incoming?.player} substituted in for ${outgoing?.player}.`,
      type: 'swap',
      timestamp: new Date().toISOString()
    });
  }, [gameState, saveGame, saveGameLog, toastError]);

  const swapPositions = useCallback((idA: string, idB: string) => {
    const pA = getPlayer(idA, gameState.lineup);
    const pB = getPlayer(idB, gameState.lineup);

    if (!pA || !pB) {
      showToast({ type: "warning", title: "Swap Not Allowed", message: "Both players must be currently fielding to swap positions." })
      return;
    }

    // NORMAL SUBSTITUTION: Both players fielding
    if (pA.fielding && pB.fielding) {
      const posA = pA.position;
      const posB = pB.position;

      const updatedLineup = gameState.lineup.map(p => {
        if (p.id === idA) return { ...p, position: posB };
        if (p.id === idB) return { ...p, position: posA };
        return p;
      });

      const actionDescription = `${pA.player} and ${pB.player} swapped positions: ${posA} ↔ ${posB}.`;

      saveGame({
        ...gameState,
        lineup: updatedLineup,
        status: {
          ...gameState.status,
          activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
        }
      });

      showToast({
        type: "success",
        title: "Positions Swapped",
        message: actionDescription
      });

      saveGameLog({
        id: generateUUID(),
        log: actionDescription,
        type: 'swap',
        timestamp: new Date().toISOString()
      });
      return;
    }

    // OP SUBSTITUTION: One player is fielding, other is OP
    if ((pA.fielding && pB.position === 'OP') || (pB.fielding && pA.position === 'OP')) {
      const fieldPlayer = pA.fielding ? pA : pB;
      const opPlayer = pB.position === 'OP' ? pB : pA;
      const fieldPosition = fieldPlayer.position;

      const updatedLineup = gameState.lineup.map(p => {
        if (p.id === fieldPlayer.id) {
          // Field player becomes OP
          return { ...p, position: 'OP', fielding: false, type: 'OP' as PlayerType };
        }
        if (p.id === opPlayer.id) {
          // OP player becomes fielder
          return { ...p, position: fieldPosition, fielding: true };
        }
        return p;
      });

      const actionDescription = `${fieldPlayer.player} sent to OP, ${opPlayer.player} now fields at ${fieldPosition}.`;

      saveGame({
        ...gameState,
        lineup: updatedLineup,
        status: {
          ...gameState.status,
          activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
        }
      });

      showToast({
        type: "success",
        title: "OP Swap",
        message: actionDescription
      });

      saveGameLog({
        id: generateUUID(),
        log: actionDescription,
        type: 'swap',
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Invalid case: Neither player is fielding or valid OP swap
    toastError("Valid swaps: field ↔ field or field ↔ OP only.");
  }, [gameState, saveGame, saveGameLog, getPlayer, toastError]);

  const flexBatsForDP = useCallback((flexId: string, dpId: string) => {
    const dp = getPlayer(dpId, gameState.lineup);
    if (!dp) return;

    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === flexId) {
        return { ...p, batting: true, battingOrder: dp.battingOrder, type: 'FLEX_BAT' as PlayerType };
      }
      if (p.id === dpId) {
        return { ...p, batting: false, position: 'BENCH', isBenched: true, reentriesUsed: p.reentriesUsed + 1, type: 'BENCH' as PlayerType };
      }
      return p;
    });

    saveGame({
      ...gameState,
      lineup: updatedLineup,
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => !p.isBenched).length
      }
    });

    showToast({ type: "success", title: "DP/FLEX Update", message: `${getPlayer(flexId, updatedLineup)?.player} now bats for ${getPlayer(dpId, updatedLineup)?.player}(DP left the field).` })
    saveGameLog({
      id: generateUUID(),
      log: `${getPlayer(flexId, updatedLineup)?.player} now bats for ${getPlayer(dpId, updatedLineup)?.player}(DP left the field).`,
      type: "info",
      timestamp: new Date().toISOString()
    });
  }, [gameState, saveGame, saveGameLog]);

  const dpPlaysDefenseForFlex = useCallback((dpId: string, flexId: string) => {
    const flex = getPlayer(flexId, gameState.lineup);
    const dp = getPlayer(dpId, gameState.lineup);

    if (flex?.type !== 'FLEX' || dp?.type !== 'DP') {
      showToast({ type: "warning", title: "DP/FLEX Update", message: "Invalid selection: Requires specific DP and FLEX players." })
      return;
    }

    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === dpId) {
        return { ...p, fielding: true, position: flex.position, type: 'DP_FIELD' as PlayerType };
      }
      if (p.id === flexId) {
        return { ...p, fielding: false, position: 'BENCH', isBenched: true, reentriesUsed: p.reentriesUsed + 1 };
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

    showToast({ type: "success", title: "DP/FLEX Update", message: `${dp.player} now fields at ${flex.position} as FLEX leaves the field.` })

    saveGameLog({
      id: generateUUID(),
      log: `${dp.player} now fields at ${flex.position} as FLEX leaves the field.`,
      type: "info",
      timestamp: new Date().toISOString()
    });
  }, [gameState, saveGame, saveGameLog, toastError]);

  const dpPlaysDefenseForRegular = useCallback((dpId: string, regularId: string) => {
    const dp = getPlayer(dpId, gameState.lineup);
    const reg = getPlayer(regularId, gameState.lineup);

    if (dp?.position !== 'DP') {
      toastError("First player must be DP.");
      showToast({ type: "warning", title: "DP/FLEX Update", message: `First player must be DP.` })
      return;
    }
    if (reg?.type === 'FLEX' || reg?.position === 'DP') {
      showToast({ type: "warning", title: "DP/FLEX Update", message: "Second player must be a regular player." })
      return;
    }

    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === dpId) {
        return {
          ...p,
          fielding: true,
          position: reg!.position,
          type: 'DP_FIELD' as PlayerType
        };
      }
      if (p.id === regularId) {
        return {
          ...p,
          fielding: false,
          position: 'OP',
          type: 'OP' as PlayerType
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

    showToast({ type: "info", title: "DP Takes Field", message: `${dp?.player} takes defensive position of ${reg?.player}, who becomes OP.` })

    saveGameLog({
      id: generateUUID(),
      log: `${dp?.player} takes defensive position of ${reg?.player}, who becomes OP.`,
      type: 'info',
      timestamp: new Date().toISOString()
    });
  }, [gameState, saveGame, saveGameLog, toastError]);

  /**
 * Rule: Bench Player Becomes DP (Special Substitution)
 * - Bench player takes DP's batting position
 * - Original DP goes to bench
 * - FLEX stops batting (returns to fielding)
 * - Team returns to 10 players
 */
  const substituteBenchForDP = useCallback((benchPlayerId: string) => {
    // Find required players
    const benchPlayer = getPlayer(benchPlayerId, gameState.lineup);
    const currentDp = gameState.lineup.find(p => p.position === 'DP');
    const currentFlex = gameState.lineup.find(p => p.type === 'FLEX_BAT');

    // Validation
    if (!benchPlayer) {
      showToast({ type: "warning", title: "Player not found", message: "Bench player not found." })
      return false;
    }
    if (!currentDp) {
      showToast({
        type: "warning", title: "DP Not Found",
        message: "No current DP found in lineup."
      })
      return false;
    }
    if (!currentFlex) {
      showToast({
        type: "warning", title: "FLEX Not Batting",
        message: "FLEX is not currently batting."
      })
      return false;
    }
    if (!benchPlayer.isBenched) {
      showToast({
        type: "warning", title: "Player Not on Bench",
        message: "Selected player is not on bench."
      })
      return false;
    }

    // Check bench player eligibility
    if (!benchPlayer.starter && benchPlayer.reentriesUsed > 0) {
      showToast({
        type: "warning",
        title: "Re-Entry Not Allowed",
        message: "This substitute cannot re-enter."
      });
      return false;
    }

    const updatedLineup = gameState.lineup.map(p => {
      // 1. Bench player becomes new DP (takes batting spot)
      if (p.id === benchPlayerId) {
        return {
          ...p,
          isBenched: false,
          batting: true,
          fielding: false,
          battingOrder: currentDp.battingOrder,
          position: 'DP',
          type: 'DP' as PlayerType
        };
      }

      // 2. Original DP goes to bench
      if (p.id === currentDp.id) {
        return {
          ...p,
          isBenched: true,
          batting: false,
          fielding: false,
          position: 'BENCH',
          type: 'BENCH' as PlayerType,
          // reentriesUsed: p.reentriesUsed + 1
        };
      }

      // 3. FLEX returns to fielding (stops batting)
      if (p.id === currentFlex.id) {
        return {
          ...p,
          batting: false,
          type: 'FLEX' as PlayerType
        };
      }

      return p;
    });

    saveGame({
      ...gameState,
      lineup: updatedLineup,
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => !p.isBenched).length
      }
    });

    // Success feedback and logging
    showToast({
      type: "success",
      title: "DP/FLEX Update",
      message: `${benchPlayer.player} now batting as DP for ${currentDp.player}.`
    });

    saveGameLog({
      id: generateUUID(),
      log: `${benchPlayer.player} substituted as new DP for ${currentDp.player}. Team back to 10 players.`,
      type: 'success',
      timestamp: new Date().toISOString()
    });

    return true;
  }, [gameState, getPlayer, saveGame, toastError, toastSuccess, saveGameLog, generateUUID]);


  /**
 * Rule: Bench Player Becomes FLEX (Special Substitution)
 * - Bench player takes FLEX's fielding position
 * - Original FLEX goes to bench
 * - DP starts fielding (takes FLEX's previous position)
 * - Team returns to 10 players
 */
  const substituteBenchForFlex = useCallback((benchPlayerId: string) => {
    // Find required players
    const benchPlayer = getPlayer(benchPlayerId, gameState.lineup);
    const currentFlex = gameState.lineup.find(p => p.type === 'FLEX' || p.originalType === 'FLEX');
    const currentDp = gameState.lineup.find(p => p.type === 'DP' || p.originalType === 'DP');

    // Validation
    if (!benchPlayer) {
      showToast({ type: "warning", title: "Player not found", message: "Bench player not found." })
      return false;
    }
    if (!currentFlex) {
      showToast({
        type: "warning", title: "FLEX Not Batting",
        message: "FLEX is not currently batting."
      })
      return false;
    }
    if (!currentDp || currentDp.isBenched) {
      showToast({
        type: "warning", title: "DP/FLEX Update",
        message: "DP must be active to substitute FLEX."
      })
      return false;
    }
    if (!benchPlayer.isBenched) {
      showToast({
        type: "warning", title: "Player Not on Bench",
        message: "Selected player is not on bench."
      })
      return false;
    }

    // Check bench player eligibility
    if (!benchPlayer.starter && benchPlayer.reentriesUsed > 0) {
      showToast({
        type: "warning",
        title: "Re-Entry Not Allowed",
        message: "This substitute cannot re-enter."
      });
      return false;
    }

    const updatedLineup = gameState.lineup.map(p => {
      // 1. Bench player becomes new FLEX (takes fielding position)
      if (p.id === benchPlayerId) {
        return {
          ...p,
          isBenched: false,
          batting: false,
          fielding: true,
          position: currentFlex.position,
          type: 'FLEX' as PlayerType
        };
      }

      // 2. Original FLEX goes to bench
      if (p.id === currentFlex.id) {
        return {
          ...p,
          isBenched: true,
          batting: false,
          fielding: false,
          position: 'BENCH',
          type: 'BENCH' as PlayerType,
          reentriesUsed: p.reentriesUsed + 1
        };
      }

      // 3. DP takes FLEX's previous fielding position
      if (p.id === currentDp.id) {
        return {
          ...p,
          fielding: true,
          position: currentFlex.position,
          type: 'DP_FIELD' as PlayerType
        };
      }

      return p;
    });

    saveGame({
      ...gameState,
      lineup: updatedLineup,
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => !p.isBenched).length
      }
    });


    showToast({
      type: "success",
      title: "DP/FLEX Update",
      message: `${benchPlayer.player} now FLEX, ${currentFlex.player} moves to bench`
    });

    saveGameLog({
      id: generateUUID(),
      log: `${benchPlayer.player} substituted as new FLEX for ${currentFlex.player}. DP now fields.`,
      type: 'success',
      timestamp: new Date().toISOString()
    });

    return true;
  }, [gameState, getPlayer, saveGame, toastError, toastSuccess, saveGameLog, generateUUID]);


  /**
   * Rule: Complex Substitution - OP → Original Position, Flex → Bat, Original DP → Bench
   * - OP player returns to their original fielding position
   * - Flex player takes DP's batting spot
   * - Original DP player goes to bench
   */
  const opToFieldFlexToBatDpToBench = useCallback((opPlayerId: string, flexPlayerId: string, dpPlayerId: string) => {
    const opPlayer = getPlayer(opPlayerId, gameState.lineup);
    const flexPlayer = getPlayer(flexPlayerId, gameState.lineup);
    const dpPlayer = getPlayer(dpPlayerId, gameState.lineup);

    // Validation
    if (!opPlayer || !flexPlayer || !dpPlayer) {
      showToast({ type: "warning", title: "Invalid Players", message: "One or more players not found." });
      return false;
    }

    if (opPlayer.position !== 'OP') {
      showToast({ type: "warning", title: "Invalid OP", message: "First player must be OP." });
      return false;
    }

    if (flexPlayer.type !== 'FLEX') {
      showToast({ type: "warning", title: "Invalid Flex", message: "Second player must be Flex." });
      return false;
    }

    if (dpPlayer.position !== 'DP') {
      showToast({ type: "warning", title: "Invalid DP", message: "Third player must be DP." });
      return false;
    }

    const updatedLineup = gameState.lineup.map(p => {
      // 1. OP player returns to original position (starts fielding)
      if (p.id === opPlayerId) {
        return {
          ...p,
          position: opPlayer.originalPosition,
          fielding: true,
          batting: false
        };
      }

      // 2. Flex player takes DP's batting spot
      if (p.id === flexPlayerId) {
        return {
          ...p,
          batting: true,
          battingOrder: dpPlayer.battingOrder,
          type: 'FLEX_BAT' as PlayerType,
          fielding: false
        };
      }

      // 3. Original DP goes to bench
      if (p.id === dpPlayerId) {
        return {
          ...p,
          isBenched: true,
          batting: false,
          fielding: false,
          position: 'BENCH',
          type: 'BENCH' as PlayerType,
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
        activePlayerCount: updatedLineup.filter(p => !p.isBenched).length
      }
    });

    const actionDescription = `${opPlayer.player} returns to ${opPlayer.originalPosition}, ${flexPlayer.player} now bats #${dpPlayer.battingOrder}, ${dpPlayer.player} benched.`;

    showToast({
      type: "success",
      title: "Substitution Complete",
      message: actionDescription
    });

    saveGameLog({
      id: generateUUID(),
      log: actionDescription,
      type: 'success',
      timestamp: new Date().toISOString()
    });

    return true;
  }, [gameState, getPlayer, saveGame, saveGameLog, generateUUID]);

  const reinstateDp = useCallback((incomingDpId: string) => {
    const currentFlex = gameState.lineup.find(p => p.type === 'FLEX_BAT');
    const incoming = getPlayer(incomingDpId, gameState.lineup);

    if (!currentFlex) {
      showToast({
        type: "warning",
        title: "No DP Available",
        message: "The FLEX is not currently batting, so there is no DP to re-instate."
      });
      return;
    }
    if (!incoming) return;

    if (!incoming.isBenched) {
      showToast({
        type: "warning",
        title: "Invalid DP Selection",
        message: "The returning/new DP must be selected from the bench."
      });
      return;
    }

    if (!incoming.starter && incoming.reentriesUsed > 0) {
      showToast({
        type: "warning",
        title: "Player Ineligible",
        message: "This substitute is ineligible to enter the game."
      });
      return;
    }

    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === currentFlex.id) {
        return { ...p, batting: false, battingOrder: 10, type: 'FLEX' as PlayerType };
      }
      if (p.id === incomingDpId) {
        return {
          ...p,
          isBenched: false,
          batting: true,
          fielding: false,
          type: 'DP' as PlayerType,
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

    showToast({ type: "success", title: "DP/FLEX Update", message: `${incoming?.player} reinstated as DP, FLEX stopped batting.` })

    saveGameLog({
      id: generateUUID(),
      log: `${incoming?.player} reinstated as DP, FLEX stopped batting.`,
      type: 'success',
      timestamp: new Date().toISOString()
    });
  }, [gameState, saveGame, saveGameLog, toastError]);

  const resetGame = useCallback(() => {
    // 1. Guard clause: Can't reset if no game is selected
    if (!activeId) return;


    // 2. Create the clean state preserving the ID and Name
    const cleanState: SoftballLineup = gameState?.isMock
      ? {
        ...gameState,
        id: activeId,
        name: gameState.name,
        lineup: MOCK_INITIAL_STATE,
        isMock: true,
        fieldPositions: {
          "1B": "Sarah Jones",
          "2B": "Maya Burks",
          "C": "Alex Johnson",
          "3B": "Riley Samson",
          "LF": "Jordan Jarvis",
          "CF": "Taylor Ellis",
          "RF": "Morgan Borrow",
          "SS": "Avery Russell",
          "P": "Cameron Carver"
        },
        status: {
          activePlayerCount: 10, // 9 fielders + 1 DP/Flex split = 10 active players
          reentries: {},
          subsUsed: {},
          ops: []
        }
      }
      : {
        ...gameState,
        id: activeId,
        name: gameState.name,
        // Explicitly reset these:
        lineup: [],
        fieldPositions: {},
        status: {
          activePlayerCount: 0,
          reentries: {},
          subsUsed: {},
          ops: []
        }
      };

    // 3. Update the List (which auto-updates gameState via useMemo)
    setLineupList(prevList => {
      const newList = prevList.map(game =>
        game.id === activeId ? cleanState : game
      );

      // Persist the entire updated list
      StorageController.SET_DATA(PersistanceStorageKey.ALL_LINEUPS, JSON.stringify(newList));
      return newList;
    });

  }, [activeId, gameState.name]);


  // --- EXPOSE VALUE ---
  const value = {
    gameState,
    saveGame,

    lineupList,
    activeId,
    setActiveId,
    startNewLineup,
    switchLineup,
    deleteLineup,
    // overwriteLineup,
    duplicateLineup,
    renameLineup,

    getAvailablePositions,
    addPlayer,
    updatePlayer,
    deletePlayer,
    resetGame,
    validateFullLineup,
    convertPlayerToDPAndAddFlex,
    assignFlexToPosition,
    convertPlayerToFlexAndAddDP,
    assignFlexFieldingPosition,
    // AssignDPandMoveToFlex,
    swapPlayersProperties,
    swapFieldingPositions,
    substitute,
    swapPositions,
    flexBatsForDP,
    dpPlaysDefenseForFlex,
    dpPlaysDefenseForRegular,
    substituteBenchForDP,
    substituteBenchForFlex,
    opToFieldFlexToBatDpToBench,
    reinstateDp,
    swapPlayersInCreateLine
  };

  return (
    <SoftballContext.Provider value={value}>
      {children}
    </SoftballContext.Provider>
  );
};

// ==========================================
// 4. CUSTOM HOOK
// ==========================================
export const useSoftballRulesEngine = () => {
  const context = useContext(SoftballContext);
  if (!context) {
    throw new Error("useSoftballRulesEngine must be used within a SoftballProvider");
  }
  return context;
};