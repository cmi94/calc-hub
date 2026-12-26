"use client";

import { useEffect, useRef, useState } from "react";
import type { Capture } from "./camera";
import type { StepReport } from "../life/walk";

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

type InProgress = {
  kit: 0 | 1;
  revealed?: boolean;
  choice?: number;
  stamp?: number;
  trip?: StepReport;
  platform?: number;
  photo?: Capture;
  cut?: number;
};
const between = (value: number, min: number, max: number) =>
  Number.isInteger(value) && value >= min && value <= max;

// Old logs have no active round. A damaged checkpoint never invalidates completed rounds.
function validRound(r?: InProgress) {
  if (!r || !between(r.kit, 0, 1) || !between(r.platform ?? 0, 0, 2) || !between(r.cut ?? 0, 0, 9))
    return false;
  if (r.revealed !== undefined && typeof r.revealed !== "boolean") return false;
  if (r.choice !== undefined && (!r.revealed || !between(r.choice, 0, 4) || !between(r.stamp ?? -1, 0, 79)))
    return false;
  const p = r.photo,
    t = r.trip;
  if (
    p !== undefined &&
    (!p ||
      !["eyes", "prop", "print", "done"].includes(p.phase) ||
      !between(p.candidate, -1, 2) ||
      !between(p.stamp, 0, 7) ||
      (p.effect !== undefined && !["steady", "wide", "quick", "hold"].includes(p.effect)))
  )
    return false;
  return (
    t === undefined ||
    (!!t &&
      between(t.x, 0, 8) &&
      between(t.y, 0, 5) &&
      between(t.gate, -1, 4) &&
      [t.carrying, t.given, t.letter].every((v) => typeof v === "boolean") &&
      [null, "star", "ordinary"].includes(t.crossing) &&
      typeof t.blocked === "string")
  );
}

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
  const [round, setRound] = useState<InProgress>();
  const active = useRef<InProgress | undefined>(undefined);
  const current = useRef(save);
  const started = useRef(false);
  const frame = useRef<HTMLElement>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      current.current = read(raw);
      setSave(current.current);
      const checkpoint = (current.current as T & { round?: InProgress }).round;
      if (validRound(checkpoint) && ending(current.current) === null) {
        active.current = checkpoint;
        started.current = !!checkpoint?.revealed;
        setRound(checkpoint);
      }
    } catch {
      setTemporary(true);
    }
    setReady(true);
  }, [key, read]);

  function store(next: T, checkpoint?: InProgress) {
    active.current = checkpoint;
    setRound(checkpoint);
    try {
      window.localStorage.setItem(key, JSON.stringify({ ...next, round: checkpoint }));
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  }
  function top() {
    const node = frame.current;
    if (node && node.getBoundingClientRect().top < -10)
      node.scrollIntoView({ block: "start", behavior: "instant" });
  }
  function prepare(kit: 0 | 1) {
    if (!ready || active.current || ending(save) !== null) return;
    store(save, { kit });
    top();
  }
  function update(changes: Partial<InProgress>) {
    const prior = active.current;
    if (!prior || prior.choice !== undefined || current.current !== save) return;
    store(save, { ...prior, ...changes });
  }

  function write(next: T) {
    if (!next.history.length) started.current = false;
    current.current = next;
    setSave(next);
    store(next);
    top();
  }
  function begin() {
    if (!ready || !active.current || current.current !== save) return;
    if (!active.current.revealed) update({ revealed: true });
    if (started.current || save.history.length) return;
    started.current = true;
    events.onStart();
  }
  function select(index: number, stamp?: number) {
    if (!ready || !active.current?.revealed || current.current !== save || ending(save) !== null) return;
    if (proceed(save, index, stamp) === save) return;
    update({ choice: index, stamp });
    top();
  }
  const preview = round?.choice === undefined ? undefined : proceed(save, round.choice, round.stamp);
  function close() {
    if (
      !preview ||
      !ready ||
      current.current !== save ||
      !active.current ||
      active.current.choice === undefined
    )
      return;
    const next = preview;
    write(next);
    const score = ending(next);
    if (score !== null) events.onFinish(score);
  }
  return { frame, save, ready, temporary, select, write, begin, round, prepare, update, preview, close };
}
