"use client";

import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "ds_favorites";

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>([]);

  const [temporary, setTemporary] = useState(false);
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        if (Array.isArray(data)) setFavorites(data.filter((v) => typeof v === "string"));
      }
    } catch {
      setTemporary(true);
    }
  }, []);

  const toggle = useCallback(
    (id: string) => {
      const next = favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id];
      setFavorites(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        setTemporary(false);
      } catch {
        setTemporary(true);
      }
    },
    [favorites],
  );

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  return { favorites, toggle, isFavorite, temporary };
}
