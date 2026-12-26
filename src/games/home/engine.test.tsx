import { cleanup, renderHook, act } from "@testing-library/react";
import { it, expect, afterEach, vi } from "vitest";
import {
  budget,
  garden,
  decisions,
  equity,
  home,
  offer,
  upgrades,
  won,
  blueprint,
  placement,
  positionCost,
  type HomeState,
} from "./engine";
import { useJourney } from "../career/useJourney";
afterEach(() => {
  cleanup();
  localStorage.clear();
});
function place(s: HomeState) {
  const { leak } = blueprint(s);
  if (leak >= 0) s = home.advance(s, placement(3, leak));
  const { wish, goal } = blueprint(s);
  return home.advance(s, placement(wish, goal[0]));
}
it.each([2, 5, 8, 11])("가구를 놓은 뒤 수로를 완성하면 물이 끝까지 흐르고 한 번만 보상 %i", (q) => {
  for (let round = 1; round <= 4; round++) {
    const start = { ...home.create(round), q };
    expect(garden(start)).toBeNull();
    let s = place(start);
    const job = garden(s)!;
    const old = home.score(s);
    expect(job.connected).toBe(false);
    for (let i = 0; i < 27 && !garden(s)!.connected; i++) s = home.advance(s, 300 + garden(s)!.front);
    expect(garden(s)?.wet).toEqual(job.path);
    expect(home.score(s)).toBe(old + 12);
    expect(home.advance(s, 300 + job.path[0])).toBe(s);
    expect(s.gardens).toEqual([job.id]);
  }
});
it("계약·대출·설치비는 예고와 같고 배치 전에는 계절이 지나지 않는다", () => {
  const s = home.create(1);
  const quote = offer(s, 0, 0);
  expect(quote.due).toBe(2240);
  expect(quote.payment).toEqual({ principal: 210, interest: 50, fees: 55, total: 315 });
  const move = home.advance(s, 10);
  expect(move.cash).toBe(110);
  expect(equity(move)).toBe(2270);
  expect(home.advance(move, 0)).toBe(move);
  const decorated = place(move);
  const after = home.advance(decorated, 0);
  expect(after.cash).toBe(decorated.cash + 165);
  expect(after.apt?.balance).toBe(4830);
  expect(budget(after).bill.interest).toBe(48);
});
it("가구 겹침과 수리 칸이 아닌 곳에 놓는 공구를 거절한다", () => {
  const a = home.create(1);
  const b = place(a);
  expect(b.love).toBe(1);
  expect(home.advance(b, placement(0, 0))).toBe(b);
  const c = home.advance(b, 0),
    { leak } = blueprint(c);
  expect(leak).toBeGreaterThanOrEqual(0);
  expect(home.advance(c, placement(3, (leak + 1) % 16))).toBe(c);
  expect(home.advance(c, placement(0, leak))).toBe(c);
  const fixed = home.advance(c, placement(3, leak));
  expect(fixed.fixed).toBe(true);
  expect(home.advance(fixed, placement(1, 12))).toBe(fixed);
  expect(positionCost(fixed, 1, 13).neighbors).toBe(1);
});
it("작업실과 정원 및 책방이 실제 새 물건과 활동을 연다", () => {
  let s = home.create(1);
  for (const id of [10, 0, 1, 8, 4, 8, 5, 4, 8, 6, 4, 6, 5, 6, 4, 6]) {
    if (id < 8) s = place(s);
    const next = home.advance(s, id);
    expect(next).not.toBe(s);
    if (id === 8) {
      const level = s.apt!.level;
      expect(s.cash - next.cash).toBe(upgrades[level].price);
      expect(decisions(next)[level + 4].title).toBe(upgrades[level].action);
      const { leak } = blueprint(next);
      const fixed = leak < 0 ? next : home.advance(next, placement(3, leak));
      expect(blueprint(fixed).tray).toContain(level + 4);
    }
    if (id === 6) {
      expect(next.cash - home.advance({ ...s, lastAction: 0 }, 6).cash).toBe(110);
      expect(next.meetings).toBe(s.meetings + 1);
    }
    s = next;
  }
  expect(won(s)).toBe(true);
  expect(s.love).toBe(12);
  expect(s.room.filter((i) => i >= 0)).toHaveLength(12);
});
it("추가 상환은 순자산을 바꾸지 않고 이자만 낮춘다", () => {
  let s = home.advance(home.create(1), 10);
  s = home.advance(place(s), 1);
  s = place(s);
  const normal = home.advance(s, 0),
    extra = home.advance(s, 3);
  expect(normal.apt!.balance - extra.apt!.balance).toBe(500);
  expect(equity(normal)).toBe(equity(extra));
  expect(budget(normal).bill.interest).toBeGreaterThan(budget(extra).bill.interest);
});
it("단추는 계절에 한 번 오고 그림판은 완주 뒤 등장한다", () => {
  const s = home.create(1),
    friend = home.advance(s, 9);
  expect(home.advance(friend, 9)).toBe(friend);
  expect(blueprint(s).tray).not.toContain(7);
  const sequel = home.create(1, 1);
  expect(blueprint(sequel).tray).toContain(7);
  expect(blueprint(s).wish).not.toBe(blueprint(sequel).wish);
  expect(blueprint(sequel).combo).toBe(0);
});
it("보너스를 제시할 때 이번 분기에 달성 가능한 자리와 가구가 있다", () => {
  for (const finishes of [0, 1, 2]) {
    let s = home.create(1, finishes);
    for (let i = 0; i < 12; i++) {
      const leak = blueprint(s).leak;
      if (leak >= 0) s = home.advance(s, placement(3, leak));
      const { tray } = blueprint(s);
      expect(
        tray.some((item) => s.room.some((v, cell) => v === -1 && positionCost(s, item, cell).pair)),
      ).toBe(true);
      s = home.advance(home.advance(s, placement(tray[0], s.room.indexOf(-1))), 0);
    }
  }
});
it("배치된 가구를 복원하고 엔딩을 한 번만 기록하며 영구 해금을 유지한다", () => {
  const events = { onStart: vi.fn(), onFinish: vi.fn() };
  const mount = () => renderHook(() => useJourney(home, events));
  let h = mount();
  const click = (id: number) => act(() => h.result.current.choose(id));
  click(placement(0, 12));
  h.unmount();
  h = mount();
  expect(h.result.current.state.room[12]).toBe(0);
  for (let q = 0; q < 12; q++) {
    const { leak } = blueprint(h.result.current.state);
    if (leak >= 0) click(placement(3, leak));
    const { wish, goal } = blueprint(h.result.current.state);
    if (q > 0) click(placement(wish, goal[0]));
    click(0);
  }
  expect(h.result.current.done).toBe(true);
  expect(events.onFinish).toHaveBeenCalledOnce();
  h.unmount();
  h = mount();
  expect(events.onFinish).toHaveBeenCalledOnce();
  act(() => h.result.current.restart(false));
  h.unmount();
  h = mount();
  expect(blueprint(h.result.current.state).tray).toContain(7);
  expect(events.onStart).toHaveBeenCalledOnce();
  click(placement(7, 1));
  expect(events.onStart).toHaveBeenCalledTimes(2);
});
