// import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";
// import { StorageController } from "../store/mmkv/StorageController";
// import { PersistanceStorageKey } from "../store/mmkv/PersistanceStorageKey";
// import { ToastMessage } from "../adapter/alert/ToastMessage";

// // ==========================================
// // 1. TYPE DEFINITIONS
// // ==========================================

// export interface GameLogState {
//     id: string;
//     log: string;
//     type: "target" | "info" | "swap" | "success";
//     timestamp: string;
// }

// interface GameLogContextType {
//     gameLogState: GameLogState[];
//     saveGameLog: (newState: GameLogState) => void;
//     resetGameLog: () => void;
// }

// const INITIAL_GAMELOG_STATE: GameLogState[] = [];

// const GameLogContext = createContext<GameLogContextType | undefined>(undefined);

// // ==========================================
// // 2. PROVIDER COMPONENT
// // ==========================================

// export const GameLogProvider = ({ children }: { children: ReactNode }) => {

//     // --- INITIALIZE STATE ---
//     const [gameLogState, setGameLogState] = useState<GameLogState[]>(() => {
//         const savedData = StorageController.GET_STRING(PersistanceStorageKey.GAMELOG_STATE);

//         if (savedData) {
//             try {
//                 return JSON.parse(savedData) as GameLogState[];
//             } catch (e) {
//                 console.error("Failed to parse saved game log", e);
//                 return INITIAL_GAMELOG_STATE;
//             }
//         }

//         return INITIAL_GAMELOG_STATE;
//     });

//     // --- ACTIONS ---

//     /**
//      * SAVE GAME LOG
//      * Uses functional state update (prevLogs) to ensure we always have
//      * the latest list without adding 'gameLogState' as a dependency.
//      */
//     const saveGameLog = useCallback((newState: GameLogState) => {
//         console.log('Saving Log:', newState);

//         setGameLogState((prevLogs) => {
//             const updatedLogs = [...prevLogs, newState];

//             // Persist to MMKV immediately inside the setter to ensure sync
//             StorageController.SET_DATA(PersistanceStorageKey.GAMELOG_STATE, updatedLogs);

//             return updatedLogs;
//         });
//     }, []);

//     /**
//      * RESET GAME LOG
//      */
//     const resetGameLog = useCallback(() => {
//         StorageController.REMOVE_DATA(PersistanceStorageKey.GAMELOG_STATE);
//         setGameLogState([]);
//     }, []);

//     // --- HELPER: Toast (Optional, kept if needed internally later) ---
//     const toastError = useCallback((message: string) => {
//         ToastMessage.TOAST_LONG_BOTTOM(message);
//     }, []);

//     const value = {
//         gameLogState,
//         saveGameLog,
//         resetGameLog
//     };

//     return (
//         <GameLogContext.Provider value={value}>
//             {children}
//         </GameLogContext.Provider>
//     );
// };

// // ==========================================
// // 3. CUSTOM HOOK
// // ==========================================

// export const useGameLogEngine = () => {
//     const context = useContext(GameLogContext);
//     if (!context) {
//         throw new Error("useGameLogEngine must be used within a GameLogProvider");
//     }
//     return context;
// };


import React, { createContext, useContext, useState, useCallback, ReactNode, useMemo } from "react";
import { StorageController } from "../store/mmkv/StorageController";
import { PersistanceStorageKey } from "../store/mmkv/PersistanceStorageKey";
import { ToastMessage } from "../adapter/alert/ToastMessage";

// ==========================================
// 1. TYPE DEFINITIONS
// ==========================================

export interface GameLogState {
    id: string;
    log: string;
    type: "target" | "info" | "swap" | "success";
    timestamp: string;
}

// Map: LineupID -> List of Logs
type AllGameLogs = Record<string, GameLogState[]>;

interface GameLogContextType {
    allLogs: AllGameLogs;
    activeLineupId: string | null;
    gameLogState: GameLogState[]; // Logs for the CURRENT ACTIVE game
    saveGameLog: (newLog: GameLogState, forcedId?: string) => void;
    resetGameLog: () => void;
    setActiveLogId: (id: string | null) => void; // New: Switch context
}

