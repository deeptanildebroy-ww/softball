import AsyncStorage from '@react-native-async-storage/async-storage';

// Generic storage operations with type safety
export const storeData = async <T>(key: string, value: T): Promise<boolean> => {
  try {
    const jsonValue = JSON.stringify(value);
    await AsyncStorage.setItem(key, jsonValue);
    return true;
  } catch (error) {
    console.error(`Error storing data for key ${key}:`, error);
    return false;
  }
};

// Multiple store value with type-safe pairs
export const multipleStoreData = async (
  itemArr: Array<[string, string]>
): Promise<boolean> => {
  try {
    await AsyncStorage.multiSet(itemArr);
    return true;
  } catch (error) {
    console.error('Error storing multiple data:', error);
    return false;
  }
};

// Merge existing value with new value
export const mergeItem = async <T>(key: string, value: T): Promise<boolean> => {
  try {
    const jsonValue = JSON.stringify(value);
    await AsyncStorage.mergeItem(key, jsonValue);
    return true;
  } catch (error) {
    console.error(`Error merging data for key ${key}:`, error);
    return false;
  }
};

// Get single item with type safety
export const getData = async <T>(key: string): Promise<T | null> => {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (error) {
    console.error(`Error getting data for key ${key}:`, error);
    return null;
  }
};

// Get multiple items with proper typing
export const getMultipleData = async (
  keys: string[]
): Promise<readonly [string, string | null][] | null> => {
  try {
    const values = await AsyncStorage.multiGet(keys);
    return values;
  } catch (error) {
    console.error('Error getting multiple data:', error);
    return null;
  }
};

// Get all storage keys
export const getAllKeys = async (): Promise<readonly string[] | null> => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    return keys;
  } catch (error) {
    console.error('Error getting all keys:', error);
    return null;
  }
};

// Remove single item
export const singleRemove = async (key: string): Promise<boolean> => {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Error removing data for key ${key}:`, error);
    return false;
  }
};

// Remove multiple items
export const multipleRemove = async (keys: string[]): Promise<boolean> => {
  try {
    await AsyncStorage.multiRemove(keys);
    return true;
  } catch (error) {
    console.error('Error removing multiple data:', error);
    return false;
  }
};

// Clear all storage
export const clearStorage = async (): Promise<boolean> => {
  try {
    await AsyncStorage.clear();
    return true;
  } catch (error) {
    console.error('Error clearing storage:', error);
    return false;
  }
};
