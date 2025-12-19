
import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { StorageController } from '../store/mmkv/StorageController';
import { PersistanceStorageKey } from '../store/mmkv/PersistanceStorageKey';
import { ToastMessage } from '../adapter/alert/ToastMessage';
import { generateUUID } from '../utils/uuid';
import { useGameLogEngine } from './GameLogContext';
import { showToast } from '../utils/showToast';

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
  status: GameStatus;
}

// --- CONTEXT INTERFACE ---
interface SoftballContextType {
  gameState: SoftballLineup;
  isSubmitted : boolean;
  setisSubmitted : (val : boolean) => void;
  saveGame: (newState: SoftballLineup) => void;
  getAvailablePositions: () => { label: string; value: string }[];
  addPlayer: (newPlayer: Player, lineupname: string) => void;
  updatePlayer: (playerId: string, updates: { name?: string; position?: string }) => void;
  deletePlayer: (playerId: string) => void;
  resetGame: () => void;
  validateFullLineup: () => { error: boolean; message?: string; requiresAction? : string};
  assignFlexFieldingPosition : (flexId: string, replacedPlayerId: string) => void;
  swapPlayersProperties: (idA: string, idB: string) => void;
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
  }
};

const SoftballContext = createContext<SoftballContextType | undefined>(undefined);

// ==========================================
// 2. PROVIDER COMPONENT
// ==========================================

