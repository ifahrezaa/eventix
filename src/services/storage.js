import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

let secureAvailable;
async function canUseSecure() {
  if (secureAvailable === undefined) {
    secureAvailable = await SecureStore.isAvailableAsync().catch(() => false);
  }
  return secureAvailable;
}

export const secureStorage = {
  async get(key) {
    return (await canUseSecure()) ? SecureStore.getItemAsync(key) : AsyncStorage.getItem(key);
  },
  async set(key, value) {
    return (await canUseSecure()) ? SecureStore.setItemAsync(key, value) : AsyncStorage.setItem(key, value);
  },
  async remove(key) {
    return (await canUseSecure()) ? SecureStore.deleteItemAsync(key) : AsyncStorage.removeItem(key);
  },
};

export async function getJSON(key, fallback) {
  const raw = await AsyncStorage.getItem(key);
  return raw ? JSON.parse(raw) : fallback;
}

export const setJSON = (key, value) => AsyncStorage.setItem(key, JSON.stringify(value));
