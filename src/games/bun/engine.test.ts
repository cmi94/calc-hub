import { describe, expect, it } from "vitest";
import {
  buy,
  duration,
  gift,
  indexOfGuest,
  initial,
  need,
  net,
  ordersFor,
  phase,
  request,
  settle,
  shift,
  tap,
  tick,
  validShop,
  type Shop,
} from "./engine";

describe("막차 붕어빵", () => {
  it("첫 틀을 뒤집고 익었을 때만 판매하며 한 팀당 한 번 팁을 받는다", () => {
    const day = shift(initial(), 1);
    expect(day.orders[0].count).toBe(2);
    for (let i = 0; i < 2; i++) {
      expect(tap(day, i)).toBe("pour");
      expect(tap(day, i)).toBeUndefined();
      tick(day, 920);
      expect(tap(day, i)).toBe("flip");
      tick(day, 920);
      expect(tap(day, i)).toBe("sale");
    }
    expect(day.tips).toBe(200);
    expect(net(day)).toBe(1600);
    expect(need(day)).toBe(0);
    expect(gift(day, request(day).right)).toBe(true);
    expect(gift(day, request(day).right)).toBeUndefined();
    tick(day, duration(day));
    const next = settle(day);
    expect(next.memories).toEqual([1, 0, 0, 0]);
    expect(next.cash).toBe(1600);
    expect(next.regulars[0]).toBe(1);
    expect(tap(day, 0)).toBeUndefined();
  });
  it("일찍 누르거나 태운 빵으로 이익이나 추억이 생기지 않는다", () => {
    const s = shift(initial(), 1);
    expect(gift(s, request(s).right)).toBeUndefined();
    tap(s, 1);
    tick(s, 2870);
    expect(tap(s, 1)).toBe("miss");
    expect(net(s)).toBe(-300);
    expect(() => settle(s)).toThrow();
    tick(s, duration(s));
    expect(settle(s)).toMatchObject({ cash: 0, day: 2, total: 0 });
  });
  it("틀과 설비는 단계와 잔액을 확인하고 중복 결제를 막는다", () => {
    let p = initial();
    expect(buy(p, -1)).toBe(p);
    p = { ...p, cash: 50000 };
    expect(buy(p, 1)).toBe(p);
    for (let i = 0; i < 4; i++) {
      const before = p;
      p = buy(p, i);
      expect(p.cash).toBeLessThan(before.cash);
      expect(buy(p, i)).toBe(p);
      expect(ordersFor(p, 1)).toHaveLength(4 + i);
      expect(new Set(ordersFor(p, 1).map((o) => o.menu)).size).toBe(1 + i);
      if (i !== 3) p = buy({ ...p, cash: 50000 }, -1);
    }
    expect(buy(p, -1)).toBe(p);
    const s = shift(p, 1);
    expect(s.slot).toHaveLength(4);
    tap(s, 0);
    tick(s, 690);
    expect(phase(s, 0).name).toBe("back");
    tick(s, 690 + 3449);
    expect(phase(s, 0).name).toBe("ready");
    tick(s, 1);
    expect(phase(s, 0).name).toBe("burn");
  });
  it("값을 올리면 수량이 줄고 주문과 다른 맛은 할인한다", () => {
    const p = { ...initial(), level: 1 };
    const s = shift(p, 0);
    expect(s.orders[0].count).toBeGreaterThan(ordersFor(p, 2)[0].count);
    s.selected = 1 - s.selected;
    tap(s, 0);
    tick(s, 950);
    tap(s, 0);
    tick(s, 950);
    expect(tap(s, 0)).toBe("discount");
    expect(s.sold).toBe(0);
    expect(net(s)).toBe(200 - s.cost);
  });
  it("잘못된 저장 기록을 거르고 정당한 장비와 단골 기록은 복원한다", () => {
    expect(validShop(initial())).toBe(true);
    for (const bad of [
      null,
      {},
      { ...initial(), level: 4 },
      { ...initial(), memories: [8, 1, 1, 1] },
      { ...initial(), tools: [3] },
      { ...initial(), day: -1 },
    ])
      expect(validShop(bad as Shop)).toBe(false);
  });
  it("본점에서 하루 5팀을 모두 챙겨야 도장이 남는다", () => {
    for (const teams of [4, 5, 7]) {
      const d = shift({ ...initial(), level: 3, tools: [0, 2, 3] }, 2);
      for (let i = 0; i < teams; i++) {
        expect(indexOfGuest(d)).toBe(i);
        const n = need(d);
        for (let j = 0; j < n; j++) tap(d, j);
        tick(d, 1500);
        for (let j = 0; j < n; j++) tap(d, j);
        expect(need(d)).toBe(0);
        tick(d, d.period - 1500);
      }
      tick(d, duration(d));
      expect(settle(d).stamp).toBe(teams >= 5);
    }
  });
});
