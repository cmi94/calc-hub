"use client";

import { useEffect, useRef, useState } from "react";

export type StoryEvents = { onStart: () => void; onFinish: (score: number) => void };

// The two story games keep only a decision log, seed and unlocked endings.
// Hydrating after mount keeps the static export deterministic.
export function useStory<T extends { history: number[] }>(
  key: string,
  read: (value: string | null) => T,
  proceed: (save: T, index: number) => T,
  ending: (save: T) => number | null,
  events: StoryEvents,
) {
  const [save, setSave] = useState<T>(() => read(null));
  const [ready, setReady] = useState(false);
  const [temporary, setTemporary] = useState(false);
  const current = useRef(save);
  const frame = useRef<HTMLElement>(null);

  useEffect(() => {
    try {
      current.current = read(window.localStorage.getItem(key));
      setSave(current.current);
    } catch {
      setTemporary(true);
    }
    setReady(true);
  }, [key, read]);

  function write(next: T) {
    current.current = next;
    setSave(next);
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
    const node = frame.current;
    if (node && node.getBoundingClientRect().top < -90) node.scrollIntoView({ block: "start" });
  }
  function select(index: number) {
    if (!ready || current.current !== save || ending(save) !== null) return;
    const next = proceed(save, index);
    if (next === save) return;
    write(next);
    if (!save.history.length) events.onStart();
    const score = ending(next);
    if (score !== null) events.onFinish(score);
  }
  return { frame, save, ready, temporary, select, write };
}
