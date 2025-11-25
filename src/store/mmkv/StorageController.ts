import { createMMKV } from 'react-native-mmkv';
import { PersistanceStorageKey } from './PersistanceStorageKey';

// Initialize MMKV instance
export const mmkvStorage = createMMKV();

// Type for supported values
type StorageValue = string | number | boolean | object | null;

class PersistanceStorage {
    /**
     * Stores data synchronously in MMKV.
     * - Objects are JSON.stringify'd and stored as strings
     * - Primitives (string, number, boolean) are stored directly
     */
    public SET_DATA = (
        key: PersistanceStorageKey,
        value: StorageValue,
    ): void => {
        const keyString = key.toString();

        try {
            if (value === null || value === undefined) {
                // Remove key if value is null/undefined
                mmkvStorage.remove(keyString);
                return;
            }

            if (typeof value === 'object') {
                // Objects/Arrays → stringify and store as string
                mmkvStorage.set(keyString, JSON.stringify(value));
            } else if (typeof value === 'boolean') {
                // Boolean → store directly
                mmkvStorage.set(keyString, value);
            } else if (typeof value === 'number') {
                // Number → store directly
                mmkvStorage.set(keyString, value);
            } else {
                // String → store directly
                mmkvStorage.set(keyString, String(value));
            }

            console.log(`✅ SET_DATA [${keyString}]:`, value, `(${typeof value})`);
        } catch (err) {
            console.error(`❌ MMKV SET_DATA error for key ${keyString}:`, err);
        }
    };

    /**
     * Retrieves data synchronously from MMKV.
     * Automatically detects the stored type and returns correctly typed value.
     */
    public GET_DATA = <T = StorageValue>(key: PersistanceStorageKey): T | null => {
        const keyString = key.toString();

        try {
            // Check if key exists first
            if (!mmkvStorage.contains(keyString)) {
                return null;
            }

            // Try each type in order of likelihood

            // 1. Try as Boolean first
            const boolValue = mmkvStorage.getBoolean(keyString);
            if (boolValue !== undefined) {
                console.log(`✅ GET_DATA [${keyString}]:`, boolValue, '(boolean)');
                return boolValue as T;
            }

            // 2. Try as Number
            const numValue = mmkvStorage.getNumber(keyString);
            if (numValue !== undefined) {
                console.log(`✅ GET_DATA [${keyString}]:`, numValue, '(number)');
                return numValue as T;
            }

            // 3. Try as String (and check if it's JSON)
            const stringValue = mmkvStorage.getString(keyString);
            if (stringValue !== undefined) {
                // Attempt to parse as JSON (for stored objects/arrays)
                try {
                    const parsed = JSON.parse(stringValue);
                    console.log(`✅ GET_DATA [${keyString}]:`, parsed, '(parsed object)');
                    return parsed as T;
                } catch {
                    // Not JSON, return as plain string
                    console.log(`✅ GET_DATA [${keyString}]:`, stringValue, '(string)');
                    return stringValue as T;
                }
            }

            return null;
        } catch (err) {
            console.error(`❌ MMKV GET_DATA error for key ${keyString}:`, err);
            return null;
        }
    };

    /**
     * Get data with explicit type hint for better type safety
     */
    public GET_BOOLEAN = (key: PersistanceStorageKey): boolean | null => {
        const keyString = key.toString();
        try {
            const value = mmkvStorage.getBoolean(keyString);
            return value !== undefined ? value : null;
        } catch (err) {
            console.error(`❌ MMKV GET_BOOLEAN error for key ${keyString}:`, err);
            return null;
        }
    };

    public GET_NUMBER = (key: PersistanceStorageKey): number | null => {
        const keyString = key.toString();
        try {
            const value = mmkvStorage.getNumber(keyString);
            return value !== undefined ? value : null;
        } catch (err) {
            console.error(`❌ MMKV GET_NUMBER error for key ${keyString}:`, err);
            return null;
        }
    };

    public GET_STRING = (key: PersistanceStorageKey): string | null => {
        const keyString = key.toString();
        try {
            const value = mmkvStorage.getString(keyString);
            return value !== undefined ? value : null;
        } catch (err) {
            console.error(`❌ MMKV GET_STRING error for key ${keyString}:`, err);
            return null;
        }
    };

    public GET_OBJECT = <T = object>(key: PersistanceStorageKey): T | null => {
        const keyString = key.toString();
        try {
            const value = mmkvStorage.getString(keyString);
            if (value !== undefined) {
                return JSON.parse(value) as T;
            }
            return null;
        } catch (err) {
            console.error(`❌ MMKV GET_OBJECT error for key ${keyString}:`, err);
            return null;
        }
    };

    /**
     * Retrieves all keys currently stored in MMKV
     */
    public GET_ALL_KEYS = (): string[] => {
        try {
            return mmkvStorage.getAllKeys();
        } catch (err) {
            console.error('❌ MMKV GET_ALL_KEYS error:', err);
            return [];
        }
    };

    /**
     * Removes a specific item from MMKV
     */
    public REMOVE_DATA = (key: PersistanceStorageKey): void => {
        const keyString = key.toString();
        try {
            mmkvStorage.remove(keyString);
            console.log(`🗑️ Removed key: ${keyString}`);
        } catch (err) {
            console.error(`❌ MMKV REMOVE_DATA error for key ${keyString}:`, err);
        }
    };

    /**
     * Clears all data from MMKV
     */
    public CLEAR_ALL = (): void => {
        try {
            mmkvStorage.clearAll();
            console.log('🗑️ All MMKV data cleared');
        } catch (err) {
            console.error('❌ Error clearing all data from MMKV:', err);
        }
    };

    /**
     * Checks if a key exists in storage
     */
    public CHECK_KEY = (key: PersistanceStorageKey): boolean => {
        const keyString = key.toString();
        try {
            return mmkvStorage.contains(keyString);
        } catch (err) {
            console.error(`❌ MMKV CHECK_KEY error for key ${keyString}:`, err);
            return false;
        }
    };
}

// Export singleton instance
export const StorageController = new PersistanceStorage();