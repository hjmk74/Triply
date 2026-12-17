export function readStoredJson(key, fallback) {
  try {
    const rawValue = window.localStorage.getItem(key);

    if (!rawValue) return fallback;

    const parsedValue = JSON.parse(rawValue);

    return parsedValue ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeStoredJson(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function removeStoredValue(key) {
  window.localStorage.removeItem(key);
}

export function notifyStorageUpdate() {
  window.dispatchEvent(new Event("triply-storage-update"));
}

export function subscribeToStorageUpdates(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener("triply-storage-update", callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("triply-storage-update", callback);
  };
}
