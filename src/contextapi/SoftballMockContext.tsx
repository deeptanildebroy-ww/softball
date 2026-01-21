import React, { createContext, useContext, useState, useCallback, ReactNode, useRef, useEffect } from 'react';
import { StorageController } from '../store/mmkv/StorageController';
import { PersistanceStorageKey } from '../store/mmkv/PersistanceStorageKey';
import { generateUUID } from '../utils/uuid';
import { ToastMessage } from '../adapter/alert/ToastMessage';
import { MOCK_INITIAL_STATE } from '../model/data/constants'; // Ensure this path is correct
import { PlayerType, useSoftballRulesEngine } from './SoftballContext'; // The context we created in Step 1


// ==========================================
// 1. TYPE DEFINITIONS
// ==========================================

export interface FieldPositions {
  P: string; C: string; '1B': string; '2B': string;
  '3B': string; SS: string; LF: string; CF: string; RF: string;
}

// Re-exporting types if needed, or import them from SoftballContext
import { Player, SoftballLineup } from './SoftballContext';
import { useGameLogEngine } from './GameLogContext';
import Toast from 'react-native-toast-message';
import { showToast } from '../utils/showToast';

interface SoftballMockContextType {
  players: any[]; // Or Player[] if the mock data matches exactly
  setPlayers: (players: any[]) => void;
  saveMockGame: (newPlayers: any[]) => void;
  updatePlayerName: (playerId: string, newName: string) => void;
  checkLineupStatus: () => { error: boolean; message: string; type?: boolean };
  addingMockDataToOriginalLinesup: () => void;
  resetMockGame: () => void;
  swapPlayersPropertiesMock: (idA: string, idB: string) => void;
  swapFieldingPositionsMock: (idA: string, idB: string) => void;

  // Game Actions (Wrapped with Toasts/Logging)
  substitute: (incomingId: string, outgoingId: string) => void;
  swapPositions: (idA: string, idB: string) => void;
  flexBatsForDP: (flexId: string, dpId: string) => void;
  dpPlaysDefenseForFlex: (dpId: string, flexId: string) => void;
  dpPlaysDefenseForRegular: (dpId: string, regularId: string) => void;
  substituteBenchForDP: (benchPlayerId: string) => void;
  substituteBenchForFlex: (benchPlayerId: string) => void;
  opToFieldFlexToBatDpToBench: (opPlayerId: string, flexPlayerId: string, dpPlayerId: string) => void;
  opToFieldFlexToBenchDpFieldToDp: (opPlayerId: string, flexPlayerId: string, dpPlayerId: string) => void;
  reEnterFlexPlayer: (incomingFlexId: string) => void;
  convertDpFieldToRegularDp : (dpFieldId: string, flexId: string) => void;
  flexBatwithOriginalDP : (outgoingFlexbatId: string, incomingDPId: string) => void;
  reinstateDp: (incomingDpId: string) => void;
  reinstateFlex: (benchFlexId: string, selectedPlayerId: string) => void;
  reinstateOriginalFlex: (incomingFlexId: string) => void;
  getPlayer: (id: string, list: Player[]) => Player | undefined;
}

const SoftballMockContext = createContext<SoftballMockContextType | undefined>(undefined);

// ==========================================
// 2. PROVIDER COMPONENT
// ==========================================

