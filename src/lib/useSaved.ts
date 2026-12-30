import { useEffect, useState } from 'react';

/** useState that survives a page reload (this browser only). */
export function useSaved<T>(key: string, start: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? 'null') ?? start;
    } catch {
      return start;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch { /* private window or full storage: the cart still works until a reload */ }
  }, [key, value]);
  return [value, setValue] as const;
}
