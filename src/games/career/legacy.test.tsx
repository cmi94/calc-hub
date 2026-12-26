import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, it, expect, vi } from "vitest";
import { career, order } from "./engine";
import { home, blueprint, placement } from "../home/engine";
import { useJourney } from "./useJourney";
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});
const callbacks = () => ({ onStart: vi.fn(), onFinish: vi.fn() });
const legacy = (choices: number[], round = 1, previous: number | null = null, best: number | null = null) =>
  JSON.stringify({ round, previous, best, choices });
it("대리 승진과 누적 급여를 이관하고 다음 주문부터만 납품 수당을 적용한다", () => {
  const saved = legacy([2, 0, 1], 1, 370, 600);
  localStorage.setItem("dagyesan.career.1", saved);
  const events = callbacks();
  const mount = () => renderHook(() => useJourney(career, events));
  let h = mount();
  const first = h.result.current;
  expect(first.state).toMatchObject({
    year: 3,
    rank: 1,
    perk: 2,
    income: 9600,
    stars: 0,
    rush: 0,
    finishes: 1,
  });
  expect(first.book).toMatchObject({ imported: 3, previous: 370, best: 600 });
  expect(first.state.journal.join("")).not.toContain("납품");
  expect(JSON.parse(localStorage.getItem(career.key)!)).toMatchObject({ choices: [2, 0, 1], imported: 3 });
  act(() => h.result.current.choose(2));
  expect(h.result.current.state).toBe(first.state);
  const ticket = order(first.state);
  act(() => h.result.current.choose(100 + ticket.stations[0]));
  h.unmount();
  h = mount();
  expect(h.result.current.state.work.step).toBe(1);
  for (const id of [1, 2]) act(() => h.result.current.choose(100 + ticket.stations[id]));
  act(() => h.result.current.choose(3));
  expect(h.result.current.state.income).toBeGreaterThan(9600 + 3900 + 200);
  expect(events.onStart).not.toHaveBeenCalled();
  expect(events.onFinish).not.toHaveBeenCalled();
  expect(localStorage.getItem("dagyesan.career.1")).toBe(saved);
});
it("기존 사장 엔딩을 그대로 열고 다음 입사 때 첫 해금과 기록을 지급한다", () => {
  localStorage.setItem(career.legacyKey, legacy([0, 0, 0, 1, 2, 1, 1, 2, 2, 1]));
  const events = callbacks();
  const h = renderHook(() => useJourney(career, events));
  expect(h.result.current.done).toBe(true);
  expect(career.score(h.result.current.state)).toBe(606);
  expect(events.onFinish).not.toHaveBeenCalled();
  act(() => h.result.current.restart(true));
  expect(h.result.current.book).toMatchObject({ best: 606, previous: 606, finishes: 1 });
  expect(h.result.current.book.imported).toBeUndefined();
  expect(order(h.result.current.state).stations[3]).toBe(5);
});
it("집·대출·공간·고양이와 계절을 유지하며 새 가구는 직접 배치한다", () => {
  const old = legacy([10, 9, 0, 1, 8]);
  localStorage.setItem("dagyesan.home.1", old);
  const events = callbacks();
  const mount = () => renderHook(() => useJourney(home, events));
  let h = mount();
  const { state } = h.result.current;
  expect(state).toMatchObject({
    q: 2,
    friendship: 1,
    visited: 0,
    cash: 272,
    apt: { index: 0, level: 1, balance: 4620, settled: 2 },
  });
  expect(state.room.every((item) => item === -1)).toBe(true);
  act(() => h.result.current.choose(4));
  expect(h.result.current.state.q).toBe(2);
  const plan = blueprint(state);
  act(() => h.result.current.choose(placement(plan.wish, plan.goal[0])));
  act(() => h.result.current.choose(4));
  h.unmount();
  h = mount();
  expect(h.result.current.state.q).toBe(3);
  expect(h.result.current.state.room[plan.goal[0]]).toBe(plan.wish);
  expect(localStorage.getItem("dagyesan.home.1")).toBe(old);
  expect(events.onStart).not.toHaveBeenCalled();
  expect(events.onFinish).not.toHaveBeenCalled();
});
it("이전 주거 엔딩의 점수를 소급 변경하지 않고 기존 .2 저장을 최우선으로 읽는다", () => {
  localStorage.setItem(home.legacyKey, legacy([10, 0, 1, 8, 4, 8, 5, 4, 8, 6, 4, 6, 5, 6, 4, 6]));
  const events = callbacks();
  let h = renderHook(() => useJourney(home, events));
  expect(home.score(h.result.current.state)).toBe(377);
  expect(h.result.current.done).toBe(true);
  act(() => h.result.current.restart(false));
  h.unmount();
  localStorage.setItem(home.legacyKey, legacy([9]));
  h = renderHook(() => useJourney(home, events));
  expect(h.result.current.book).toMatchObject({ best: 377, previous: 377, round: 2, finishes: 1 });
  expect(h.result.current.state.friendship).toBe(0);
  expect(blueprint(h.result.current.state).tray).toContain(7);
  expect(events.onFinish).not.toHaveBeenCalled();
});
it("깨진 선택 이후를 임의로 채우지 않고 직전과 최고 점수, 확인된 진도를 보존한다", () => {
  const raw = legacy([10, 0, 888, 9], 2, 182, 247);
  localStorage.setItem(home.legacyKey, raw);
  const h = renderHook(() => useJourney(home, callbacks()));
  expect(h.result.current.book).toMatchObject({
    incomplete: true,
    choices: [10, 0],
    imported: 2,
    previous: 182,
    best: 247,
    finishes: 1,
  });
  expect(localStorage.getItem(home.legacyKey)).toBe(raw);
  expect(h.result.current.state.q).toBe(1);
});
