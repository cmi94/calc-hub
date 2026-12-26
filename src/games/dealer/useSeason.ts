"use client";

import { useEffect, useState } from "react";

import type { PlayEvents } from "../catalog";
export type { PlayEvents };
interface Season {
  seed: number;
  phase: string;
  cash: number;
}
interface RecordBook<S> {
  state: S;
  active: boolean;
  best: number | null;
  previous: number | null;
}

// Commit state and record together, in the event handler. Hydrating a past result must
// never dispatch a new start or finish, including under React's Strict Mode.
export function useSeason<S extends Season, A>(
  key: string,
  create: (seed: number) => S,
  valid: (s: S) => boolean,
  advance: (s: S, action: A) => S,
  events: PlayEvents,
  carry?: (fresh: S, finished: S) => S,
) {
  const [book, setBook] = useState<RecordBook<S>>(() => ({
    state: create(808),
    active: false,
    best: null,
    previous: null,
  }));
  const [ready, setReady] = useState(false);
  const [warning, setWarning] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const restored: RecordBook<S> = JSON.parse(raw);
        if (
          restored &&
          valid(restored.state) &&
          typeof restored.active === "boolean" &&
          [restored.best, restored.previous].every((n) => n === null || Number.isSafeInteger(n))
        ) {
          setBook(restored);
        } else setWarning("이전 기록을 읽지 못했어요. 새 판으로 시작합니다.");
      } else {
        const initial = {
          state: create(Math.floor(Math.random() * 999999)),
          active: false,
          best: null,
          previous: null,
        };
        setBook(initial);
        localStorage.setItem(key, JSON.stringify(initial));
      }
    } catch {
      setWarning("저장한 기록을 열 수 없어요. 이 화면에서 계속할 수 있습니다.");
    }
    setReady(true);
  }, [create, key, valid]);

  function commit(next: RecordBook<S>) {
    setBook(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setWarning("");
    } catch {
      setWarning("기기에 저장하지 못했어요. 이 화면에서 계속할 수 있습니다.");
    }
  }

  function act(action: A) {
    if (!ready || book.state.phase === "end") return;
    const state = advance(book.state, action);
    if (state === book.state) return;
    const finished = state.phase === "end";
    const best = finished ? Math.max(book.best ?? state.cash, state.cash) : book.best;
    commit({ ...book, state, best, active: true });
    if (!book.active) events.onStart();
    if (finished) events.onFinish(state.cash);
  }

  function replay(same: boolean) {
    if (!ready || book.state.phase !== "end") return;
    const fresh = create(same ? book.state.seed : (book.state.seed + 7919) % 1000000);
    const state = carry?.(fresh, book.state) ?? fresh;
    commit({ ...book, previous: book.state.cash, active: false, state });
  }
  return { ...book, ready, warning, act, replay };
}
