"use client";

import { useEffect, useRef, useState } from "react";

export type GameEvents = { onStart: () => void; onFinish: (score: number) => void };

type Rules<State> = {
  key: string;
  legacyKey: string;
  restoreDecision: (state: State, choice: number) => State;
  create: (round: number, finishes?: number) => State;
  advance: (state: State, choice: number) => State;
  done: (state: State) => boolean;
  score: (state: State) => number;
};

type RecordBook = {
  round: number;
  finishes: number;
  previous: number | null;
  best: number | null;
  choices: number[];
  // Only this prefix predates the Phaser board. New turns always use advance.
  imported?: number;
  incomplete?: boolean;
};

// Only store decisions, then replay them. A partial save can't grant impossible
// balances, jump past the ending, or cause analytics to fire a second time.
function replay<State>(
  rules: Rules<State>,
  raw: string | null,
  legacy = false,
): { state: State; book: RecordBook } {
  const book: RecordBook = { round: 1, finishes: 0, previous: null, best: null, choices: [] };
  if (raw) {
    const parsed = JSON.parse(raw);
    if (
      Number.isSafeInteger(parsed?.round) &&
      parsed.round > 0 &&
      Array.isArray(parsed.choices) &&
      parsed.choices.length <= 4096 &&
      parsed.choices.every(Number.isSafeInteger)
    ) {
      book.round = parsed.round;
      book.finishes = Number.isSafeInteger(parsed.finishes) && parsed.finishes >= 0 ? parsed.finishes : 0;
      book.previous = Number.isSafeInteger(parsed.previous) ? parsed.previous : null;
      book.best = Number.isSafeInteger(parsed.best) ? parsed.best : null;
      book.choices = parsed.choices;
      if (legacy) {
        book.imported = book.choices.length;
        // The old book advanced its round only on a new deck. A previous score
        // also proves one completed run, even when repeating the same deck.
        book.finishes = Math.max(book.round - 1, Number(book.previous !== null || book.best !== null));
      } else if (
        Number.isSafeInteger(parsed.imported) &&
        parsed.imported >= 0 &&
        parsed.imported < 64 &&
        parsed.imported <= book.choices.length
      ) {
        book.imported = parsed.imported;
        book.incomplete = parsed.incomplete === true;
      }
    }
  }
  let state = rules.create(book.round, book.finishes);
  for (const [index, action] of book.choices.entries()) {
    const old = index < (book.imported ?? 0);
    const next = old ? rules.restoreDecision(state, action) : rules.advance(state, action);
    if (next === state) {
      if (legacy) {
        book.incomplete = true;
        book.choices = book.choices.slice(0, index);
        book.imported = index;
        break;
      }
      return replay<State>(rules, null);
    }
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
      const saved = window.localStorage.getItem(rules.key);
      const old = saved === null ? window.localStorage.getItem(rules.legacyKey) : null;
      current.current = replay(rules, saved ?? old, old !== null);
      setSnapshot(current.current);
      if (old !== null && current.current.book.imported !== undefined) {
        window.localStorage.setItem(rules.key, JSON.stringify(current.current.book));
      }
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
    if (!ready || rules.done(current.current.state)) return;
    const { book, state } = current.current;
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
    const finishes = snapshot.book.finishes + 1;
    commit({ state: rules.create(round, finishes), book: { round, finishes, previous, best, choices: [] } });
  }
  return { ...snapshot, ready, temporary, choose, restart, done: rules.done(snapshot.state) };
}