export const SoftballProvider = ({ children }: { children: ReactNode }) => {
  const { saveGameLog } = useGameLogEngine(); // Using your GameLog hook/context

  // --- INITIALIZE STATE ---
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

  const [isSubmitted,setisSubmitted] = useState<boolean>(false)

  // --- PERSISTENCE HELPER ---
  const saveGame = useCallback((newState: SoftballLineup) => {
    // Deep clone to ensure new reference for React
    const clonedState = JSON.parse(JSON.stringify(newState));
    setGameState(clonedState);
    // Async persistence (or sync depending on your MMKV setup)
    StorageController.SET_DATA(PersistanceStorageKey.CURRENT_LINEUP_STATE, newState);
  }, []);

  // --- TOAST HELPER ---
  const toastError = useCallback((message: string) => {
    ToastMessage.TOAST_LONG_BOTTOM(message);
  }, []);

  const toastSuccess = useCallback((message: string) => {
    ToastMessage.TOAST_LONG_BOTTOM(message);
  }, []);

  // ==========================================
  // 3. LOGIC FUNCTIONS
  // ==========================================

  // const getAvailablePositions = useCallback(() => {
  //   const FIELD_ORDER = ["1B", "2B", "3B", "C", "P", "LF", "CF", "RF", "SS"];
  //   const lineup = gameState?.lineup ?? [];

  //   const takenFieldPositions = lineup
  //     .filter(p => p.fielding === true)
  //     .map(p => p.position);

  //   const defensiveCount = takenFieldPositions.length;
  //   const dpSelected = lineup.some(p => p.type === "DP");
  //   const flexSelected = lineup.some(p => p.type === "FLEX");
  //   const totalLineupCount = lineup.length;

  //   const remainingFieldPositions = FIELD_ORDER
  //     .filter(pos => !takenFieldPositions.includes(pos))
  //     .map(pos => ({ label: pos, value: pos }));

  //   const dropdown: { label: string; value: string }[] = [];

  //   // Always show remaining field positions if defensive spots < 9
  //   if (remainingFieldPositions.length == 1 && !flexSelected && dpSelected) {
  //     dropdown.push({ label: "FLEX", value: "FLEX" });
  //     dropdown.push({ label: "BENCH", value: "BENCH" });
  //     return dropdown
  //   }

  //   if (remainingFieldPositions.length == 0) {
  //     if (!dpSelected) {
  //       dropdown.push({ label: "DP", value: "DP" });
  //     }
  //     if (!flexSelected) {
  //       dropdown.push({ label: "FLEX", value: "FLEX" });
  //     }
  //     if( !dpSelected && !flexSelected){
  //       dropdown.push({ label: "BENCH", value: "BENCH" });
  //     }
  //     return dropdown
  //   }

  //   if (defensiveCount <= 9) {
  //     dropdown.push(...remainingFieldPositions);
  //     if (!dpSelected) {
  //       dropdown.push({ label: "DP", value: "DP" });

  //       dropdown.push({ label: "BENCH", value: "BENCH" });
  //     }
  //     if (!flexSelected) {
  //       dropdown.push({ label: "FLEX", value: "FLEX" });

  //       dropdown.push({ label: "BENCH", value: "BENCH" });

  //     }
  //   }
  //   dropdown.push({ label: "BENCH", value: "BENCH" });


  //   return dropdown;
  // }, [gameState]);


  // Modified 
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




  // const addPlayer = useCallback((newPlayer: Player, lineupname: string) => {
  //   const lineup = gameState.lineup;

  //   if (newPlayer.position !== "BENCH") {
  //     const exists = lineup.some(ele =>
  //       ele.position === newPlayer.position || ele.type === newPlayer.position
  //     );
  //     if (exists) {
  //       return showToast({ type: "warning", title: "Already exists", message: "Player already exists" })
  //     }
  //   }

  //   const getNextBattingOrder = () => {
  //     const starterOrders = lineup
  //       .filter(p => p.type !== "BENCH")
  //       .map(p => p.battingOrder)
  //       .sort((a, b) => a - b);

  //     for (let i = 1; i <= starterOrders.length; i++) {
  //       if (!starterOrders.includes(i)) return i;
  //     }
  //     return starterOrders.length + 1;
  //   };

  //   const FIELD_ORDER = ["1B", "2B", "3B", "C", "P", "LF", "CF", "RF", "SS"];
  //   const getRemainingPosition = () => {
  //     const taken = lineup.map(p => p.position);
  //     return FIELD_ORDER.find(pos => !taken.includes(pos)) ?? null;
  //   };

  //   let playerToAdd: Player;

  //   if (newPlayer?.position === "FLEX") {
  //     const remainingPos = getRemainingPosition();
  //     if (!remainingPos) {
  //       console.warn("No remaining fielding position available for FLEX");
  //       return;
  //     }
  //     playerToAdd = {
  //       ...newPlayer,
  //       id: generateUUID(),
  //       starter: true,
  //       isBenched: false,
  //       batting: true,
  //       fielding: true,
  //       battingOrder: 10,
  //       position: 'FLEX',
  //       originalPosition: 'FLEX',
  //       type: "FLEX",
  //       originalType: "FLEX",
  //       reentriesUsed: 0,
  //     };
  //   } else if (newPlayer?.position === "DP") {
  //     playerToAdd = {
  //       ...newPlayer,
  //       id: generateUUID(),
  //       starter: true,
  //       isBenched: false,
  //       batting: true,
  //       fielding: false,
  //       battingOrder: getNextBattingOrder(),
  //       position: "DP",
  //       originalPosition: "DP",
  //       type: "DP",
  //       originalType: "DP",
  //       reentriesUsed: 0,
  //     };
  //   } else {
  //     playerToAdd = {
  //       ...newPlayer,
  //       id: generateUUID(),
  //       starter: newPlayer.position !== "BENCH",
  //       isBenched: newPlayer.position === "BENCH",
  //       batting: true,
  //       fielding: newPlayer.position !== "BENCH",
  //       battingOrder: getNextBattingOrder(),
  //       position: newPlayer.position,
  //       originalPosition: newPlayer.position,
  //       type: newPlayer.position === "BENCH" ? "BENCH" : "regular",
  //       originalType: "regular",
  //       reentriesUsed: 0,
  //     };
  //   }

  //   const updatedLineup = [...lineup, playerToAdd];
  //   let updatedFieldPositions = { ...gameState.fieldPositions };

  //   if (playerToAdd.fielding && playerToAdd.position) {
  //     updatedFieldPositions[playerToAdd.position as keyof FieldPositions] = playerToAdd.player;
  //   }

  //   saveGame({
  //     ...gameState,
  //     lineup: updatedLineup,
  //     fieldPositions: updatedFieldPositions,
  //     name: lineupname,
  //     status: {
  //       ...gameState.status,
  //       activePlayerCount: updatedLineup.filter(p => p.type !== "BENCH").length,
  //     }
  //   });

  //   showToast({ type: "success", title: "Player added", message: `${playerToAdd.player} has been added.` })
  // }, [gameState, saveGame, toastError]);


  // Modified
  const addPlayer = useCallback((newPlayer: Player, lineupname: string) => {
    const lineup = gameState.lineup;

    // Check if position already exists (except BENCH)
    if (newPlayer.position !== "BENCH") {
      const exists = lineup.some(ele =>
        ele.position === newPlayer.position || ele.type === newPlayer.position
      );
      if (exists && newPlayer.position !== "FLEX" && newPlayer.position !== "DP") {
        return showToast({
          type: "warning",
          title: "Already exists",
          message: "This position is already filled"
        });
      }
    }

    let playerToAdd: Player;

    // SCENARIO 1: Adding FLEX (temporary state - no fielding position yet)
    if (newPlayer?.position === "FLEX") {
      playerToAdd = {
        ...newPlayer,
        id: generateUUID(),
        starter: true,
        isBenched: false,
        batting: false,
        fielding: false, // Temporarily not fielding
        battingOrder: 10,
        position: 'FLEX',
        originalPosition: 'FLEX',
        type: "FLEX",
        originalType: "FLEX",
        reentriesUsed: 0,
        pendingPositionAssignment: true // Flag for incomplete setup
      };
    }
    // SCENARIO 2: Adding DP (batting only)
    else if (newPlayer?.position === "DP") {
      playerToAdd = {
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
    }
    // Scenario 3 : Adding Bench 
    else if (newPlayer?.position === "BENCH"){
      playerToAdd = {
        ...newPlayer,
        id: generateUUID(),
        starter: false,
        isBenched: true,
        batting: true,
        fielding: false,
        battingOrder: lineup.filter(p => !p.isBenched).length + 1,
        position: newPlayer.position,
        originalPosition: newPlayer.position,
        type: "BENCH",
        originalType: "BENCH",
        reentriesUsed: 0,
      };
    }
    // for regular player
    else {
      playerToAdd = {
        ...newPlayer,
        id: generateUUID(),
        starter: false,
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
    }

    const updatedLineup = [...lineup, playerToAdd];
    let updatedFieldPositions = { ...gameState.fieldPositions };

    if (playerToAdd.fielding && playerToAdd.position && playerToAdd.position !== "FLEX") {
      updatedFieldPositions[playerToAdd.position as keyof FieldPositions] = playerToAdd.player;
    }

    saveGame({
      ...gameState,
      lineup: updatedLineup,
      fieldPositions: updatedFieldPositions,
      name: lineupname,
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

  // const deletePlayer = useCallback((playerId: string) => {
  //   const playerToDelete = gameState.lineup.find(p => p.id === playerId);
  //   if (!playerToDelete) {
  //     showToast({ type: "warning", title: "Player not found", message: "Player not found" })
  //     return;
  //   }

  //   let updatedFieldPositions = { ...gameState.fieldPositions };
  //   if (playerToDelete.position) {
  //     const posKey = playerToDelete.position as keyof FieldPositions;
  //     if (updatedFieldPositions[posKey] === playerToDelete.player) {
  //       delete updatedFieldPositions[posKey];
  //     }
  //   }

  //   const updatedLineup = gameState.lineup.filter(p => p.id !== playerId);

  //   saveGame({
  //     ...gameState,
  //     lineup: updatedLineup,
  //     fieldPositions: updatedFieldPositions,
  //     status: {
  //       ...gameState.status,
  //       activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
  //     }
  //   });

  //   showToast({ type: "success", title: "Player removed", message: `${playerToDelete.player} has been removed.` })
  // }, [gameState, saveGame, toastError]);

  // const validateFullLineup = useCallback((): { error: boolean; message?: string } => {
  //   const activePlayers = gameState.lineup;
  //   const corePositions = ["P", "C", "1B", "2B", "3B", "SS", "LF", "CF", "RF"];
  //   const positions = activePlayers.map(p => p.position);
  //   const types = activePlayers.map(p => p.type);


  //   const fieldingPlayerCount = activePlayers.filter(p => p.fielding).length;

  //   const hasDP = positions.includes("DP") || types.includes("DP_FIELD") || types.includes("FLEX_BAT") || types.includes("OP");
  //   const hasFlex = types.includes("FLEX");


  //   const coreFilledPositions = positions.filter(pos => corePositions.includes(pos));
  //   const starterCount = activePlayers.filter(p => p.starter).length;

  //   const requiredCount = hasFlex && hasDP ? 10 : 9;

  //   console.table({
  //     hasDP,
  //     hasFlex,
  //     positions,
  //     types,
  //     corePositions,
  //     coreFilledPositions,
  //     starterCount,
  //     requiredCount,
  //     fieldingPlayerCount
  //   })

  //   if (starterCount < requiredCount) {
  //     const missing = requiredCount - starterCount;
  //     const missingCorePositions = corePositions.filter(pos => !coreFilledPositions.includes(pos));
  //     if (missing === 1 && missingCorePositions.length === 1 && hasDP && hasFlex) {
  //       return { error: true, message: `You need a ${missingCorePositions[0]} player to continue.` };
  //     }
  //     if (missing === 1 && missingCorePositions.length === 1 && hasDP) {
  //       return { error: true, message: `You need a Flex player to continue.` };
  //     }

  //     if (!hasDP && hasFlex) {
  //       return { error: true, message: `You need a DP player to continue.` };
  //     }

  //     if (missing === 1 && missingCorePositions.length === 1) {
  //       return { error: true, message: `You need 1 more player: ${missingCorePositions[0]}` };
  //     }
  //     if (missing === 2 && missingCorePositions.length === 2) {
  //       return { error: true, message: `You need 2 more players: ${missingCorePositions.join(", ")}` };
  //     }
  //     return { error: true, message: `You need ${missing} more player${missing > 1 ? "s" : ""} to continue.` };
  //   }

  //   const missingCore = corePositions.filter(pos => !coreFilledPositions.includes(pos));
  //   if (missingCore.length > 0) {
  //     return { error: true, message: `Missing required positions: ${missingCore.join(", ")}` };
  //   }

  //   const duplicateCore = coreFilledPositions.filter(
  //     (pos, idx) => coreFilledPositions.indexOf(pos) !== idx
  //   );
  //   if (duplicateCore.length > 0) {
  //     return { error: true, message: `Multiple players assigned to: ${[...new Set(duplicateCore)].join(", ")}` };
  //   }

  //   if (hasFlex && !hasDP) {
  //     return { error: true, message: `FLEX can be selected only when DP is selected.` };
  //   }

  //   // saveGameLog({
  //   //   id: generateUUID(),
  //   //   log: "Line Up has been validated successfully.",
  //   //   type: 'target',
  //   //   timestamp: new Date().toISOString()
  //   // })
  //   return { error: false };
  // }, [gameState]);

  // Modified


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

    saveGame({
      ...gameState,
      lineup: reorderedLineup,
      fieldPositions: updatedFieldPositions,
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
    requiresAction?: 'needDP' | 'needFLEX' | 'assignFlexPosition' | 'assignFlexAfterDP';
  } => {
    const lineup = gameState.lineup;
    const corePositions = ["P", "C", "1B", "2B", "3B", "SS", "LF", "CF", "RF"];

    const hasDP = lineup.some(p => p.type === "DP" || p.originalType === "DP");
    const hasFlex = lineup.some(p => p.type === "FLEX" || p.originalType === "FLEX");
    const flexPlayer = lineup.find(p => p.type === "FLEX");

    const fieldingPlayers = lineup.filter(p => p.fielding && p.type !== "FLEX");
    const coreFilledPositions = lineup
      .filter(p => p.fielding)
      .map(p => p.position)
      .filter(pos => corePositions.includes(pos));

    // SCENARIO 1: FLEX added but no DP
    if (hasFlex && !hasDP) {
      return {
        error: true,
        message: "FLEX requires a DP. Please add a DP player.",
        requiresAction: 'needDP'
      };
    }

    // SCENARIO 1 continued: FLEX and DP both added, but FLEX has no fielding position
    if (hasFlex && hasDP && flexPlayer?.pendingPositionAssignment) {
      return {
        error: true,
        message: "Select a fielding player to replace with FLEX.",
        requiresAction: 'assignFlexPosition'
      };
    }

    // SCENARIO 2: DP added but no FLEX (when all 9 positions filled)
    if (hasDP && !hasFlex && fieldingPlayers.length === 9) {
      return {
        error: true,
        message: "Add a FLEX player to complete 10-player lineup.",
        requiresAction: 'needFLEX'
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

    // Success
    return { error: false };
  }, [gameState]);


  // AssignFLEX position for incomplete Setup
const assignFlexFieldingPosition = useCallback((flexId: string, replacedPlayerId: string) => {
  const flexPlayer = gameState.lineup.find(p => p.id === flexId);
  const replacedPlayer = gameState.lineup.find(p => p.id === replacedPlayerId);

  if (!flexPlayer || !replacedPlayer) {
    return showToast({
      type: "warning",
      title: "Player not found",
      message: "Unable to complete FLEX assignment"
    });
  }

  // Store the benched player's batting order before changes
  const benchedBattingOrder = replacedPlayer.battingOrder;

  const updatedLineup = gameState.lineup.map(p => {
    // FLEX takes the replaced player's fielding position
    if (p.id === flexId) {
      return {
        ...p,
        fielding: true,
        position: replacedPlayer.position,
        originalPosition: replacedPlayer.position,
        pendingPositionAssignment: false,
        batting: false, // FLEX doesn't bat
        battingOrder: 10 // FLEX is typically 10th
      };
    }
    
    // Replaced player goes to bench
    if (p.id === replacedPlayerId) {
      return {
        ...p,
        isBenched: true,
        batting: false,
        fielding: false,
        position: 'BENCH',
        originalPosition: 'BENCH',
        type: 'BENCH',
        originalType: 'BENCH',
        battingOrder: null, // Remove batting order
      };
    }
    
    return p;
  });

  // Update batting orders: shift down all players after the benched player
  const updatedBattingOrderLineUp = updatedLineup.map((p) => {
    // Skip benched players and FLEX
    if (p.isBenched || p.type === 'FLEX') {
      return p;
    }

    // If player's batting order is greater than benched player's order, decrement by 1
    if (p.battingOrder && p.battingOrder > benchedBattingOrder) {
      return {
        ...p,
        battingOrder: p.battingOrder - 1
      };
    }

    return p;
  });

  saveGame({
    ...gameState,
    lineup: updatedBattingOrderLineUp,
    status: {
      ...gameState.status,
      activePlayerCount: updatedBattingOrderLineUp.filter(p => !p.isBenched).length
    }
  });

  showToast({
    type: "success",
    title: "FLEX Position Assigned",
    message: `${flexPlayer.player} now fields at ${replacedPlayer.position}`
  });
}, [gameState, saveGame]);


  const getPlayer = (id: string, list: Player[]) => list.find(p => p.id === id);

  // const swapPlayersProperties = useCallback((idA: string, idB: string) => {
  //   const playerA = gameState.lineup.find(p => p.id === idA);
  //   const playerB = gameState.lineup.find(p => p.id === idB);


  //   if (!playerA || !playerB) {
  //     showToast({
  //       type: "warning",
  //       title: "Player not found",
  //       message: "One or both players not found."
  //     });
  //     return gameState.lineup; // Return unchanged
  //   }

  //   const updatedPlayers = [...gameState.lineup];
  //   const flexUpdatedPlayers: Player[] = [];
  //   const nonFlexUpdatedPlayers: Player[] = [];

  //   if (playerA.type === 'FLEX' || playerB.type === 'FLEX') {
  //     flexUpdatedPlayers.push(...gameState.lineup.map(p => {
  //       if (p.id === idA) return {
  //         ...p,
  //         batting: playerB.batting,
  //         fielding: playerB.fielding,
  //         player: playerB.player,
  //       };
  //       if (p.id === idB) return {
  //         ...p,
  //         batting: playerA.batting,
  //         fielding: playerA.fielding,
  //         player: playerA.player,
  //       };
  //       return p;
  //     }));

  //     StorageController.SET_DATA(
  //       PersistanceStorageKey.MOCKUP_LINEUP_STATE,
  //       JSON.stringify(flexUpdatedPlayers)
  //     );

  //     showToast({
  //       type: "success",
  //       title: "Position Swap",
  //       message: `${playerA.player} and ${playerB.player} swapped positions.`
  //     });
  //   }
  //   else {
  //     nonFlexUpdatedPlayers.push(...gameState.lineup.map(p => {
  //       if (p.id === idA) return {
  //         ...p,
  //         batting: playerB.batting,
  //         fielding: playerB.fielding,
  //         battingOrder: playerB.isBenched ? playerA.battingOrder : playerB.battingOrder,
  //         player: playerB.player,
  //         // type: playerB.type,
  //         // originalType: playerB.originalType,
  //         // position: playerB.position,
  //         // originalPosition: playerB.originalPosition
  //       };
  //       if (p.id === idB) return {
  //         ...p,
  //         batting: playerA.batting,
  //         fielding: playerA.fielding,
  //         battingOrder: playerA.isBenched ? playerB.battingOrder : playerA.battingOrder,
  //         player: playerA.player,
  //         // type: playerA.type,
  //         // originalType: playerA.originalType,
  //         // position: playerA.position,
  //         // originalPosition: playerA.originalPosition
  //       };
  //       return p;
  //     }));


  //     // Sync with MMKV storage
  //     StorageController.SET_DATA(
  //       PersistanceStorageKey.MOCKUP_LINEUP_STATE,
  //       JSON.stringify(nonFlexUpdatedPlayers)
  //     );

  //     showToast({
  //       type: "success",
  //       title: "Position Swap",
  //       message: `${playerA.player} and ${playerB.player} swapped positions.`
  //     });
  //   }


  //   const newState = {
  //     ...gameState,
  //     lineup: playerA.type === 'FLEX' || playerB.type === 'FLEX' ? flexUpdatedPlayers : nonFlexUpdatedPlayers,
  //     status: {
  //       ...gameState.status,
  //       activePlayerCount: (playerA.type === 'FLEX' || playerB.type === 'FLEX' ? flexUpdatedPlayers : nonFlexUpdatedPlayers).filter(p => !p.isBenched).length
  //     }
  //   };

  //   saveGame(newState);
  //   saveGameLog({
  //     id: generateUUID(),
  //     log: `${playerA?.player} and ${playerB?.player} swapped properties.`,
  //     type: 'info',
  //     timestamp: new Date().toISOString()
  //   });

  //   showToast({ type: "success", title: "Position Swap", message: `${playerA?.player} and ${playerB?.player} swapped positions.` })

  // }, [gameState, saveGame, saveGameLog, toastError]);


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
        // Case 1: Both players are NOT benched → swap battingOrder
        if (!playerA.isBenched && !playerB.isBenched) {
          return {
            ...p,
            battingOrder: playerB.battingOrder,
          };
        }

        // Case 2: One or both benched → swap only player name
        return {
          ...p,
          player: playerB.player,
          starter : playerB.starter,
          isBenched : playerB.isBenched,
        };
      }

      if (p.id === idB) {
        // Case 1: Both players are NOT benched → swap battingOrder
        if (!playerA.isBenched && !playerB.isBenched) {
          return {
            ...p,
            battingOrder: playerA.battingOrder,
          };
        }

        // Case 2: One or both benched → swap only player name
        return {
          ...p,
          player: playerA.player,
          starter : playerA.starter,
          isBenched : playerA.isBenched,
        };
      }

      return p;
    });

    // Sync with MMKV
    StorageController.SET_DATA(
      PersistanceStorageKey.MOCKUP_LINEUP_STATE,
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

    showToast({
      type: "success",
      title: "Position Swap",
      message: `${playerA.player} and ${playerB.player} swapped positions.`,
    });
  }, [gameState, saveGame, saveGameLog]);

  const swapPlayersInCreateLine = useCallback((idA: string, idB: string) => {
    setGameState(prevState => {
      const playerA = getPlayer(idA, prevState.lineup);
      const playerB = getPlayer(idB, prevState.lineup);

      if (!playerA || !playerB) {
        showToast({
          type: "warning",
          title: "Player not found",
          message: "One or both players not found.",
        });
        return prevState; // no state change
      }

      const updatedLineup = prevState.lineup.map(p => {
        if (p.id === idA) return { ...p, player: playerB.player };
        if (p.id === idB) return { ...p, player: playerA.player };
        return p;
      });

      const newState = {
        ...prevState,
        lineup: updatedLineup,
        status: {
          ...prevState.status,
          activePlayerCount: updatedLineup.filter(p => !p.isBenched).length,
        }
      };

      // Persist storage (doesn’t need clone)
      StorageController.SET_DATA(
        PersistanceStorageKey.CURRENT_LINEUP_STATE,
        newState
      );

      showToast({
        type: "success",
        title: "Position Swap",
        message: `${playerA.player} and ${playerB.player} swapped positions.`,
      });

      return newState;  // ⬅ React gets a brand new correct state
    });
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
        return { ...p, fielding: true, position: reg!.position, type: 'DP_FIELD' as PlayerType };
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
    StorageController.REMOVE_DATA(PersistanceStorageKey.CURRENT_LINEUP_STATE);
    setGameState(INITIAL_STATE);
  }, []);

  // --- EXPOSE VALUE ---
  const value = {
    gameState,
    isSubmitted,
    setisSubmitted,
    saveGame,
    getAvailablePositions,
    addPlayer,
    updatePlayer,
    deletePlayer,
    resetGame,
    validateFullLineup,
    assignFlexFieldingPosition,
    swapPlayersProperties,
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

















// import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
// import { StorageController } from '../store/mmkv/StorageController';
// import { PersistanceStorageKey } from '../store/mmkv/PersistanceStorageKey';
// import { ToastMessage } from '../adapter/alert/ToastMessage';
// import { generateUUID } from '../utils/uuid';
// import { useGameLogEngine } from './GameLogContext';
// import { showToast } from '../utils/showToast';

// // ==========================================
// // 1. TYPE DEFINITIONS
// // ==========================================

// export type PlayerType = 'regular' | 'DP' | 'FLEX' | 'OP' | 'FLEX_BAT' | 'DP_FIELD' | 'BENCH';

// export interface Player {
//   id: string;
//   player: string;       // Name
//   starter: boolean;     // Is in the starting 10?
//   isBenched: boolean;   // Is currently on the bench?
//   batting: boolean;
//   fielding: boolean;
//   battingOrder: number; // 1-10
//   position: string; // Current field position (P, C, 1B...)
//   originalPosition: string; // Saved for reference
//   type: PlayerType;
//   originalType: 'regular' | 'DP' | 'FLEX';
//   reentriesUsed: number;
// }

// export interface FieldPositions {
//   P: string; C: string; '1B': string; '2B': string;
//   '3B': string; SS: string; LF: string; CF: string; RF: string;
// }

// export interface GameStatus {
//   activePlayerCount: number;
//   reentries: Record<string, number>;
//   subsUsed: Record<string, number>;
//   ops: string[];
// }

// export interface SoftballLineup {
//   id: string | number;
//   name: string;
//   lineup: Player[];
//   fieldPositions: Partial<FieldPositions>;
//   status: GameStatus;
// }

// // --- CONTEXT INTERFACE ---
// interface SoftballContextType {
//   gameState: SoftballLineup;
//   saveGame: (newState: SoftballLineup) => void;
//   getAvailablePositions: () => { label: string; value: string }[];
//   addPlayer: (newPlayer: Player, lineupname: string) => void;
//   updatePlayer: (playerId: string, updates: { name?: string; position?: string }) => void;
//   deletePlayer: (playerId: string) => void;
//   resetGame: () => void;
//   validateFullLineup: () => { error: boolean; message?: string };
//   swapPlayersProperties: (idA: string, idB: string) => void;
//   substitute: (incomingId: string, outgoingId: string) => void;
//   swapPositions: (idA: string, idB: string) => void;
//   flexBatsForDP: (flexId: string, dpId: string) => void;
//   dpPlaysDefenseForFlex: (dpId: string, flexId: string) => void;
//   dpPlaysDefenseForRegular: (dpId: string, regularId: string) => void;
//   substituteBenchForDP: (benchPlayerId: string) => void;
//   substituteBenchForFlex: (benchPlayerId: string) => void;
//   opToFieldFlexToBatDpToBench: (opPlayerId: string, flexPlayerId: string, dpPlayerId: string) => void;
//   reinstateDp: (incomingDpId: string) => void;
// }

// const INITIAL_STATE: SoftballLineup = {
//   id: generateUUID(),
//   name: '',
//   lineup: [],
//   fieldPositions: {},
//   status: {
//     activePlayerCount: 0,
//     reentries: {},
//     subsUsed: {},
//     ops: []
//   }
// };

// const SoftballContext = createContext<SoftballContextType | undefined>(undefined);

// // ==========================================
// // 2. PROVIDER COMPONENT
// // ==========================================

// export const SoftballProvider = ({ children }: { children: ReactNode }) => {
//   const { saveGameLog } = useGameLogEngine(); // Using your GameLog hook/context

//   // --- INITIALIZE STATE ---
//   const [gameState, setGameState] = useState<SoftballLineup>(() => {
//     const savedData = StorageController.GET_STRING(PersistanceStorageKey.CURRENT_LINEUP_STATE);
//     if (savedData) {
//       try {
//         return JSON.parse(savedData);
//       } catch (e) {
//         console.error("Failed to parse saved game", e);
//         return INITIAL_STATE;
//       }
//     }
//     return INITIAL_STATE;
//   });

//   // --- PERSISTENCE HELPER ---
//   const saveGame = useCallback((newState: SoftballLineup) => {
//     // Deep clone to ensure new reference for React
//     const clonedState = JSON.parse(JSON.stringify(newState));
//     setGameState(clonedState);
//     // Async persistence (or sync depending on your MMKV setup)
//     StorageController.SET_DATA(PersistanceStorageKey.CURRENT_LINEUP_STATE, newState);
//   }, []);

//   // --- TOAST HELPER ---
//   const toastError = useCallback((message: string) => {
//     ToastMessage.TOAST_LONG_BOTTOM(message);
//   }, []);

//   const toastSuccess = useCallback((message: string) => {
//     ToastMessage.TOAST_LONG_BOTTOM(message);
//   }, []);

//   // ==========================================
//   // 3. LOGIC FUNCTIONS
//   // ==========================================

//   const getAvailablePositions = useCallback(() => {
//     const FIELD_ORDER = ["1B", "2B", "3B", "C", "P", "LF", "CF", "RF", "SS"];
//     const lineup = gameState?.lineup ?? [];

//     const takenFieldPositions = lineup
//       .filter(p => p.fielding === true)
//       .map(p => p.position);

//     const defensiveCount = takenFieldPositions.length;
//     const dpSelected = lineup.some(p => p.type === "DP");
//     const flexSelected = lineup.some(p => p.type === "FLEX");

//     const remainingFieldPositions = FIELD_ORDER
//       .filter(pos => !takenFieldPositions.includes(pos))
//       .map(pos => ({ label: pos, value: pos }));

//     const dropdown: { label: string; value: string }[] = [];

//     if (defensiveCount < 8) {
//       dropdown.push(...remainingFieldPositions);
//       dropdown.push({ label: "BENCH", value: "BENCH" });
//       return dropdown;
//     }

//     if (defensiveCount === 8) {
//       if (!dpSelected) {
//         dropdown.push(...remainingFieldPositions);
//         dropdown.push({ label: "DP", value: "DP" });
//         dropdown.push({ label: "BENCH", value: "BENCH" });
//         return dropdown;
//       }
//       if (dpSelected && !flexSelected) {
//         dropdown.push({ label: "FLEX", value: "FLEX" });
//         dropdown.push({ label: "BENCH", value: "BENCH" });
//         return dropdown;
//       }
//     }

//     if (defensiveCount === 9 && !flexSelected && !dpSelected) {
//       if (!dpSelected) {
//         dropdown.push({ label: "BENCH", value: "BENCH" });
//         return dropdown;
//       }
//       // Note: Logic derived from your provided code
//       if (!dpSelected && flexSelected) {
//         dropdown.push({ label: "DP", value: "DP" });
//         dropdown.push({ label: "BENCH", value: "BENCH" });
//         return dropdown;
//       }
//     }

//     if (defensiveCount === 9 && flexSelected && !dpSelected) {
//       if (!dpSelected && flexSelected) {
//         dropdown.push({ label: "DP", value: "DP" });
//         dropdown.push({ label: "BENCH", value: "BENCH" });
//         return dropdown;
//       }
//     }

//     if (defensiveCount === 9 && dpSelected && !flexSelected) {
//       dropdown.push({ label: "FLEX", value: "FLEX" });
//       dropdown.push({ label: "BENCH", value: "BENCH" });
//       return dropdown;
//     }

//     dropdown.push({ label: "BENCH", value: "BENCH" });
//     return dropdown;
//   }, [gameState]);

//   const addPlayer = useCallback((newPlayer: Player, lineupname: string) => {
//     const lineup = gameState.lineup;

//     if (newPlayer.position !== "BENCH") {
//       const exists = lineup.some(ele =>
//         ele.position === newPlayer.position || ele.type === newPlayer.position
//       );
//       if (exists) {
//         return showToast({ type: "warning", title: "Already exists", message: "Player already exists" })
//       }
//     }

//     const getNextBattingOrder = () => {
//       const starterOrders = lineup
//         .filter(p => p.type !== "BENCH")
//         .map(p => p.battingOrder)
//         .sort((a, b) => a - b);

//       for (let i = 1; i <= starterOrders.length; i++) {
//         if (!starterOrders.includes(i)) return i;
//       }
//       return starterOrders.length + 1;
//     };

//     const FIELD_ORDER = ["1B", "2B", "3B", "C", "P", "LF", "CF", "RF", "SS"];
//     const getRemainingPosition = () => {
//       const taken = lineup.map(p => p.position);
//       return FIELD_ORDER.find(pos => !taken.includes(pos)) ?? null;
//     };

//     let playerToAdd: Player;

//     if (newPlayer?.position === "FLEX") {
//       const remainingPos = getRemainingPosition();
//       if (!remainingPos) {
//         console.warn("No remaining fielding position available for FLEX");
//         return;
//       }
//       playerToAdd = {
//         ...newPlayer,
//         id: generateUUID(),
//         starter: true,
//         isBenched: false,
//         batting: true,
//         fielding: true,
//         battingOrder: getNextBattingOrder(),
//         position: remainingPos,
//         originalPosition: remainingPos,
//         type: "FLEX",
//         originalType: "FLEX",
//         reentriesUsed: 0,
//       };
//     } else if (newPlayer?.position === "DP") {
//       playerToAdd = {
//         ...newPlayer,
//         id: generateUUID(),
//         starter: true,
//         isBenched: false,
//         batting: true,
//         fielding: false,
//         battingOrder: getNextBattingOrder(),
//         position: "DP",
//         originalPosition: "DP",
//         type: "DP",
//         originalType: "DP",
//         reentriesUsed: 0,
//       };
//     } else {
//       playerToAdd = {
//         ...newPlayer,
//         id: generateUUID(),
//         starter: newPlayer.position !== "BENCH",
//         isBenched: newPlayer.position === "BENCH",
//         batting: true,
//         fielding: newPlayer.position !== "BENCH",
//         battingOrder: getNextBattingOrder(),
//         position: newPlayer.position,
//         originalPosition: newPlayer.position,
//         type: newPlayer.position === "BENCH" ? "BENCH" : "regular",
//         originalType: "regular",
//         reentriesUsed: 0,
//       };
//     }

//     const updatedLineup = [...lineup, playerToAdd];
//     let updatedFieldPositions = { ...gameState.fieldPositions };

//     if (playerToAdd.fielding && playerToAdd.position) {
//       updatedFieldPositions[playerToAdd.position as keyof FieldPositions] = playerToAdd.player;
//     }

//     saveGame({
//       ...gameState,
//       lineup: updatedLineup,
//       fieldPositions: updatedFieldPositions,
//       name: lineupname,
//       status: {
//         ...gameState.status,
//         activePlayerCount: updatedLineup.filter(p => p.type !== "BENCH").length,
//       }
//     });

//     showToast({ type: "success", title: "Player added", message: `${playerToAdd.player} has been added.` })
//   }, [gameState, saveGame, toastError]);

//   const updatePlayer = useCallback((
//     playerId: string,
//     updates: { name?: string; position?: string }
//   ) => {
//     const playerIndex = gameState.lineup.findIndex(p => p.id === playerId);
//     if (playerIndex === -1) return showToast({ type: "warning", title: "Player not found", message: "Player not found" })

//     const updatedLineup = [...gameState.lineup];
//     updatedLineup[playerIndex] = {
//       ...updatedLineup[playerIndex],
//       ...(updates.name && { player: updates.name }),
//       ...(updates.position && { position: updates.position }),
//     };

//     saveGame({ ...gameState, lineup: updatedLineup });

//     showToast({ type: "success", title: "Player updated", message: `${updates.name} has been updated.` })
//   }, [gameState, saveGame, toastError]);

//   const deletePlayer = useCallback((playerId: string) => {
//     const playerToDelete = gameState.lineup.find(p => p.id === playerId);
//     if (!playerToDelete) {
//       showToast({ type: "warning", title: "Player not found", message: "Player not found" })
//       return;
//     }

//     let updatedFieldPositions = { ...gameState.fieldPositions };
//     if (playerToDelete.position) {
//       const posKey = playerToDelete.position as keyof FieldPositions;
//       if (updatedFieldPositions[posKey] === playerToDelete.player) {
//         delete updatedFieldPositions[posKey];
//       }
//     }

//     const updatedLineup = gameState.lineup.filter(p => p.id !== playerId);

//     saveGame({
//       ...gameState,
//       lineup: updatedLineup,
//       fieldPositions: updatedFieldPositions,
//       status: {
//         ...gameState.status,
//         activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
//       }
//     });

//     showToast({ type: "success", title: "Player removed", message: `${playerToDelete.player} has been removed.` })
//   }, [gameState, saveGame, toastError]);

//   const validateFullLineup = useCallback((): { error: boolean; message?: string } => {
//     const activePlayers = gameState.lineup;
//     const corePositions = ["P", "C", "1B", "2B", "3B", "SS", "LF", "CF", "RF"];
//     const positions = activePlayers.map(p => p.position);
//     const types = activePlayers.map(p => p.type);

//     const hasDP = positions.includes("DP") || types.includes("DP_FIELD") || types.includes("FLEX_BAT");
//     const hasFlex = types.includes("FLEX") || types.includes("FLEX_BAT");


//     const coreFilledPositions = positions.filter(pos => corePositions.includes(pos));
//     const starterCount = activePlayers.filter(p => p.position !== "BENCH").length;

//     const requiredCount = hasFlex || hasDP ? 10 : 9;

//     console.table({
//       hasDP,
//       hasFlex,
//       positions,
//       types,
//       corePositions,
//       coreFilledPositions,
//       starterCount,
//       requiredCount,
//     })

//     if (starterCount < requiredCount) {
//       const missing = requiredCount - starterCount;
//       const missingCorePositions = corePositions.filter(pos => !coreFilledPositions.includes(pos));

//       if(missing === 1 && missingCorePositions.length === 1 && hasDP){
//         return { error: true, message: `You need a Flex player to continue.` };
//       }

//       if(!hasDP && hasFlex){
//         return { error: true, message: `You need a DP player to continue.` };
//       }

//       if (missing === 1 && missingCorePositions.length === 1) {
//         return { error: true, message: `You need 1 more player: ${missingCorePositions[0]}` };
//       }
//       if (missing === 2 && missingCorePositions.length === 2) {
//         return { error: true, message: `You need 2 more players: ${missingCorePositions.join(", ")}` };
//       }
//       return { error: true, message: `You need ${missing} more player${missing > 1 ? "s" : ""} to continue.` };
//     }

//     const missingCore = corePositions.filter(pos => !coreFilledPositions.includes(pos));
//     if (missingCore.length > 0) {
//       return { error: true, message: `Missing required positions: ${missingCore.join(", ")}` };
//     }

//     const duplicateCore = coreFilledPositions.filter(
//       (pos, idx) => coreFilledPositions.indexOf(pos) !== idx
//     );
//     if (duplicateCore.length > 0) {
//       return { error: true, message: `Multiple players assigned to: ${[...new Set(duplicateCore)].join(", ")}` };
//     }

//     if (hasFlex && !hasDP) {
//       return { error: true, message: `FLEX can be selected only when DP is selected.` };
//     }

//     saveGameLog({
//       id: generateUUID(),
//       log: "Line Up has been validated successfully.",
//       type: 'target',
//       timestamp: new Date().toISOString()
//     })
//     return { error: false };
//   }, [gameState]);

//   const getPlayer = (id: string, list: Player[]) => list.find(p => p.id === id);

//   const swapPlayersProperties = useCallback((idA: string, idB: string) => {
//     const playerA = getPlayer(idA, gameState.lineup);
//     const playerB = getPlayer(idB, gameState.lineup);

//     if (!playerA || !playerB) {
//       showToast({ type: "warning", title: "Player not found", message: "One or both players not found." })
//       return;
//     }

//     const updatedLineup = gameState.lineup.map(p => {
//       if (p.id === idA) {
//         const { id, ...propsB } = playerB;
//         return { ...propsB, id: idA };
//       }
//       if (p.id === idB) {
//         const { id, ...propsA } = playerA;
//         return { ...propsA, id: idB };
//       }
//       return p;
//     });

//     const newState = {
//       ...gameState,
//       lineup: updatedLineup,
//       status: {
//         ...gameState.status,
//         activePlayerCount: updatedLineup.filter(p => !p.isBenched).length
//       }
//     };

//     saveGame(newState);
//     saveGameLog({
//       id: generateUUID(),
//       log: `${playerA?.player} and ${playerB?.player} swapped properties.`,
//       type: 'info',
//       timestamp: new Date().toISOString()
//     });

//     showToast({ type: "success", title: "Position Swap", message: `${playerA?.player} and ${playerB?.player} swapped positions.` })

//   }, [gameState, saveGame, saveGameLog, toastError]);

//   const substitute = useCallback((incomingId: string, outgoingId: string) => {
//     const incoming = getPlayer(incomingId, gameState.lineup);
//     const outgoing = getPlayer(outgoingId, gameState.lineup);

//     if (!incoming || !outgoing) return;

//     if (!incoming.isBenched) {
//       showToast({ type: "warning", title: "Player Not on Bench", message: `${incoming.player} is not on the bench.` })
//       return;
//     }

//     if (!incoming.starter && incoming.reentriesUsed >= 1) {
//       showToast({
//         type: "warning",
//         title: "Re-Entry Not Allowed",
//         message: `${incoming.player} is a substitute who has already played. They cannot re-enter.`
//       });
//       return;
//     }

//     if (incoming.starter && incoming.reentriesUsed >= 2) {
//       showToast({
//         type: "warning",
//         title: "Re-Entry Not Allowed",
//         message: `${incoming.player} has already used their re-entry allowance.`
//       });
//       return;
//     }

//     const updatedLineup = gameState.lineup.map(p => {
//       if (p.id === incomingId) {
//         return {
//           ...p,
//           isBenched: false,
//           batting: outgoing.batting,
//           fielding: outgoing.fielding,
//           battingOrder: outgoing.battingOrder,
//           position: outgoing.position,
//           type: outgoing.type === 'FLEX' ? 'FLEX' : (outgoing.type === 'DP' ? 'DP' : 'regular')
//         };
//       }
//       if (p.id === outgoingId) {
//         return {
//           ...p,
//           isBenched: true,
//           batting: false,
//           fielding: false,
//           position: 'Bench',
//           reentriesUsed: p.reentriesUsed + 1
//         };
//       }
//       return p;
//     });

//     saveGame({
//       ...gameState,
//       lineup: updatedLineup,
//       status: {
//         ...gameState.status,
//         activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
//       }
//     });

//     showToast({ type: "success", title: "Player Substituted", message: `${incoming?.player} substituted in for ${outgoing?.player}.` })

//     saveGameLog({
//       id: generateUUID(),
//       log: `${incoming?.player} substituted in for ${outgoing?.player}.`,
//       type: 'swap',
//       timestamp: new Date().toISOString()
//     });
//   }, [gameState, saveGame, saveGameLog, toastError]);

//   const swapPositions = useCallback((idA: string, idB: string) => {
//     const pA = getPlayer(idA, gameState.lineup);
//     const pB = getPlayer(idB, gameState.lineup);

//     if (!pA || !pB) {
//       showToast({ type: "warning", title: "Swap Not Allowed", message: "Both players must be currently fielding to swap positions." })
//       return;
//     }

//     // NORMAL SUBSTITUTION: Both players fielding
//     if (pA.fielding && pB.fielding) {
//       const posA = pA.position;
//       const posB = pB.position;

//       const updatedLineup = gameState.lineup.map(p => {
//         if (p.id === idA) return { ...p, position: posB };
//         if (p.id === idB) return { ...p, position: posA };
//         return p;
//       });

//       const actionDescription = `${pA.player} and ${pB.player} swapped positions: ${posA} ↔ ${posB}.`;

//       saveGame({
//         ...gameState,
//         lineup: updatedLineup,
//         status: {
//           ...gameState.status,
//           activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
//         }
//       });

//       showToast({
//         type: "success",
//         title: "Positions Swapped",
//         message: actionDescription
//       });

//       saveGameLog({
//         id: generateUUID(),
//         log: actionDescription,
//         type: 'swap',
//         timestamp: new Date().toISOString()
//       });
//       return;
//     }

//     // OP SUBSTITUTION: One player is fielding, other is OP
//     if ((pA.fielding && pB.position === 'OP') || (pB.fielding && pA.position === 'OP')) {
//       const fieldPlayer = pA.fielding ? pA : pB;
//       const opPlayer = pB.position === 'OP' ? pB : pA;
//       const fieldPosition = fieldPlayer.position;

//       const updatedLineup = gameState.lineup.map(p => {
//         if (p.id === fieldPlayer.id) {
//           // Field player becomes OP
//           return { ...p, position: 'OP', fielding: false, type: 'OP' as PlayerType };
//         }
//         if (p.id === opPlayer.id) {
//           // OP player becomes fielder
//           return { ...p, position: fieldPosition, fielding: true };
//         }
//         return p;
//       });

//       const actionDescription = `${fieldPlayer.player} sent to OP, ${opPlayer.player} now fields at ${fieldPosition}.`;

//       saveGame({
//         ...gameState,
//         lineup: updatedLineup,
//         status: {
//           ...gameState.status,
//           activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
//         }
//       });

//       showToast({
//         type: "success",
//         title: "OP Swap",
//         message: actionDescription
//       });

//       saveGameLog({
//         id: generateUUID(),
//         log: actionDescription,
//         type: 'swap',
//         timestamp: new Date().toISOString()
//       });
//       return;
//     }

//     // Invalid case: Neither player is fielding or valid OP swap
//     toastError("Valid swaps: field ↔ field or field ↔ OP only.");
//   }, [gameState, saveGame, saveGameLog, getPlayer, toastError]);

//   const flexBatsForDP = useCallback((flexId: string, dpId: string) => {
//     const dp = getPlayer(dpId, gameState.lineup);
//     if (!dp) return;

//     const updatedLineup = gameState.lineup.map(p => {
//       if (p.id === flexId) {
//         return { ...p, batting: true, battingOrder: dp.battingOrder, type: 'FLEX_BAT' as PlayerType };
//       }
//       if (p.id === dpId) {
//         return { ...p, batting: false, position: 'Bench', isBenched: true, reentriesUsed: p.reentriesUsed + 1, type: 'BENCH' as PlayerType };
//       }
//       return p;
//     });

//     saveGame({
//       ...gameState,
//       lineup: updatedLineup,
//       status: {
//         ...gameState.status,
//         activePlayerCount: updatedLineup.filter(p => !p.isBenched).length
//       }
//     });

//     showToast({ type: "success", title: "DP/FLEX Update", message: `${getPlayer(flexId, updatedLineup)?.player} now bats for ${getPlayer(dpId, updatedLineup)?.player}(DP left the field).` })
//     saveGameLog({
//       id: generateUUID(),
//       log: `${getPlayer(flexId, updatedLineup)?.player} now bats for ${getPlayer(dpId, updatedLineup)?.player}(DP left the field).`,
//       type: "info",
//       timestamp: new Date().toISOString()
//     });
//   }, [gameState, saveGame, saveGameLog]);

//   const dpPlaysDefenseForFlex = useCallback((dpId: string, flexId: string) => {
//     const flex = getPlayer(flexId, gameState.lineup);
//     const dp = getPlayer(dpId, gameState.lineup);

//     if (flex?.type !== 'FLEX' || dp?.type !== 'DP') {
//       showToast({ type: "warning", title: "DP/FLEX Update", message: "Invalid selection: Requires specific DP and FLEX players." })
//       return;
//     }

//     const updatedLineup = gameState.lineup.map(p => {
//       if (p.id === dpId) {
//         return { ...p, fielding: true, position: flex.position, type: 'DP_FIELD' as PlayerType };
//       }
//       if (p.id === flexId) {
//         return { ...p, fielding: false, position: 'Bench', isBenched: true, reentriesUsed: p.reentriesUsed + 1 };
//       }
//       return p;
//     });

//     saveGame({
//       ...gameState,
//       lineup: updatedLineup,
//       status: {
//         ...gameState.status,
//         activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
//       }
//     });

//     showToast({ type: "success", title: "DP/FLEX Update", message: `${dp.player} now fields at ${flex.position} as FLEX leaves the field.` })

//     saveGameLog({
//       id: generateUUID(),
//       log: `${dp.player} now fields at ${flex.position} as FLEX leaves the field.`,
//       type: "info",
//       timestamp: new Date().toISOString()
//     });
//   }, [gameState, saveGame, saveGameLog, toastError]);

//   const dpPlaysDefenseForRegular = useCallback((dpId: string, regularId: string) => {
//     const dp = getPlayer(dpId, gameState.lineup);
//     const reg = getPlayer(regularId, gameState.lineup);

//     if (dp?.position !== 'DP') {
//       toastError("First player must be DP.");
//       showToast({ type: "warning", title: "DP/FLEX Update", message: `First player must be DP.` })
//       return;
//     }
//     if (reg?.type === 'FLEX' || reg?.position === 'DP') {
//       showToast({ type: "warning", title: "DP/FLEX Update", message: "Second player must be a regular player." })
//       return;
//     }

//     const updatedLineup = gameState.lineup.map(p => {
//       if (p.id === dpId) {
//         return { ...p, fielding: true, position: reg!.position, type : 'DP_FIELD' as PlayerType };
//       }
//       if (p.id === regularId) {
//         return { ...p, fielding: false, position: 'OP', type: 'OP' as PlayerType };
//       }
//       return p;
//     });

//     saveGame({
//       ...gameState,
//       lineup: updatedLineup,
//       status: {
//         ...gameState.status,
//         activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
//       }
//     });

//     showToast({ type: "info", title: "DP Takes Field", message: `${dp?.player} takes defensive position of ${reg?.player}, who becomes OP.` })

//     saveGameLog({
//       id: generateUUID(),
//       log: `${dp?.player} takes defensive position of ${reg?.player}, who becomes OP.`,
//       type: 'info',
//       timestamp: new Date().toISOString()
//     });
//   }, [gameState, saveGame, saveGameLog, toastError]);

//   /**
//  * Rule: Bench Player Becomes DP (Special Substitution)
//  * - Bench player takes DP's batting position
//  * - Original DP goes to bench
//  * - FLEX stops batting (returns to fielding)
//  * - Team returns to 10 players
//  */
//   const substituteBenchForDP = useCallback((benchPlayerId: string) => {
//     // Find required players
//     const benchPlayer = getPlayer(benchPlayerId, gameState.lineup);
//     const currentDp = gameState.lineup.find(p => p.position === 'DP');
//     const currentFlex = gameState.lineup.find(p => p.type === 'FLEX_BAT');

//     // Validation
//     if (!benchPlayer) {
//       showToast({ type: "warning", title: "Player not found", message: "Bench player not found." })
//       return false;
//     }
//     if (!currentDp) {
//       showToast({
//         type: "warning", title: "DP Not Found",
//         message: "No current DP found in lineup."
//       })
//       return false;
//     }
//     if (!currentFlex) {
//       showToast({
//         type: "warning", title: "FLEX Not Batting",
//         message: "FLEX is not currently batting."
//       })
//       return false;
//     }
//     if (!benchPlayer.isBenched) {
//       showToast({
//         type: "warning", title: "Player Not on Bench",
//         message: "Selected player is not on bench."
//       })
//       return false;
//     }

//     // Check bench player eligibility
//     if (!benchPlayer.starter && benchPlayer.reentriesUsed > 0) {
//       showToast({
//         type: "warning",
//         title: "Re-Entry Not Allowed",
//         message: "This substitute cannot re-enter."
//       });
//       return false;
//     }

//     const updatedLineup = gameState.lineup.map(p => {
//       // 1. Bench player becomes new DP (takes batting spot)
//       if (p.id === benchPlayerId) {
//         return {
//           ...p,
//           isBenched: false,
//           batting: true,
//           fielding: false,
//           battingOrder: currentDp.battingOrder,
//           position: 'DP',
//           type: 'DP' as PlayerType
//         };
//       }

//       // 2. Original DP goes to bench
//       if (p.id === currentDp.id) {
//         return {
//           ...p,
//           isBenched: true,
//           batting: false,
//           fielding: false,
//           position: 'Bench',
//           type: 'BENCH' as PlayerType,
//           // reentriesUsed: p.reentriesUsed + 1
//         };
//       }

//       // 3. FLEX returns to fielding (stops batting)
//       if (p.id === currentFlex.id) {
//         return {
//           ...p,
//           batting: false,
//           type: 'FLEX' as PlayerType
//         };
//       }

//       return p;
//     });

//     saveGame({
//       ...gameState,
//       lineup: updatedLineup,
//       status: {
//         ...gameState.status,
//         activePlayerCount: updatedLineup.filter(p => !p.isBenched).length
//       }
//     });

//     // Success feedback and logging
//     showToast({
//       type: "success",
//       title: "DP/FLEX Update",
//       message: `${benchPlayer.player} now batting as DP for ${currentDp.player}.`
//     });

//     saveGameLog({
//       id: generateUUID(),
//       log: `${benchPlayer.player} substituted as new DP for ${currentDp.player}. Team back to 10 players.`,
//       type: 'success',
//       timestamp: new Date().toISOString()
//     });

//     return true;
//   }, [gameState, getPlayer, saveGame, toastError, toastSuccess, saveGameLog, generateUUID]);


//   /**
//  * Rule: Bench Player Becomes FLEX (Special Substitution)
//  * - Bench player takes FLEX's fielding position
//  * - Original FLEX goes to bench
//  * - DP starts fielding (takes FLEX's previous position)
//  * - Team returns to 10 players
//  */
//   const substituteBenchForFlex = useCallback((benchPlayerId: string) => {
//     // Find required players
//     const benchPlayer = getPlayer(benchPlayerId, gameState.lineup);
//     const currentFlex = gameState.lineup.find(p => p.type === 'FLEX' || p.originalType === 'FLEX');
//     const currentDp = gameState.lineup.find(p => p.type === 'DP' || p.originalType === 'DP');

//     // Validation
//     if (!benchPlayer) {
//       showToast({ type: "warning", title: "Player not found", message: "Bench player not found." })
//       return false;
//     }
//     if (!currentFlex) {
//       showToast({
//         type: "warning", title: "FLEX Not Batting",
//         message: "FLEX is not currently batting."
//       })
//       return false;
//     }
//     if (!currentDp || currentDp.isBenched) {
//       showToast({
//         type: "warning", title: "DP/FLEX Update",
//         message: "DP must be active to substitute FLEX."
//       })
//       return false;
//     }
//     if (!benchPlayer.isBenched) {
//       showToast({
//         type: "warning", title: "Player Not on Bench",
//         message: "Selected player is not on bench."
//       })
//       return false;
//     }

//     // Check bench player eligibility
//     if (!benchPlayer.starter && benchPlayer.reentriesUsed > 0) {
//       showToast({
//         type: "warning",
//         title: "Re-Entry Not Allowed",
//         message: "This substitute cannot re-enter."
//       });
//       return false;
//     }

//     const updatedLineup = gameState.lineup.map(p => {
//       // 1. Bench player becomes new FLEX (takes fielding position)
//       if (p.id === benchPlayerId) {
//         return {
//           ...p,
//           isBenched: false,
//           batting: false,
//           fielding: true,
//           position: currentFlex.position,
//           type: 'FLEX' as PlayerType
//         };
//       }

//       // 2. Original FLEX goes to bench
//       if (p.id === currentFlex.id) {
//         return {
//           ...p,
//           isBenched: true,
//           batting: false,
//           fielding: false,
//           position: 'Bench',
//           type: 'BENCH' as PlayerType,
//           reentriesUsed: p.reentriesUsed + 1
//         };
//       }

//       // 3. DP takes FLEX's previous fielding position
//       if (p.id === currentDp.id) {
//         return {
//           ...p,
//           fielding: true,
//           position: currentFlex.position,
//           type: 'DP_FIELD' as PlayerType
//         };
//       }

//       return p;
//     });

//     saveGame({
//       ...gameState,
//       lineup: updatedLineup,
//       status: {
//         ...gameState.status,
//         activePlayerCount: updatedLineup.filter(p => !p.isBenched).length
//       }
//     });


//     showToast({
//       type: "success",
//       title: "DP/FLEX Update",
//       message: `${benchPlayer.player} now FLEX, ${currentFlex.player} benched.`
//     });

//     saveGameLog({
//       id: generateUUID(),
//       log: `${benchPlayer.player} substituted as new FLEX for ${currentFlex.player}. DP now fields.`,
//       type: 'success',
//       timestamp: new Date().toISOString()
//     });

//     return true;
//   }, [gameState, getPlayer, saveGame, toastError, toastSuccess, saveGameLog, generateUUID]);


//   /**
//    * Rule: Complex Substitution - OP → Original Position, Flex → Bat, Original DP → Bench
//    * - OP player returns to their original fielding position
//    * - Flex player takes DP's batting spot
//    * - Original DP player goes to bench
//    */
//   const opToFieldFlexToBatDpToBench = useCallback((opPlayerId: string, flexPlayerId: string, dpPlayerId: string) => {
//     const opPlayer = getPlayer(opPlayerId, gameState.lineup);
//     const flexPlayer = getPlayer(flexPlayerId, gameState.lineup);
//     const dpPlayer = getPlayer(dpPlayerId, gameState.lineup);

//     // Validation
//     if (!opPlayer || !flexPlayer || !dpPlayer) {
//       showToast({ type: "warning", title: "Invalid Players", message: "One or more players not found." });
//       return false;
//     }

//     if (opPlayer.position !== 'OP') {
//       showToast({ type: "warning", title: "Invalid OP", message: "First player must be OP." });
//       return false;
//     }

//     if (flexPlayer.type !== 'FLEX') {
//       showToast({ type: "warning", title: "Invalid Flex", message: "Second player must be Flex." });
//       return false;
//     }

//     if (dpPlayer.position !== 'DP') {
//       showToast({ type: "warning", title: "Invalid DP", message: "Third player must be DP." });
//       return false;
//     }

//     const updatedLineup = gameState.lineup.map(p => {
//       // 1. OP player returns to original position (starts fielding)
//       if (p.id === opPlayerId) {
//         return {
//           ...p,
//           position: opPlayer.originalPosition,
//           fielding: true,
//           batting: false
//         };
//       }

//       // 2. Flex player takes DP's batting spot
//       if (p.id === flexPlayerId) {
//         return {
//           ...p,
//           batting: true,
//           battingOrder: dpPlayer.battingOrder,
//           type: 'FLEX_BAT',
//           fielding: false
//         };
//       }

//       // 3. Original DP goes to bench
//       if (p.id === dpPlayerId) {
//         return {
//           ...p,
//           isBenched: true,
//           batting: false,
//           fielding: false,
//           position: 'Bench',
//           type: 'BENCH',
//           reentriesUsed: p.reentriesUsed + 1
//         };
//       }

//       return p;
//     });

//     saveGame({
//       ...gameState,
//       lineup: updatedLineup,
//       status: {
//         ...gameState.status,
//         activePlayerCount: updatedLineup.filter(p => !p.isBenched).length
//       }
//     });

//     const actionDescription = `${opPlayer.player} returns to ${opPlayer.originalPosition}, ${flexPlayer.player} now bats #${dpPlayer.battingOrder}, ${dpPlayer.player} benched.`;

//     showToast({
//       type: "success",
//       title: "Substitution Complete",
//       message: actionDescription
//     });

//     saveGameLog({
//       id: generateUUID(),
//       log: actionDescription,
//       type: 'success',
//       timestamp: new Date().toISOString()
//     });

//     return true;
//   }, [gameState, getPlayer, saveGame, saveGameLog, generateUUID]);

//   const reinstateDp = useCallback((incomingDpId: string) => {
//     const currentFlex = gameState.lineup.find(p => p.type === 'FLEX_BAT');
//     const incoming = getPlayer(incomingDpId, gameState.lineup);

//     if (!currentFlex) {
//       showToast({
//         type: "warning",
//         title: "No DP Available",
//         message: "The FLEX is not currently batting, so there is no DP to re-instate."
//       });
//       return;
//     }
//     if (!incoming) return;

//     if (!incoming.isBenched) {
//       showToast({
//         type: "warning",
//         title: "Invalid DP Selection",
//         message: "The returning/new DP must be selected from the bench."
//       });
//       return;
//     }

//     if (!incoming.starter && incoming.reentriesUsed > 0) {
//       showToast({
//         type: "warning",
//         title: "Player Ineligible",
//         message: "This substitute is ineligible to enter the game."
//       });
//       return;
//     }

//     const updatedLineup = gameState.lineup.map(p => {
//       if (p.id === currentFlex.id) {
//         return { ...p, batting: false, battingOrder: 10, type: 'FLEX' as PlayerType };
//       }
//       if (p.id === incomingDpId) {
//         return {
//           ...p,
//           isBenched: false,
//           batting: true,
//           fielding: false,
//           type: 'DP' as PlayerType,
//           battingOrder: currentFlex.battingOrder,
//           position: 'DP',
//         };
//       }
//       return p;
//     });

//     saveGame({
//       ...gameState,
//       lineup: updatedLineup,
//       status: {
//         ...gameState.status,
//         activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
//       }
//     });

//     showToast({ type: "success", title: "DP/FLEX Update", message: `${incoming?.player} reinstated as DP, FLEX stopped batting.` })

//     saveGameLog({
//       id: generateUUID(),
//       log: `${incoming?.player} reinstated as DP, FLEX stopped batting.`,
//       type: 'success',
//       timestamp: new Date().toISOString()
//     });
//   }, [gameState, saveGame, saveGameLog, toastError]);

//   const resetGame = useCallback(() => {
//     StorageController.REMOVE_DATA(PersistanceStorageKey.CURRENT_LINEUP_STATE);
//     setGameState(INITIAL_STATE);
//   }, []);

//   // --- EXPOSE VALUE ---
//   const value = {
//     gameState,
//     saveGame,
//     getAvailablePositions,
//     addPlayer,
//     updatePlayer,
//     deletePlayer,
//     resetGame,
//     validateFullLineup,
//     swapPlayersProperties,
//     substitute,
//     swapPositions,
//     flexBatsForDP,
//     dpPlaysDefenseForFlex,
//     dpPlaysDefenseForRegular,
//     substituteBenchForDP,
//     substituteBenchForFlex,
//     opToFieldFlexToBatDpToBench,
//     reinstateDp
//   };

//   return (
//     <SoftballContext.Provider value={value}>
//       {children}
//     </SoftballContext.Provider>
//   );
// };

// // ==========================================
// // 4. CUSTOM HOOK
// // ==========================================
// export const useSoftballRulesEngine = () => {
//   const context = useContext(SoftballContext);
//   if (!context) {
//     throw new Error("useSoftballRulesEngine must be used within a SoftballProvider");
//   }
//   return context;
// };
