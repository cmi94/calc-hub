"use client";

import { useEffect, useRef, useState } from "react";

export type StoryEvents = { onStart: () => void; onFinish: (score: number) => void };

// Keep the scene text visible if it fits. On short screens prioritize the chosen action.
export function revealChoice(panel: HTMLElement | null) {
  const choice = panel?.querySelector<HTMLButtonElement>("[data-choice]:enabled");
  if (!panel || !choice) return;
  choice.focus({ preventScroll: true });
  const context = choice.getBoundingClientRect().bottom - panel.getBoundingClientRect().top;
  if (context + 86 <= window.innerHeight) panel.scrollIntoView({ block: "start" });
  else choice.scrollIntoView({ block: "center" });
}

// The two story games keep only a decision log, seed and unlocked endings.
// Hydrating after mount keeps the static export deterministic.
export function useStory<T extends { history: number[] }>(
  key: string,
  read: (value: string | null) => T,
  proceed: (save: T, index: number, stamp?: number) => T,
  ending: (save: T) => number | null,
  events: StoryEvents,
) {
  const [save, setSave] = useState<T>(() => read(null));
  const [ready, setReady] = useState(false);
  const [temporary, setTemporary] = useState(false);
  const current = useRef(save);
  const started = useRef(false);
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
    if (!next.history.length) started.current = false;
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
  function begin() {
    if (!ready || started.current || current.current !== save || save.history.length) return;
    started.current = true;
    events.onStart();
  }
  function select(index: number, stamp?: number) {
    if (!ready || current.current !== save || ending(save) !== null) return;
    const next = proceed(save, index, stamp);
    if (next === save) return;
    begin();
    write(next);
    const score = ending(next);
    if (score !== null) events.onFinish(score);
  }
  return { frame, save, ready, temporary, select, write, begin };
}