export const SoftballMockProvider = ({ children }: { children: ReactNode }) => {
  const { gameState, saveGame , setActiveId , lineupList ,saveLineup} = useSoftballRulesEngine();
  const { saveGameLog , setActiveLogId , resetGameLog} = useGameLogEngine();
  const sheetRef = useRef<any>(null);

  // --- LOCAL MOCK STATE --- 
  const [players, setPlayers] = useState<Player[]>(() => {
    const savedData = StorageController.GET_STRING(PersistanceStorageKey.MOCKUP_LINEUP_STATE);
    if (savedData) {
      try {
        console.log('=== LOADED MOCK FROM MMKV ===');
        return JSON.parse(savedData);
      } catch (e) {
        console.error("Failed to parse saved mock game", e);
        return MOCK_INITIAL_STATE;
      }
    }
    return MOCK_INITIAL_STATE;
  });



  // --- HELPERS ---
  const toastError = useCallback((message: string) => {
    ToastMessage.TOAST_LONG_BOTTOM(message);
  }, []);

  const toastSuccess = useCallback((message: string) => {
    ToastMessage.TOAST_LONG_BOTTOM(message);
  }, []);

  const getPlayer = useCallback((id: string, list: Player[]) => {
    return list.find(p => p.id === id);
  }, []);

  // --- FIXED saveMockGame with proper MMKV sync ---
  const saveMockGame = useCallback((newPlayers: any) => {
    setPlayers(newPlayers);
    StorageController.SET_DATA(
      PersistanceStorageKey.MOCKUP_LINEUP_STATE,
      JSON.stringify(newPlayers)
    );
  }, []);

  const addingConstantData = useCallback(() => {
    const savedData = StorageController.GET_STRING(PersistanceStorageKey.MOCKUP_LINEUP_STATE);
    if (savedData) {
      try {
        saveMockGame(JSON.parse(savedData));
      } catch (e) {
         saveMockGame(MOCK_INITIAL_STATE);
      }
    }
  }, [players])

  const resetMockGame = useCallback(() => {
    setPlayers(MOCK_INITIAL_STATE);
    StorageController.SET_DATA(
      PersistanceStorageKey.MOCKUP_LINEUP_STATE,
      JSON.stringify(MOCK_INITIAL_STATE)
    );
  }, []);

  // --- FIXED deletePlayer function ---
  const deletePlayer = useCallback((playerId: string) => {
    setPlayers(currentPlayers => {
      const playerToDelete = currentPlayers.find(p => p.id === playerId);

      if (!playerToDelete) {
        showToast({
          type: "warning",
          title: "Player not found",
          message: "Player not found"
        });
        return currentPlayers; // Return unchanged state
      }

      const updatedLineup = currentPlayers.filter(p => p.id !== playerId);

      // Sync with MMKV storage
      StorageController.SET_DATA(
        PersistanceStorageKey.MOCKUP_LINEUP_STATE,
        JSON.stringify(updatedLineup)
      );

      showToast({
        type: "success",
        title: "Player removed",
        message: `${playerToDelete.player} has been removed.`
      });

      return updatedLineup; // Return new filtered state
    });
  }, []); // Empty dependencies - using functional update

  // --- FIXED updatePlayerName ---
  const updatePlayerName = useCallback((playerId: string, newName: string) => {
    setPlayers(currentPlayers => {
      const updatedPlayers = currentPlayers.map((p: any) => {
        if (p.id === playerId) {
          return { ...p, player: newName };
        }
        return p;
      });

      // Sync with MMKV storage
      StorageController.SET_DATA(
        PersistanceStorageKey.MOCKUP_LINEUP_STATE,
        JSON.stringify(updatedPlayers)
      );

      return updatedPlayers;
    });
  }, []);

  // --- FIXED addPlayer ---
  const addPlayer = useCallback((newPlayer: Player, lineupname: string) => {
    setPlayers(currentPlayers => {
      if (newPlayer.position !== "BENCH") {
        const exists = currentPlayers.some(ele =>
          ele.position === newPlayer.position || ele.type === newPlayer.position
        );
        if (exists) {
          showToast({ type: "warning", title: "Already exists", message: "Player already exists" });
          return currentPlayers; // Return unchanged
        }
      }

      const getNextBattingOrder = () => {
        const starterOrders = currentPlayers
          .filter(p => p.type !== "BENCH")
          .map(p => p.battingOrder)
          .sort((a, b) => a - b);

        for (let i = 1; i <= starterOrders.length; i++) {
          if (!starterOrders.includes(i)) return i;
        }
        return starterOrders.length + 1;
      };

      const FIELD_ORDER = ["1B", "2B", "3B", "C", "P", "LF", "CF", "RF", "SS"];
      const getRemainingPosition = () => {
        const taken = currentPlayers.map(p => p.position);
        return FIELD_ORDER.find(pos => !taken.includes(pos)) ?? null;
      };

      let playerToAdd: Player;

      if (newPlayer?.position === "FLEX") {
        const remainingPos = getRemainingPosition();
        if (!remainingPos) {
          console.warn("No remaining fielding position available for FLEX");
          return currentPlayers; // Return unchanged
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
        playerToAdd = {
          ...newPlayer,
          id: generateUUID(),
          starter: true,
          isBenched: false,
          batting: true,
          fielding: false,
          battingOrder: getNextBattingOrder(),
          position: "DP",
          originalPosition: "DP",
          type: "DP",
          originalType: "DP",
          reentriesUsed: 0,
        };
      } else {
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

      const updatedLineup = [...currentPlayers, playerToAdd];

      // Sync with MMKV storage
      StorageController.SET_DATA(
        PersistanceStorageKey.MOCKUP_LINEUP_STATE,
        JSON.stringify(updatedLineup)
      );

      showToast({
        type: "success",
        title: "Player added",
        message: `${playerToAdd.player} has been added.`
      });

      return updatedLineup;
    });
  }, []);

  // --- FIXED swapPlayersPropertiesMock ---
  const swapPlayersPropertiesMock = useCallback((idA: string, idB: string) => {
    setPlayers(currentPlayers => {
      const playerA = currentPlayers.find(p => p.id === idA);
      const playerB = currentPlayers.find(p => p.id === idB);

      console.log("Swapping players:", idA, idB);
      console.log("Player A:", playerA);
      console.log("Player B:", playerB);

      if (!playerA || !playerB) {
        showToast({
          type: "warning",
          title: "Player not found",
          message: "One or both players not found."
        });
        return currentPlayers;
      }


      const updatedPlayers = currentPlayers.map(p => {
        if (p.id === idA) {
          // FLEX case: only swap names regardless of bench status
          if (playerA.type === 'FLEX' || playerB.type === 'FLEX') {
            return { ...p, player: playerB.player };
          }

          // Both active players → swap battingOrder only
          if (!playerA.isBenched && !playerB.isBenched) {
            return { ...p, battingOrder: playerB.battingOrder };
          }

          // One or both benched → swap all properties
          return {
            ...p,
            player: playerB.player,
          };
        }

        if (p.id === idB) {
          // FLEX case: only swap names regardless of bench status
          if (playerA.type === 'FLEX' || playerB.type === 'FLEX') {
            return { ...p, player: playerA.player };
          }

          // Both active players → swap battingOrder only
          if (!playerA.isBenched && !playerB.isBenched) {
            return { ...p, battingOrder: playerA.battingOrder };
          }

          // One or both benched → swap all properties
          return {
            ...p,
            player: playerA.player,
          };
        }

        return p;
      });

      console.log('updated players after single position change:', updatedPlayers);

      // Sync with MMKV storage
      StorageController.SET_DATA(
        PersistanceStorageKey.MOCKUP_LINEUP_STATE,
        JSON.stringify(updatedPlayers)
      );


      return updatedPlayers;
    });
  }, []);

const swapFieldingPositionsMock = useCallback((idA: string, idB: string) => {
    setPlayers(currentPlayers => {
      // 1. Find Players
      const playerA = currentPlayers.find(p => p.id === idA);
      const playerB = currentPlayers.find(p => p.id === idB);

      // 2. Validation
      if (!playerA || !playerB) {
        showToast({ type: "warning", title: "Error", message: "Player not found." });
        return currentPlayers;
      }

      // Capture Positions and Names
      const posA = playerA.position;
      const originalPosA = playerA.originalPosition;
      const nameA = playerA.player;
      const typeA = playerA.type;
      const originalTypeA = playerA.originalType;
      const fieldingA = playerA.fielding;

      const posB = playerB.position;
      const originalPosB = playerB.originalPosition;
      const nameB = playerB.player;
      const typeB = playerB.type;
      const originalTypeB = playerB.originalType;
      const fieldingB = playerB.fielding;

      // CASE 1: One fielding, one not fielding
      if (fieldingA !== fieldingB) {

        // SUB-CASE: DP/FLEX Swap → Name swap only
        const isDPFlexSwap = (typeA === "DP" && typeB === "FLEX") ||
          (typeA === "FLEX" && typeB === "DP");

        if (isDPFlexSwap) {
          const updatedPlayers = currentPlayers.map(p => {
            if (p.id === idA) {
              return { ...p, player: nameB };
            }
            if (p.id === idB) {
              return { ...p, player: nameA };
            }
            return p;
          });

          StorageController.SET_DATA(
            PersistanceStorageKey.MOCKUP_LINEUP_STATE,
            JSON.stringify(updatedPlayers)
          );

          showToast({
            type: "success",
            title: "DP/FLEX Swap",
            message: `${nameA} swapped with ${nameB}.`
          });

          return updatedPlayers;
        }
        
        // REGULAR CASE: Full position/type swap
        const updatedPlayers = currentPlayers.map(p => {
          if (p.id === idA) {
            return {
              ...p,
              position: posB,
              originalPosition: originalPosB,
              type: typeB,
              originalType: originalTypeB,
              fielding: fieldingB,
              batting: playerB.batting,
            };
          }
          if (p.id === idB) {
            return {
              ...p,
              position: posA,
              originalPosition: originalPosA,
              type: typeA,
              originalType: originalTypeA,
              fielding: fieldingA,
              batting: playerA.batting,
            };
          }
          return p;
        });

        StorageController.SET_DATA(
          PersistanceStorageKey.MOCKUP_LINEUP_STATE,
          JSON.stringify(updatedPlayers)
        );

        showToast({
          type: "success",
          title: "Position Swap Complete",
          message: `${nameA} swapped with ${nameB}.`
        });

        return updatedPlayers;
      }

      // CASE 2: Both not fielding → Invalid
      if (!fieldingA && !fieldingB) {
        showToast({
          type: "warning",
          title: "Invalid Swap",
          message: "Cannot swap two non-fielding players."
        });
        return currentPlayers;
      }

      // CASE 3: Both fielding → Position swap only
      const updatedPlayers = currentPlayers.map(p => {
        if (p.id === idA) {
          return {
            ...p,
            position: posB,
            originalPosition: originalPosB,
          };
        }
        if (p.id === idB) {
          return {
            ...p,
            position: posA,
            originalPosition: originalPosA,
          };
        }
        return p;
      });

      // Persistence
      StorageController.SET_DATA(
        PersistanceStorageKey.MOCKUP_LINEUP_STATE,
        JSON.stringify(updatedPlayers)
      );

      // Feedback
      showToast({
        type: "success",
        title: "Field Swap (Mock)",
        message: `${playerA.player} (${posA}) swapped with ${playerB.player} (${posB}).`
      });

      return updatedPlayers;
    });
  }, []);



  const getAvailablePositions = useCallback(() => {
    const FIELD_ORDER = ["1B", "2B", "3B", "C", "P", "LF", "CF", "RF", "SS"];
    const lineup = players ?? [];

    const takenFieldPositions = lineup
      .filter(p => p.fielding === true)
      .map(p => p.position);
    

    const defensiveCount = takenFieldPositions.length;
    const dpSelected = lineup.some(p => p.type === "DP");
    const flexSelected = lineup.some(p => p.type === "FLEX");
    const totalLineupCount = lineup.length;

    const remainingFieldPositions = FIELD_ORDER
      .filter(pos => !takenFieldPositions.includes(pos))
      .map(pos => ({ label: pos, value: pos }));

    const dropdown: { label: string; value: string }[] = [];

    // Always show remaining field positions if defensive spots < 9
    if (remainingFieldPositions.length == 1 && !flexSelected && dpSelected) {
      dropdown.push({ label: "FLEX", value: "FLEX" });
      dropdown.push({ label: "BENCH", value: "BENCH" });
      return dropdown
    }

    if (remainingFieldPositions.length == 0 && !flexSelected && !dpSelected) {
      dropdown.push({ label: "BENCH", value: "BENCH" });
      return dropdown
    }

    if (defensiveCount <= 9) {
      dropdown.push(...remainingFieldPositions);
      if (!dpSelected) {
        dropdown.push({ label: "DP", value: "DP" });
      }
      if (!flexSelected) {
        dropdown.push({ label: "FLEX", value: "FLEX" });
      }
    }

    // // Show DP if not already selected and total < 10
    // if (!dpSelected && totalLineupCount < 10) {
    //   dropdown.push({ label: "DP", value: "DP" });
    // }

    // // Show FLEX if not already selected and total < 10
    // if (!flexSelected && totalLineupCount < 10) {
    //   dropdown.push({ label: "FLEX", value: "FLEX" });
    // }

    // BENCH is always available
    dropdown.push({ label: "BENCH", value: "BENCH" });

    return dropdown;
  }, [players]);

  const validateFullLineup = useCallback((): { error: boolean; message?: string } => {
    const activePlayers = players;
    const corePositions = ["P", "C", "1B", "2B", "3B", "SS", "LF", "CF", "RF"];
    const positions = activePlayers.map(p => p.position);
    const types = activePlayers.map(p => p.type);

    const hasDP = positions.includes("DP") || types.includes("DP_FIELD") || types.includes("FLEX_BAT");
    const hasFlex = types.includes("FLEX") || types.includes("FLEX_BAT");


    const coreFilledPositions = positions.filter(pos => corePositions.includes(pos));
    const starterCount = activePlayers.filter(p => p.position !== "BENCH").length;

    const requiredCount = hasFlex || hasDP ? 10 : 9;

    if (starterCount < requiredCount) {
      const missing = requiredCount - starterCount;
      const missingCorePositions = corePositions.filter(pos => !coreFilledPositions.includes(pos));
      if (missing === 1 && missingCorePositions.length === 1 && hasDP && hasFlex) {
        return { error: true, message: `You need a ${missingCorePositions[0]} player to continue.` };
      }
      if (missing === 1 && missingCorePositions.length === 1 && hasDP) {
        return { error: true, message: `You need a Flex player to continue.` };
      }

      if (!hasDP && hasFlex) {
        return { error: true, message: `You need a DP player to continue.` };
      }

      if (missing === 1 && missingCorePositions.length === 1) {
        return { error: true, message: `You need 1 more player: ${missingCorePositions[0]}` };
      }
      if (missing === 2 && missingCorePositions.length === 2) {
        return { error: true, message: `You need 2 more players: ${missingCorePositions.join(", ")}` };
      }
      return { error: true, message: `You need ${missing} more player${missing > 1 ? "s" : ""} to continue.` };
    }

    const missingCore = corePositions.filter(pos => !coreFilledPositions.includes(pos));
    if (missingCore.length > 0) {
      return { error: true, message: `Missing required positions: ${missingCore.join(", ")}` };
    }

    const duplicateCore = coreFilledPositions.filter(
      (pos, idx) => coreFilledPositions.indexOf(pos) !== idx
    );
    if (duplicateCore.length > 0) {
      return { error: true, message: `Multiple players assigned to: ${[...new Set(duplicateCore)].join(", ")}` };
    }

    if (hasFlex && !hasDP) {
      return { error: true, message: `FLEX can be selected only when DP is selected.` };
    }

    // saveGameLog({
    //   id: generateUUID(),
    //   log: "Line Up has been validated successfully.",
    //   type: 'target',
    //   timestamp: new Date().toISOString()
    // });

    return { error: false };
  }, [players, saveGameLog]);

  const checkLineupStatus = useCallback(() => {
    if (gameState.lineup?.length !== 0) {
      return {
        error: true,
        message: "Lineup already exists — adding mock data will overwrite your current lineup.",
        type: true
      };
    } else {
      return {
        error: true,
        message: "No lineup detected. Mock lineup has been applied."
      };
    }
  }, [gameState]);

  const addingMockDataToOriginalLinesup = useCallback(() => {
    const mockPlayers = players;

    // Map mock players to lineup format
    const formattedPlayers = mockPlayers.map((pl: any, index: number) => ({
      ...pl,
    }));

    const updatedFieldPositions: any = { ...gameState.fieldPositions };
    formattedPlayers.forEach((p: any) => {
      if (p.starter && p.fielding && p.position) {
        updatedFieldPositions[p.position] = p.player;
      }
    });

    const getRandomIndex = Math.floor(Math.random() * 1000);

    console.log(`getRandomIndex`, getRandomIndex);

    // Common save object logic
    const newGameState = {
      id: generateUUID(),             // New Game ID
      name: `Mock LineUp ${getRandomIndex}`,// Default Name
      lineup: formattedPlayers,
      fieldPositions: updatedFieldPositions,
      isMock: true,
      isSubmitted: true,
      status: {                       // Reset Game Status
        activePlayerCount: formattedPlayers.filter((p: any) => p.starter && !p.isBenched).length,
        reentries: {},
        subsUsed: {},
        ops: []
      },
      createdAt: new Date().toISOString()
    };

    console.log(`newGameState`,newGameState);

    setActiveId(newGameState.id);
    setActiveLogId(newGameState.id);
    saveLineup(newGameState);
    saveGame(newGameState);
    resetGameLog();
    saveGameLog({
      id: generateUUID(),
      log: "Mock Line Up created.",
      type: 'target',
      timestamp: new Date().toISOString()
    }, newGameState.id);

  }, [gameState, players, saveGame, saveGameLog]);



  // --- WRAPPED GAME ACTIONS (With Toast/Logs) ---

  const substitute = useCallback((incomingId: string, outgoingId: string) => {
    const incoming = getPlayer(incomingId, gameState.lineup);
    console.log('incoming:', incoming);
    const outgoing = getPlayer(outgoingId, gameState.lineup);
    console.log('outgoing:', outgoing);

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

        console.log('Setting incoming player to active:', {
          ...p,
          isBenched: false,
          batting: outgoing.batting,
          fielding: outgoing.fielding,
          battingOrder: outgoing.battingOrder,
          position: outgoing.position,
          type: outgoing.type
        });

        return {
          ...p,
          isBenched: false,
          batting: outgoing.batting,
          fielding: outgoing.fielding,
          battingOrder: outgoing.battingOrder,
          position: outgoing.position,
          type: outgoing.type
        };
      }
      if (p.id === outgoingId) {
        console.log('Setting outgoing player to benched:', {
          ...p,
          isBenched: true,
          batting: false,
          fielding: false,
          position: 'BENCH',
          type: 'BENCH',
          reentriesUsed: p.reentriesUsed + 1
        });

        return {
          ...p,
          isBenched: true,
          batting: false,
          fielding: false,
          position: 'BENCH',
          type: 'BENCH',
          reentriesUsed: p.reentriesUsed + 1
        };
      }
      return p;
    });

    saveGame({
      ...gameState,
      lineup: updatedLineup as Player[],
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
  }, [gameState, saveGame, saveGameLog, toastError, toastSuccess, getPlayer]);

  const swapPositions = useCallback((idA: string, idB: string) => {
    const pA = getPlayer(idA, gameState.lineup);
    const pB = getPlayer(idB, gameState.lineup);

    if (!pA || !pB) {
      showToast({ type: "warning", title: "Swap Not Allowed", message: "Both players must be currently fielding to swap positions." })
      return;
    }

    // NORMAL SUBSTITUTION: Both players fielding
    if (pA.fielding && pB.fielding && (pA.type !== "DP_FIELD" && pB.type !== "DP_FIELD")) {
      const posA = pA.position;
      const posB = pB.position;

      const updatedLineup = gameState.lineup.map(p => {
        if (p.id === idA) return { 
          ...p, 
          position: posB,
          // type: pB.type
        };
        if (p.id === idB) return { 
          ...p, 
          position: posA,
          // type: pA.type
        };
        return p;
      });

      const actionDescription = `${pA.player} and ${pB.player} swapped positions: ${posA} ↔ ${posB}.`;

      saveGame({
        ...gameState,
        lineup: updatedLineup as Player[],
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

    // DP FIELD SUBSTITUTION: One Player is DP_Field, other is regular
    else if ((pA.type === "DP_FIELD" && pB.type === "regular") || (pB.type === "DP_FIELD" && pA.type === "regular")) {
      const posA = pA.position;
      const posB = pB.position;

      const updatedLineup = gameState.lineup.map(p => {
        if (p.id === idA) return { 
          ...p, 
          position: posB,
          // type: pB.type 
        };
        if (p.id === idB) return { 
          ...p, 
          position: posA,
          // type: pA.type
        };
        return p;
      });

      console.log('updated lineup:', updatedLineup);
      

      const actionDescription = `${pA.player} and ${pB.player} swapped positions: ${posA} ↔ ${posB}.`;

      saveGame({
        ...gameState,
        lineup: updatedLineup as Player[],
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
    
    //  DP FIELD SUBSTITUTION: One Player is DP_Field, other is OP
    else if ((pA.type === 'DP_FIELD' && pB.type === 'OP') || (pB.type === "DP_FIELD" && pA.type === "OP")) {
      const dpFieldPlayer = pA.type === "DP_FIELD" ? pA : pB;  
      const opPlayer = pA.type === "OP" ? pA : pB;           

      if (!dpFieldPlayer || !opPlayer) return;

      const updatedLineup = gameState.lineup.map(p => {
        // 1. DP Field Player updates:
        // Becomes DP (batting only), loses fielding position
        if (p.id === dpFieldPlayer.id) {
          return {
            ...p,
            fielding: false,
            position: "DP",
            type: "DP",
          };
        }

        // 2. OP Player updates:
        // Becomes regular (batting + fielding), takes DP Field's position
        if (p.id === opPlayer.id) {
          return {
            ...p,
            fielding: true,
            position: dpFieldPlayer.position,
            type: "regular"
          };
        }

        return p;
      });

      console.log('updated lineup:', updatedLineup);

      const actionDescription = `${dpFieldPlayer.player} (DP Field → DP) swapped with ${opPlayer.player} (OP → ${dpFieldPlayer.position}).`;

      saveGame({
        ...gameState,
        lineup: updatedLineup as Player[],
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

    // OP-FLEX SUBSTITUTION: One Player is OP and another is FLEX
    else if ((pA.type === "OP" && pB.type === "FLEX") || (pB.type === "OP" && pA.type === "FLEX")) {

      const opPlayer = pA.type === "OP" ? pA : pB;
      const flexPlayer = pA.type === "FLEX" ? pA : pB;

      if (!flexPlayer || !opPlayer) return;

      const updatedLineup = gameState.lineup.map(p => {
        // 1. OP Player updates:
        // Becomes regular (batting + fielding), takes FLEX's position
        if (p.id === opPlayer.id) {
          return {
            ...p,
            position: flexPlayer.position, // Take FLEX's field spot
            fielding: true,                // Now fielding
            type: 'regular' as PlayerType  // No longer just OP
          };
        }

        // 2. FLEX Player updates:
        // Goes to BENCH (leaves the game)
        if (p.id === flexPlayer.id) {
          return {
            ...p,
            type: 'BENCH' as PlayerType,
            position: 'BENCH',
            fielding: false,
            isBenched: true,
          };
        }

        return p;
      });

      // Save State
      saveGame({
        ...gameState,
        lineup: updatedLineup as Player[],
        status: {
          ...gameState.status,
          activePlayerCount: updatedLineup.filter(p => !p.isBenched).length
        }
      });

      // User Feedback
      showToast({
        type: "success",
        title: "Defensive Change",
        message: `${opPlayer.player} takes the field for ${flexPlayer.player}. FLEX moves to bench.(Line-up drops to 9)`
      });

      saveGameLog({
        id: generateUUID(),
        log: `${opPlayer.player} (OP) takes the field for ${flexPlayer.player} (FLEX). FLEX moves to bench.(Line-up drops to 9)`,
        type: 'swap',
        timestamp: new Date().toISOString()
      });

      return;
    }

    // OP SUBSTITUTION: One player is fielding, other is OP
    else if ((pA.fielding && pB.position === 'OP') || (pB.fielding && pA.position === 'OP')) {
      const fieldPlayer = pA.fielding ? pA : pB;
      const opPlayer = pB.position === 'OP' ? pB : pA;
      const fieldPosition = fieldPlayer.position;

      const updatedLineup = gameState.lineup.map(p => {
        if (p.id === fieldPlayer.id) {
          // Field player becomes OP
          return {
            ...p,
            position: 'OP',
            fielding: false,
            type: 'OP' as PlayerType
          };
        }
        if (p.id === opPlayer.id) {
          // OP player becomes fielder
          return {
            ...p,
            position: fieldPosition,
            fielding: true,
            type: 'regular'
          };
        }
        return p;
      });

      const actionDescription = `${fieldPlayer.player} sent to OP, ${opPlayer.player} now fields at ${fieldPosition}.`;

      saveGame({
        ...gameState,
        lineup: updatedLineup as Player[],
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
    showToast({ type: "error", title: "Invalid Swap", message: "Valid swaps: field ↔ field or field ↔ OP only." });
  }, [gameState, saveGame, saveGameLog, getPlayer, showToast]);

  const flexBatsForDP = useCallback((flexId: string, dpId: string) => {
    const dp = getPlayer(dpId, gameState.lineup);
    if (!dp) return;

    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === flexId) {
        return {
          ...p,
          batting: true,
          battingOrder: dp.battingOrder,
          type: 'FLEX_BAT'
        };
      }
      if (p.id === dpId) {
        return { ...p, 
          batting: false, 
          position: 'BENCH', 
          isBenched: true, 
          reentriesUsed: p.reentriesUsed + 1, 
          type: 'BENCH'
        };
      }
      return p;
    });

    saveGame(JSON.parse(JSON.stringify({
      ...gameState,
      lineup: updatedLineup as Player[],
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => !p.isBenched).length
      }
    })));

    const flexName = getPlayer(flexId, updatedLineup as Player[])?.player;
    const dpName = getPlayer(dpId, updatedLineup as Player[])?.player;
    showToast({ type: "info", title: "DP/FLEX Update", message: `${flexName} now bats for ${dpName}.(Line-up drops to 9)` })
    saveGameLog({
      id: generateUUID(),
      log: `${flexName} now bats for ${dpName}.(Line-up drops to 9)`,
      type: 'info',
      timestamp: new Date().toISOString()
    });
  }, [gameState, saveGame, saveGameLog, toastSuccess, getPlayer]);

  const dpPlaysDefenseForFlex = useCallback((dpId: string, flexId: string) => {
    const flex = getPlayer(flexId, gameState.lineup);
    const dp = getPlayer(dpId, gameState.lineup);

    if (flex?.type !== 'FLEX') {
      showToast({ type: "warning", title: "DP/FLEX Update", message: "Invalid selection: Requires a FLEX player." })
      return;
    }

    if (dp?.type !== 'DP'){
      showToast({ type: "warning", title: "DP/FLEX Update", message: "Invalid selection: DP player must be in fielding or batting role." })
      return;
    }

    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === dpId) {
        return { ...p, 
          fielding: true, 
          position: flex.position, 
          type: 'DP_FIELD' 
        };
      }
      if (p.id === flexId) {
        return { ...p, 
          fielding: false, 
          position: 'BENCH', 
          type: 'BENCH',
          isBenched: true, 
          reentriesUsed: p.reentriesUsed + 1 };
      }
      return p;
    });

    saveGame({
      ...gameState,
      lineup: updatedLineup as Player[],
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
      }
    });

    showToast({ type: "info", title: "DP/FLEX Update", message: `${dp.player} now fields at ${flex.position}.(LineUp Drops to 9)` })
    saveGameLog({
      id: generateUUID(),
      log: `${dp.player} now fields at ${flex.position}.(LineUp Drops to 9)`,
      type: "info",
      timestamp: new Date().toISOString()
    });
  }, [gameState, saveGame, saveGameLog, toastError, toastSuccess, getPlayer]);

  const dpPlaysDefenseForRegular = useCallback((dpId: string, regularId: string) => {
    const dp = getPlayer(dpId, gameState.lineup);
    const reg = getPlayer(regularId, gameState.lineup);

    if (dp?.position !== 'DP') {
      showToast({ type: "warning", title: "DP/FLEX Update", message: "First player must be DP." })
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
          type: 'DP_FIELD'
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
      lineup: updatedLineup as Player[],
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
  }, [gameState, saveGame, saveGameLog, toastError, toastSuccess, getPlayer]);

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
    const originalDp = gameState.lineup.find(p => p.originalType === 'DP');
    const currentFlex = gameState.lineup.find(p => p.type === 'FLEX_BAT');

    // Validation
    if (!benchPlayer) {
      showToast({ type: "warning", title: "Player not found", message: "Bench player not found." })
      return false;
    }
    if (!originalDp) {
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
          battingOrder: originalDp.battingOrder,
          position: 'DP',
          type: 'DP' as PlayerType
        };
      }

      // 2. Original DP goes to bench
      if (p.id === originalDp.id) {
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
          battingOrder: 10,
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
      message: `${benchPlayer.player} now batting as DP for ${originalDp.player}.`
    });

    saveGameLog({
      id: generateUUID(),
      log: `${benchPlayer.player} substituted as new DP for ${originalDp.player}. Team back to 10 players.`,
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

    // Success feedback and logging
    showToast({
      type: "success",
      title: "DP/FLEX Update",
      message: `${benchPlayer.player} now FLEX, ${currentFlex.player} moves to bench.`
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

    if (dpPlayer.originalPosition !== 'DP' && dpPlayer.reentriesUsed >= 2) {
      showToast({ type: "warning", title: "Invalid DP", message: "Third player must be DP." });
      return false;
    }

    const updatedLineup = gameState.lineup.map(p => {
      // 1. OP player returns to original position (starts fielding)
      if (p.id === opPlayerId) {
        return {
          ...p,
          position: dpPlayer.position,
          fielding: true,
          batting: false,
          type : 'regular'
        };
      }

      // 2. Flex player takes DP's batting spot
      if (p.id === flexPlayerId) {
        return {
          ...p,
          batting: true,
          battingOrder: dpPlayer.battingOrder,
          type: 'FLEX_BAT',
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
          type: 'BENCH',
          reentriesUsed: p.reentriesUsed + 1
        };
      }

      return p;
    });

    saveGame({
      ...gameState,
      lineup: updatedLineup as Player[],
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => !p.isBenched).length
      }
    });

    const actionDescription = `${opPlayer.player} returns to ${opPlayer.originalPosition}, ${flexPlayer.player} now bats #${dpPlayer.battingOrder}, ${dpPlayer.player} moves to bench.`;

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

  /**
   * Rule: OP Back to Field FLEX Droped DP_FIELD Becomes DP
   * - OP player returns to original position (starts fielding)
   * - Flex player go to Bench
   * - DP_FIELD Becomes DP
   */
  const opToFieldFlexToBenchDpFieldToDp = useCallback((opPlayerId: string, flexPlayerId: string, dpFieldId: string) => {
    const opPlayer = getPlayer(opPlayerId, gameState.lineup);
    const flexPlayer = getPlayer(flexPlayerId, gameState.lineup);
    const dpField = getPlayer(dpFieldId, gameState.lineup);

    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === opPlayerId) {
        return {
          ...p,
          position : dpField?.position,
          type : 'regular',
          fielding : true,
        };
      }

      if (p.id === dpFieldId) {
        return {
          ...p,
          position: flexPlayer?.position,
        };
      }

      if (p.id === flexPlayerId) {
        return {
          ...p,
          isBenched: true,
          batting : false,
          fielding : false,
          position: 'BENCH',
          type: 'BENCH'
        };
      }

      return p;
    });

    saveGame({
      ...gameState,
      lineup: updatedLineup as Player[],
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => !p.isBenched).length
      }
    });

    const actionDescription = `${opPlayer?.player} takes the position of ${dpField?.player}, ${dpField?.player} returns to ${dpField?.position}, ${flexPlayer?.player} goes to bench.`;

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
        return {
          ...p,
          batting: false,
          fielding: true,
          battingOrder: 10,
          type: 'FLEX'
        };
      }
      if (p.id === incomingDpId) {
        return {
          ...p,
          isBenched: false,
          batting: true,
          fielding: false,
          type: 'DP',
          battingOrder: incoming.battingOrder,
          position: 'DP',
        };
      }
      return p;
    });

    saveGame({
      ...gameState,
      lineup: updatedLineup as Player[],
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => p.starter && !p.isBenched).length
      }
    });

    showToast({ type: "success", title: "DP/FLEX Update", message: `${incoming?.player} reinstated as DP, Back to 10.` })

    saveGameLog({
      id: generateUUID(),
      log: `${incoming?.player} reinstated as DP, Back to 10`,
      type: 'success',
      timestamp: new Date().toISOString()
    });
  }, [gameState, saveGame, saveGameLog, toastError, toastSuccess, getPlayer]);


  const convertDpFieldToRegularDp = useCallback((dpFieldId: string, flexId: string) => {
  const dpFieldPlayer = gameState.lineup.find(p => p.id === dpFieldId);
  const flexPlayer = gameState.lineup.find(p => p.id === flexId);

  // Validation
  if (!dpFieldPlayer) {
    showToast({ type: "error", title: "Player Not Found", message: "DP_FIELD player not found." });
    return;
  }

  if (!flexPlayer) {
    showToast({ type: "error", title: "FLEX Not Found", message: "FLEX player must exist to take the fielding position." });
    return;
  }

  if (flexPlayer.type !== 'FLEX') {
    showToast({ type: "error", title: "Invalid Player", message: "Second player must be FLEX." });
    return;
  }

  if (!dpFieldPlayer.fielding) {
    showToast({ type: "error", title: "Not Fielding", message: "This player is not currently fielding." });
    return;
  }

  const fieldingPosition = dpFieldPlayer.position; // Store the position FLEX will take
  const dpBattingOrder = dpFieldPlayer.battingOrder; // DP keeps their batting order

  // Update lineup
  const updatedLineup = gameState.lineup.map(p => {
    // 1. Convert DP_FIELD to regular DP (batting only, no fielding)
    if (p.id === dpFieldId) {
      return {
        ...p,
        fielding: false,
        position: 'DP',
        type: 'DP' as PlayerType,
      };
    }

    // 2. Assign FLEX to the vacated fielding position
    if (p.id === flexId) {
      return {
        ...p,
        isBenched : false,
        fielding: true,
        batting: false,
        position: fieldingPosition,
        battingOrder: 10,    
      };
    }

    return p;
  });

  // Update fieldPositions map
  const updatedFieldPositions = { ...gameState.fieldPositions };
  
  // Remove old DP_FIELD from field map (they're now DP-only)
  if (updatedFieldPositions[fieldingPosition as keyof FieldPositions] === dpFieldPlayer.player) {
    delete updatedFieldPositions[fieldingPosition as keyof FieldPositions];
  }
  
  // Add FLEX to the field map
  updatedFieldPositions[fieldingPosition as keyof FieldPositions] = flexPlayer.player;

  // Save state
  saveGame({
    ...gameState,
    lineup: updatedLineup,
    fieldPositions: updatedFieldPositions,
    vacantPosition: null, // Clear any stored vacant position
    status: {
      ...gameState.status,
      activePlayerCount: updatedLineup.filter(p => !p.isBenched).length
    }
  });

  // Log action
  saveGameLog({
    id: generateUUID(),
    log: `${dpFieldPlayer.player} stopped fielding (now DP only). ${flexPlayer.player} (FLEX) now fields at ${fieldingPosition}.`,
    type: 'target',
    timestamp: new Date().toISOString()
  });

  // User feedback
  showToast({
    type: "success",
    title: "DP/FLEX Swap Complete",
    message: `${dpFieldPlayer.player} is now DP (batting only). ${flexPlayer.player} fields at ${fieldingPosition}.`
  });

}, [gameState, saveGame, saveGameLog]);

  const reinstateFlex = useCallback((benchFlexId: string, selectedPlayerId: string) => {
    const lineup = gameState.lineup;

    const benchFlex = lineup.find(p => p.id === benchFlexId);
    const selectedPlayer = lineup.find(p => p.id === selectedPlayerId);

      if (!benchFlex || !selectedPlayer) return;

      const updatedLineup = lineup.map(player => {
        // 🔁 Bench player becomes FLEX
        if (player.id === benchFlexId) {
          return {
            ...player,
            type: "FLEX",
            battingOrder: 10,
            fielding: true,
            isBenched: false,
            position: selectedPlayer.position,
            originalPosition: player.originalPosition ?? selectedPlayer.position,
          };
        }

        // 🔁 Selected on-field player logic
        if (player.id === selectedPlayerId) {
          // CASE 1: DP_FIELD → becomes DP (bat only)
          if (player.type === "DP_FIELD") {
            return {
              ...player,
              type: "DP",
              fielding: false,
              position: "DP",
            };
          }

          // CASE 2: Regular → becomes OP
          if (player.type === "regular") {
            return {
              ...player,
              type: "OP",
              fielding: false,
              position: "OP",
            };
          }
        }

        return player;
      });

      // StorageController.SET_DATA(
      //   PersistanceStorageKey.MOCKUP_LINEUP_STATE,
      //   JSON.stringify(updatedLineup)
      // );

      saveGame({
        ...gameState,
        lineup: updatedLineup as Player[],
      });

      showToast({
        type: "success",
        title: "FLEX Re-instated",
        message: `${benchFlex.player} is reinstate as FLEX.`,
      });

      saveGameLog({
        id: generateUUID(),
        log: `${benchFlex.player} is reinstate as FLEX.`,
        type: 'target',
        timestamp: new Date().toISOString()
      })
    },
    [gameState, saveGame]
  );

  /**
 * Reinstate Original FLEX (whose fielding position was taken by DP)
 * - Original FLEX returns to their fielding position
 * - DP stops fielding (remains batting only)
 * - Team returns to 10 players configuration
 */
