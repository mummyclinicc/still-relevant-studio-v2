import { useState, useEffect } from "react";

export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored) setValue(JSON.parse(stored));
    } catch {}
  }, [key]);

  function set(val: T) {
    setValue(val);
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }

  function clear() {
    setValue(initial);
    try { localStorage.removeItem(key); } catch {}
  }

  return [value, set, clear] as const;
}
