export function createLocalStorageStore<T>(key: string, initialValue: T) {
  let snapshot = initialValue;
  let lastRaw: string | null | undefined;
  let hasMemoryOverride = false;
  const listeners = new Set<() => void>();

  const getSnapshot = () => {
    if (typeof window === "undefined" || hasMemoryOverride) return snapshot;

    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== lastRaw) {
        lastRaw = raw;
        snapshot = raw === null ? initialValue : (JSON.parse(raw) as T);
      }
    } catch (error) {
      console.error(`Failed to read ${key} from localStorage:`, error);
      snapshot = initialValue;
      lastRaw = undefined;
    }

    return snapshot;
  };

  const getServerSnapshot = () => initialValue;

  const notify = () => {
    listeners.forEach((listener) => listener());
  };

  const subscribe = (listener: () => void) => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === key || event.key === null) {
        lastRaw = undefined;
        hasMemoryOverride = false;
        listener();
      }
    };

    listeners.add(listener);
    window.addEventListener("storage", handleStorage);

    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", handleStorage);
    };
  };

  const update = (updater: (value: T) => T) => {
    snapshot = updater(getSnapshot());
    hasMemoryOverride = true;

    try {
      const raw = JSON.stringify(snapshot);
      window.localStorage.setItem(key, raw);
      lastRaw = raw;
      hasMemoryOverride = false;
    } catch (error) {
      console.error(`Failed to persist ${key} to localStorage:`, error);
    }

    notify();
  };

  return { getSnapshot, getServerSnapshot, subscribe, update };
}
