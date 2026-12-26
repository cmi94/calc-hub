"use client";

import { useEffect, useRef, useState } from "react";

export type GameEvents = { onStart: () => void; onFinish: (score: number) => void };

type Rules<State> = {
  key: string;
  create: (round: number) => State;
  advance: (state: State, choice: number) => State;
  done: (state: State) => boolean;
  score: (state: State) => number;
};

type RecordBook = { round: number; previous: number | null; best: number | null; choices: number[] };

// Only store decisions, then replay them. A partial save can't grant impossible
// balances, jump past the ending, or cause analytics to fire a second time.
function replay<State>(rules: Rules<State>, raw: string | null): { state: State; book: RecordBook } {
  const book: RecordBook = { round: 1, previous: null, best: null, choices: [] };
  if (raw) {
    const parsed = JSON.parse(raw);
    if (
      Number.isSafeInteger(parsed?.round) &&
      parsed.round > 0 &&
      Array.isArray(parsed.choices) &&
      parsed.choices.length < 64 &&
      parsed.choices.every(Number.isSafeInteger)
    ) {
      book.round = parsed.round;
      book.previous = Number.isSafeInteger(parsed.previous) ? parsed.previous : null;
      book.best = Number.isSafeInteger(parsed.best) ? parsed.best : null;
      book.choices = parsed.choices;
    }
  }
  let state = rules.create(book.round);
  for (const action of book.choices) {
    const next = rules.advance(state, action);
    if (next === state) return replay<State>(rules, null);
    state = next;
  }
  return { state, book };
}

export function useJourney<State>(rules: Rules<State>, events: GameEvents) {
  const [snapshot, setSnapshot] = useState(() => replay(rules, null));
  const [ready, setReady] = useState(false);
  const [temporary, setTemporary] = useState(false);
  const current = useRef(snapshot);
  useEffect(() => {
    try {
      current.current = replay(rules, window.localStorage.getItem(rules.key));
      setSnapshot(current.current);
    } catch {
      setTemporary(true);
    }
    setReady(true);
  }, [rules]);

  function commit(next: typeof snapshot) {
    current.current = next;
    setSnapshot(next);
    try {
      window.localStorage.setItem(rules.key, JSON.stringify(next.book));
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  }
  function choose(choice: number) {
    if (!ready || snapshot !== current.current || rules.done(snapshot.state)) return;
    const { book, state } = snapshot;
    const next = rules.advance(state, choice);
    if (next === state) return;
    commit({ state: next, book: { ...book, choices: [...book.choices, choice] } });
    if (!book.choices.length) events.onStart();
    if (rules.done(next)) events.onFinish(rules.score(next));
  }
  function restart(same: boolean) {
    if (!ready || snapshot !== current.current || !rules.done(snapshot.state)) return;
    const previous = rules.score(snapshot.state);
    const round = snapshot.book.round + Number(!same);
    const best = Math.max(snapshot.book.best ?? previous, previous);
    commit({ state: rules.create(round), book: { round, previous, best, choices: [] } });
  }
  return { ...snapshot, ready, temporary, choose, restart, done: rules.done(snapshot.state) };
}