const INITIAL_ALL_LOGS: AllGameLogs = {};

const GameLogContext = createContext<GameLogContextType | undefined>(undefined);

// ==========================================
// 2. PROVIDER COMPONENT
// ==========================================

export const GameLogProvider = ({ children }: { children: ReactNode }) => {

    // --- STATE: ALL LOGS (Dictionary) ---
    const [allLogs, setAllLogs] = useState<AllGameLogs>(() => {
        const savedData = StorageController.GET_STRING(PersistanceStorageKey.GAMELOG_STATE);
        if (savedData) {
            try {
                // Migration check: If it was an array (old format), wrap it? 
                // For simplicity, we assume new structure or reset.
                // If you need migration: return Array.isArray(parsed) ? { "default": parsed } : parsed;
                return JSON.parse(savedData) as AllGameLogs;
            } catch (e) {
                console.error("Failed to parse saved game log", e);
                return INITIAL_ALL_LOGS;
            }
        }
        return INITIAL_ALL_LOGS;
    });

    // --- STATE: ACTIVE LINEUP ID ---
    // You will call this from your Lineup Selector screen when switching games
    const [activeLineupId, setActiveLineupId] = useState<string | null>(null);

    // --- DERIVED STATE: CURRENT LOGS ---
    const gameLogState = useMemo(() => {
        if (!activeLineupId) return [];
        console.log('Current activeLineupId:', activeLineupId);
        console.log('All logs:', allLogs);
        
        return allLogs[activeLineupId] || [];
    }, [allLogs, activeLineupId]);

    // --- ACTIONS ---

    /**
     * SAVE GAME LOG
     * Saves log specifically to the activeLineupId bucket
     */
    const saveGameLog = useCallback((newLog: GameLogState, forcedId?: string) => {
        // USE THE FORCED ID IF PROVIDED, OTHERWISE USE STATE
        const targetId = forcedId || activeLineupId;

        if (!targetId) {
            console.warn("No active lineup selected. Log not saved.");
            return;
        }

        console.log('Saving Log for', targetId, newLog);

        setAllLogs((prevAllLogs) => {
            const currentGameLogs = prevAllLogs[targetId] || [];
            const updatedGameLogs = [...currentGameLogs, newLog];

            const updatedAllLogs = {
                ...prevAllLogs,
                [targetId]: updatedGameLogs
            };

            StorageController.SET_DATA(PersistanceStorageKey.GAMELOG_STATE, updatedAllLogs);
            return updatedAllLogs;
        });

        console.log(allLogs,'asdfghj');
        
    }, [activeLineupId]);

    /**
     * RESET GAME LOG
     * Clears logs ONLY for the active lineup
     */
    const resetGameLog = useCallback(() => {
        if (!activeLineupId) return;

        setAllLogs((prevAllLogs) => {
            const updatedAllLogs = { ...prevAllLogs };
            delete updatedAllLogs[activeLineupId]; // Remove the key or set to []

            StorageController.SET_DATA(PersistanceStorageKey.GAMELOG_STATE, updatedAllLogs);
            return updatedAllLogs;
        });
    }, [activeLineupId]);

    /**
     * HELPER: Set Active ID
     * Call this when you switch lineups in SoftballContext
     */
    const setActiveLogId = useCallback((id: string | null) => {
        setActiveLineupId(id);
    }, []);

    const value = {
        allLogs,
        activeLineupId,
        gameLogState,   // <--- Still returns simple array, so UI doesn't break
        saveGameLog,    // <--- Same signature
        resetGameLog,   // <--- Same signature
        setActiveLogId  // <--- NEW: Connect this to your Game Switcher
    };

    return (
        <GameLogContext.Provider value={value}>
            {children}
        </GameLogContext.Provider>
    );
};

// ==========================================
// 3. CUSTOM HOOK
// ==========================================

export const useGameLogEngine = () => {
    const context = useContext(GameLogContext);
    if (!context) {
        throw new Error("useGameLogEngine must be used within a GameLogProvider");
    }
    return context;
};
