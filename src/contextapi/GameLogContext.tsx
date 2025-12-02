import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";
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

interface GameLogContextType {
    gameLogState: GameLogState[];
    saveGameLog: (newState: GameLogState) => void;
    resetGameLog: () => void;
}

const INITIAL_GAMELOG_STATE: GameLogState[] = [];

const GameLogContext = createContext<GameLogContextType | undefined>(undefined);

// ==========================================
// 2. PROVIDER COMPONENT
// ==========================================

export const GameLogProvider = ({ children }: { children: ReactNode }) => {
    
    // --- INITIALIZE STATE ---
    const [gameLogState, setGameLogState] = useState<GameLogState[]>(() => {
        const savedData = StorageController.GET_STRING(PersistanceStorageKey.GAMELOG_STATE);

        if (savedData) {
            try {
                return JSON.parse(savedData) as GameLogState[];
            } catch (e) {
                console.error("Failed to parse saved game log", e);
                return INITIAL_GAMELOG_STATE;
            }
        }

        return INITIAL_GAMELOG_STATE;
    });

    // --- ACTIONS ---

    /**
     * SAVE GAME LOG
     * Uses functional state update (prevLogs) to ensure we always have 
     * the latest list without adding 'gameLogState' as a dependency.
     */
    const saveGameLog = useCallback((newState: GameLogState) => {
        console.log('Saving Log:', newState);
        
        setGameLogState((prevLogs) => {
            const updatedLogs = [...prevLogs, newState];
            
            // Persist to MMKV immediately inside the setter to ensure sync
            StorageController.SET_DATA(PersistanceStorageKey.GAMELOG_STATE, updatedLogs);
            
            return updatedLogs;
        });
    }, []);

    /**
     * RESET GAME LOG
     */
    const resetGameLog = useCallback(() => {
        StorageController.REMOVE_DATA(PersistanceStorageKey.GAMELOG_STATE);
        setGameLogState([]);
    }, []);

    // --- HELPER: Toast (Optional, kept if needed internally later) ---
    const toastError = useCallback((message: string) => {
        ToastMessage.TOAST_LONG_BOTTOM(message);
    }, []);

    const value = {
        gameLogState,
        saveGameLog,
        resetGameLog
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
