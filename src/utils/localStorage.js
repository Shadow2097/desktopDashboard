/**
 * Safely load initial state from localStorage.
 * @param {string} key
 * @param {any} defaultValue
 * @returns {any}
 */
export const loadInitialState = (key, defaultValue) => {
  try {
    const saved = localStorage.getItem(key);
    if (saved !== null) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error(`Failed to load ${key} from localStorage`, e);
  }
  return defaultValue;
};