const reinstateOriginalFlex = useCallback((incomingFlexId: string) => {
  const incomingFlex = getPlayer(incomingFlexId, gameState.lineup);
  const currentDP = gameState.lineup.find(p => p.type === 'DP_FIELD') || gameState.lineup.find(p => p.type === 'FLEX_BAT');


  console.log("incomingFlex", incomingFlex);
  console.log("currentDP", currentDP);

  // Validation
  if (!incomingFlex) {
    showToast({
      type: "warning",
      title: "Player Not Found",
      message: "FLEX player not found."
    });
    return false;
  }

  if (!incomingFlex.isBenched) {
    showToast({
      type: "warning",
      title: "Invalid FLEX",
      message: "Selected FLEX must be on bench."
    });
    return false;
  }

  if (incomingFlex.originalType !== 'FLEX') {
    showToast({
      type: "warning",
      title: "Invalid Player Type",
      message: "Selected player is not the original FLEX."
    });
    return false;
  }

  if (!currentDP || !currentDP.fielding) {
    showToast({
      type: "warning",
      title: "No DP Fielding",
      message: "DP is not currently fielding."
    });
    return false;
  }

  // Check eligibility
  if (!incomingFlex.starter && incomingFlex.reentriesUsed > 0) {
    showToast({
      type: "warning",
      title: "Re-Entry Not Allowed",
      message: "This player cannot re-enter."
    });
    return false;
  }

  const updatedLineup = gameState.lineup.map(p => {
    // 1. Original FLEX returns to fielding position
    if (p.id === incomingFlexId) {
      return {
        ...p,
        isBenched: false,
        fielding: true,
        batting: false,
        position: currentDP.position,
        type: 'FLEX' as PlayerType,
        battingOrder: 10
      };
    }

    // 2. DP stops fielding (remains batting only)
    if (p.id === currentDP.id) {
      return {
        ...p,
        fielding: false,
        position: 'DP',
        type: 'DP' as PlayerType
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
    title: "FLEX Reinstated",
    message: `${incomingFlex.player} returns to ${currentDP.position}. DP now batting only.`
  });

  saveGameLog({
    id: generateUUID(),
    log: `${incomingFlex.player} reinstated as FLEX at ${currentDP.position}. DP returns to batting only.`,
    type: 'success',
    timestamp: new Date().toISOString()
  });

  return true;
}, [gameState, getPlayer, saveGame, saveGameLog, generateUUID]);


/**
 * FLEX_BAT SUBSTITUTION: One Player is FLEX_BAT, other is DP
 * - FLEX_BAT goes to BENCH
 * - DP takes goes to FLEX_BAT position
 */
const flexBatwithOriginalDP = useCallback((outgoingFlexbatId: string, incomingDPId: string) => {
  const currentFlexBatPlayer = gameState.lineup.find(p => p.id === outgoingFlexbatId);
  const incomingDPPlayer = gameState.lineup.find(p => p.id === incomingDPId);

  console.log('currentFlexBatPlayer', currentFlexBatPlayer);
  console.log('incomingDPPlayer', incomingDPPlayer);
  

  if (!currentFlexBatPlayer || !incomingDPPlayer) {
    showToast({
      type: "warning",
      title: "Player Not Found",
      message: "One or both players not found."
    });
    return false;
  }

  const updatedLineup = gameState.lineup.map(player => {
    if (player.id === currentFlexBatPlayer.id) {
      return {
        ...player,
        isBenched: true,
        fielding: false,
        batting : false,
        position: 'BENCH',
        type: 'BENCH' as PlayerType,
        reentriesUsed: player.reentriesUsed + 1
      };
    }

    if (player.id === incomingDPPlayer.id) {
      return {
        ...player,
        isBenched : false,
        fielding: true,
        batting : true,
        position: currentFlexBatPlayer.position,
        type: 'DP_FIELD' as PlayerType,
      };
    }
    return player;
  });

  saveGame({
    ...gameState,
    lineup: updatedLineup as Player[],
    status: {
      ...gameState.status,
      activePlayerCount: updatedLineup.filter(p => !p.isBenched).length
    }
  });

  showToast({
    type: "success",
    title: "DP reinstated as DP FIELD",
    message: `${currentFlexBatPlayer.player} returns to bench. ${incomingDPPlayer.player} is now fielding in ${currentFlexBatPlayer.position}.`
  });

  saveGameLog({
    id: generateUUID(),
    log: `${incomingDPPlayer.player} reinstated as DP_FIELD at ${currentFlexBatPlayer.position}. ${currentFlexBatPlayer.player} returns to Bench.`,
    type: 'success',
    timestamp: new Date().toISOString()
  });

  return true;
}, [gameState, saveGame, saveGameLog, generateUUID]);



/**
 * Re-Enter Flex Player
 * - If any player is in FLEX position
 * - That player returns to Bench position
 * - Original FLEX player returns to fielding position and batting order 10
 */

  const reEnterFlexPlayer = useCallback((incomingFlexId: string) => {
    // Implementation here
    const currentFlex = gameState.lineup.find(p => p.type === 'FLEX');
    console.log('currentFlex', currentFlex);
    const incomingFlex = gameState.lineup.find(p => p.id === incomingFlexId);
    console.log('incomingFlex', incomingFlex);
    if (!currentFlex) {
      return false;
    }


    const updatedLineup = gameState.lineup.map(p => {
      if (p.id === currentFlex.id) {
        return {
          ...p,
          isBenched: true,
          fielding: false,
          position: 'BENCH',
          battingOrder: null,
          type: 'BENCH' as PlayerType,
          reentriesUsed: currentFlex.reentriesUsed + 1
        };
      }

      if (p.id === incomingFlexId) {
        return {
          ...p,
          isBenched : false,
          fielding: true,
          position: currentFlex.position,
          type: 'FLEX' as PlayerType,
          battingOrder: 10
        };
      }
      return p;
    });


    saveGame({
      ...gameState,
      lineup: updatedLineup as Player[],
      status: {
        ...gameState.status,
        activePlayerCount: updatedLineup.filter(p => !p.isBenched).length
      }
    });

    showToast({
      type: "success",
      title: "FLEX Reinstated",
      message: `${currentFlex.player} returns to Bench. ${incomingFlex?.player} returns to ${currentFlex.position} at batting order 10.`
    });

    saveGameLog({
      id: generateUUID(),
      log: `${currentFlex.player} reinstated as FLEX at ${currentFlex.position}. DP returns to batting only.`,
      type: 'success',
      timestamp: new Date().toISOString()
    });

    return true;
  }, [gameState, getPlayer, saveGame, saveGameLog, generateUUID]);


  /**
   * ReEnter Flex 
   */

  // --- VALUE ---
  const value = {
    players,
    setPlayers,
    saveMockGame,
    updatePlayerName,
    checkLineupStatus,
    addingMockDataToOriginalLinesup,
    swapPlayersPropertiesMock,
    swapFieldingPositionsMock,
    substitute,
    swapPositions,
    flexBatsForDP,
    dpPlaysDefenseForFlex,
    dpPlaysDefenseForRegular,
    substituteBenchForDP,
    substituteBenchForFlex,
    opToFieldFlexToBatDpToBench,
    opToFieldFlexToBenchDpFieldToDp,
    reinstateDp,
    reinstateFlex,
    reinstateOriginalFlex,
    convertDpFieldToRegularDp,
    flexBatwithOriginalDP,
    reEnterFlexPlayer,
    getPlayer,
    addPlayer,
    getAvailablePositions,
    validateFullLineup,
    deletePlayer,
    addingConstantData,
    resetMockGame
  };

  return (
    <SoftballMockContext.Provider value={value}>
      {children}
    </SoftballMockContext.Provider>
  );
};

// ==========================================
// 3. CUSTOM HOOK
// ==========================================
export const useSoftballMockRulesEngine = () => {
  const context = useContext(SoftballMockContext);
  if (!context) {
    throw new Error("useSoftballMockRulesEngine must be used within a SoftballMockProvider");
  }
  return context;
};
