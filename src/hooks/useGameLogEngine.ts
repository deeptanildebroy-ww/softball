import { useCallback, useState } from "react";
import { StorageController } from "../store/mmkv/StorageController";
import { PersistanceStorageKey } from "../store/mmkv/PersistanceStorageKey";
import { ToastMessage } from "../adapter/alert/ToastMessage";

export interface GameLogState {
    id: string;
    log: string;
    type: "target" | "info" | "swap" | "success"
    timestamp: string;
}

const INITIAL_GAMELOG_STATE: GameLogState[] = [];


export const useGameLogEngine = () => {
    const [gameLogState, setGameLogState] = useState<GameLogState[]>(() => {
        const savedData = StorageController.GET_STRING(PersistanceStorageKey.GAMELOG_STATE);

        if (savedData) {
            try {
                return JSON.parse(savedData) as GameLogState[];
            } catch (e) {
                console.error("Failed to parse saved game", e);
                return INITIAL_GAMELOG_STATE;
            }
        }

        return INITIAL_GAMELOG_STATE;
    });


    // --- HELPER: Save to State & MMKV ---
    const saveGameLog = (newState: GameLogState) => {
        console.log('newState', newState);
        const logs = [...gameLogState, newState]
        setGameLogState(logs);
        StorageController.SET_DATA(PersistanceStorageKey.GAMELOG_STATE, logs);

    };

    // --- HELPER: Toast/Alert ---
    const toastError = (message: string) => {
        ToastMessage.TOAST_LONG_BOTTOM(message);
    };

    // ==========================================
    // 3. CORE FUNCTIONS
    // ==========================================

    /**
     * RESET GAME
     */
    const resetGameLog = useCallback(() => {
        StorageController.REMOVE_DATA(PersistanceStorageKey.GAMELOG_STATE);
        setGameLogState([]);
    }, []);

    return {
        saveGameLog,
        resetGameLog,
        gameLogState
    };
};
