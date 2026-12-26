import { describe, expect, it } from "vitest";
import {
  assist,
  callNext,
  changeSign,
  challenge,
  clearTray,
  closeEarly,
  duration,
  exhausted,
  hours,
  indexOfGuest,
  initial,
  need,
  packGuest,
  prepareDay,
  purchase,
  revealIncident,
  settle,
  standardCart,
  startServing,
  streetTime,
  sweep,
  tap,
  tick,
  turnAway,
  waiting,
  type Shift,
} from "./engine";

// Repeatable street draws, using the same entry point as the player.
function rng(seed: number) {
  let n = seed;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
function open(random = () => 0, tier = 0, day = 1, level = 0) {
  const s = prepareDay({ ...initial(),cash:100000, day, level }, tier);
  expect(purchase(s, standardCart(s))).toBe(true);
  expect(startServing(s, random)).toBe(true);
  return s;
}
function put(s: Shift, menu: number, grams = 15) {
  const i = s.tray.indexOf(null);
  expect(i).toBeGreaterThanOrEqual(0);
  s.tray[i] = { menu, grams, baked: s.clock, early: false };
}
describe("방문한 사람만 줄에 서는 저녁 영업", () => {
  it.each([0, 1, 2, 3])(
    "가게 %i단계에서 방문 수, 간판값, 기다리는 시간과 관계없이 22시에 닫는다",
    (level) => {
      const s = open(() => 0.99, 4, 2, level);
      expect(s.tray.length).toBe(10 + level * 2);
      expect(streetTime(s)).toBe("17:00");
      expect(duration(s)).toBe(60000);
      expect(revealIncident(s, { ...s.shop, deck: [1] })).toBe(true);
      tick(s, 30000);
      expect(streetTime(s)).toBe("19:30");
      const arrived = structuredClone(s.orders);
      changeSign(s, 3);
      expect(s.elapsed).toBe(30000);
      expect(s.orders).toEqual(arrived);
      tick(s, 29999);
      expect(s.closed).toBe(false);
      tick(s, 8000);
      expect(s.closed).toBe(true);
      expect(streetTime(s)).toBe("22:00");
      expect(s.elapsed).toBe(hours);
      expect(settle(s).day).toBe(3);
    },
  );
  it("대기 줄은 도착할 때 늘고 인사는 사람을 만들거나 시간을 건너뛰지 않는다", () => {
    const s = open();
    expect(s.orders).toEqual([]);
    tick(s, 2199);
    expect(need(s)).toBe(0);
    tick(s, 1);
    expect(need(s)).toBe(2);
    put(s, 0);
    put(s, 0);
    expect(packGuest(s)).toBe(2);
    expect(callNext(s)).toBe(true);
    expect(s.elapsed).toBe(2200);
    expect(s.orders[indexOfGuest(s)]).toBeUndefined();
    expect(packGuest(s)).toBe(0);
    tick(s, 1550 * 5);
    expect(waiting(s)).toBe(3);
    expect(s.street?.crowded).toBe(1);
    tick(s, 6000);
    expect(indexOfGuest(s)).toBe(2);
    expect(s.elapsed).toBe(15950);
  });
  it("빈 골목에서 구울 수 있지만 손님 없이 팔 수 없다", () => {
    const s = open();
    for (const stage of ["empty", "oiled", "fill", "flip", "ready"] as const) {
      expect(sweep(s, 0, 2, stage)).toBe(3);
      if (stage === "fill" || stage === "flip") tick(s, 950);
    }
    expect(s.orders).toEqual([]);
    expect(s.tray.filter(Boolean)).toHaveLength(3);
    expect(packGuest(s)).toBe(0);
    expect(s.gross).toBe(0);
    tick(s, 400);
    expect(packGuest(s)).toBe(2);
    expect(s).toMatchObject({ sold: 2, gross: 1600, perfect: 1, bundleTips: 100 });
    expect(packGuest(s)).toBe(0);
    expect(s.tray.filter(Boolean)).toHaveLength(1);
    callNext(s);
    tick(s, 1600);
    expect(packGuest(s, 0)).toBe(0);
    expect(packGuest(s, 1)).toBe(1);
  });
  it("이미 줄 선 손님의 값과 주문을 보존하고 높은 가격에 새 손님만 돌아간다", () => {
    const s = open();
    tick(s, 4000);
    expect(waiting(s)).toBe(1);
    const old = structuredClone(s.orders);
    changeSign(s, 4);
    tick(s, 6000);
    expect(s.orders).toEqual(old);
    expect(s.street?.refused).toBeGreaterThan(0);
    put(s, 0);
    expect(packGuest(s)).toBe(1);
    expect(s.gross).toBe(800);
    expect(need(s)).toBe(1);
    expect(callNext(s)).toBe(false);
    changeSign(s, 0);
    tick(s, 2000);
    expect(waiting(s)).toBeGreaterThan(1);
  });
  it("가장 오래된 같은 맛부터 포장하고 다른 맛은 온기와 함께 남긴다", () => {
    const s = open(() => 0.99, 1, 1, 1);
    tick(s, 4000);
    put(s, 1);
    put(s, 0, 10);
    put(s, 0, 20);
    put(s, 0);
    s.tray[2]!.baked -= 14000;
    s.tray[3]!.baked -= 1000;
    expect(packGuest(s)).toBe(2);
    expect(s).toMatchObject({ cold: 1, gross: 1800, thin: 0, traySales: 2 });
    expect(s.tray[0]?.menu).toBe(1);
    expect(s.tray[1]?.grams).toBe(10);
    expect(clearTray(s, 0)).toBe(true);
    expect(s.gross).toBe(1800);
  });
  it("일손과 자동 뒤집개는 조리와 진열까지만 하고 손님 클릭이 매출을 만든다", () => {
    const s = open(() => 0, 0, 1, 3);
    s.shop.tools = [3];
    tick(s, 2500);
    expect(assist(s, "oven")).toBe(true);
    expect(s.sold).toBe(0);
    expect(packGuest(s)).toBe(1);
    put(s, 0);
    packGuest(s);
    callNext(s);
    tick(s, 2000);
    expect(assist(s, "wrap")).toBe(true);
    tap(s, 0);
    tap(s, 0);
    tap(s, 0);
    tick(s, 2000);
    expect(s.sold).toBe(2);
    expect(s.tray.filter(Boolean)).toHaveLength(1);
    expect(packGuest(s)).toBe(1);
    expect(s.sold).toBe(3);
  });
  it("조기 마감은 남은 매대와 재료까지 모두 없을 때만 된다", () => {
    const s = open();
    tick(s, 2600);
    expect(closeEarly(s)).toBe(false);
    s.stock.fill(0);
    put(s, 0);
    expect(exhausted(s)).toBe(false);
    expect(closeEarly(s)).toBe(false);
    packGuest(s);
    expect(turnAway(s)).toBe(true);
    expect(s).toMatchObject({ closed: true, shortages: 1, sold: 1, elapsed: 2600 });
    expect(packGuest(s)).toBe(0);
  });
  it("같은 난수와 영업시간에 화면 갱신 횟수가 달라도 대기열은 같다", () => {
    const a = open(rng(14), 1, 2, 1),
      b = open(rng(14), 1, 2, 1);
    tick(a, hours);
    for (let i = 0; i < 600; i++) tick(b, 100);
    expect(a.orders).toEqual(b.orders);
    expect(indexOfGuest(a)).toBe(indexOfGuest(b));
    expect(settle(a)).toEqual(settle(b));
  });
  it("동일한 가게에서 날씨·간판에 따라 방문 수 분포가 달라진다", () => {
    const draw = (day: number, tier: number) =>
      Array.from({ length: 300 }, (_, seed) => {
        const s = open(rng(seed + 1), tier, day);
        tick(s, hours);
        return s.orders.length;
      });
    const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;
    const low = draw(3, 0),
      high = draw(3, 4),
      fair = draw(2, 0);
    expect(new Set(low).size).toBeGreaterThan(3);
    expect(mean(low)).toBeGreaterThan(2 * mean(high));
    expect(mean(fair)).toBeGreaterThan(mean(low));
    expect(mean(draw(2, 1))).toBeGreaterThan(mean(draw(2, 3)));
  });
});

it("야시장 도장 조건을 놓쳐도 완판한 팀은 그대로 표시한다", () => {
  const s = open(() => 0, 0, 4);
  s.perfect = 8;
  s.cold = 1;
  expect(challenge(s)).toMatchObject({ done: 8, clean: false, pass: false });
  s.cold = 0;
  expect(challenge(s)).toMatchObject({ done: 8, clean: true, pass: true });
  s.made = 1;
  tick(s, hours);
  expect(challenge(s)).toMatchObject({ done: 8, waste: 1, clean: false, pass: false });
});
