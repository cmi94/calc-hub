import { describe, expect, it } from "vitest";
import {
  assist,
  hands,
  sweep,
  buy,
  callNext,
  market,
  challenge,
  changeSign,
  passers,
  price,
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
      const d = shift({ ...initial(), level: 3, tools: [0, 2, 3] }, 0);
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

describe("도매시장과 겨울장", () => {
  it("납품은 하루 동안 고정되고 영업일과 재료에 따라 달라진다", () => {
    expect(market(1).costs[0]).toEqual(300);
    expect(market(2).costs[0]).toEqual(600);
    expect(market(2).costs[1]).toBeLessThan(market(2).costs[0]);
    for (let day = 1; day <= 100; day++) {
      const shop = { ...initial(), day, level: day % 4 };
      const open = shift(shop, 0),
        pricey = shift(shop, 4);
      expect(open.supply).toEqual(pricey.supply);
      expect(open.orders.length).toEqual(passers(shop));
      expect(open.orders.length).toBeGreaterThan(pricey.orders.length);
      expect(pricey.orders.length).toBeGreaterThanOrEqual(1);
      tap(open, 0);
      expect(open.cost).toEqual(market(day).costs[open.selected]);
    }
  });
  it("간판은 새 주문에만 적용하고 반죽 비용과 기존 손님을 보존한다", () => {
    const s = shift(initial(), 1);
    expect([0, 1, 2, 3, 4].map((i) => ordersFor(s.shop, i).length)).toEqual([5, 4, 3, 2, 1]);
    tap(s, 0);
    tick(s, 920);
    tap(s, 0);
    changeSign(s, 4);
    expect(s.orders).toHaveLength(1);
    expect(s.cost).toBe(300);
    tick(s, 920);
    tap(s, 0);
    expect(s.gross).toBe(1000);
    changeSign(s, 0);
    expect(s.served).toEqual([1, 0, 0, 0, 0]);
    tick(s, 5200 - 1840);
    tap(s, 1);
    tick(s, 920);
    tap(s, 1);
    tick(s, 920);
    tap(s, 1);
    expect(s.gross).toBe(1000 + price(0, 0));
    expect(s.cost).toBe(600);
    changeSign(s, 4);
    tick(s, duration(s));
    expect(settle(s).tier).toBe(4);
  });
  it("4일 중 3일 성공한 뒤 다음 대회로 넘어가고 가게와 해금이 남는다", () => {
    let p: Shop = { ...initial(), level: 3, tools: [0, 2, 3] };
    for (let day = 1; day <= 4; day++) {
      const s = shift(p, 0);
      expect(challenge(s).night).toBe(day - 1);
      if (day !== 2) {
        while (!s.closed) {
          const n = need(s);
          for (let i = 0; i < n; i++) tap(s, i);
          tick(s, 1400);
          for (let i = 0; i < n; i++) tap(s, i);
          tick(s, s.period - 1400);
        }
      } else tick(s, duration(s));
      expect(challenge(s).pass).toBe(day !== 2);
      p = settle(s);
    }
    expect(p).toMatchObject({ day: 5, badges: 1, punches: 0, level: 3 });
    const s = shift(p, 1);
    expect(challenge(s).season).toBe(2);
    tap(s, 0);
    tick(s, 620);
    expect(phase(s, 0).name).toBe("back");
  });
  it("손님 한 팀만 받아서는 야시장 별과 대회 우승을 얻지 못한다", () => {
    const d = shift({ ...initial(), day: 4, stamp: true, level: 3, tools: [2, 3] }, 4, true);
    for (let j = 0; j < need(d); j++) tap(d, j);
    tick(d, 1850);
    for (let j = 0; j < 4; j++) if (d.slot[j]) tap(d, j);
    tick(d, duration(d));
    expect(settle(d)).toMatchObject({ badges: 0, star: false });
  });
});

it("빈 틀이어야 다음 손님을 부를 수 있고 남은 반죽을 버리거나 태우지 않는다", () => {
  const s = shift(initial(), 1);
  expect(callNext(s)).toBe(false);
  for (const i of [0, 1, 2]) tap(s, i);
  tick(s, 930);
  for (const i of [0, 1, 2]) tap(s, i);
  tick(s, 930);
  tap(s, 0);
  tap(s, 1);
  expect(callNext(s)).toBe(false);
  const next = shift(initial(), 1);
  for (const i of [0, 1]) tap(next, i);
  tick(next, 930);
  for (const i of [0, 1]) tap(next, i);
  tick(next, 930);
  tap(next, 0);
  tap(next, 1);
  expect(callNext(next)).toBe(true);
  expect(indexOfGuest(next)).toBe(1);
  expect(next.burns).toBe(0);
});
it("가격 때문에 도달 못 하는 목표를 알리고 회차마다 과제를 교체한다", () => {
  const p = initial();
  const premium = challenge(shift(p, 4));
  expect(premium.maximum).toBeLessThan(premium.target);
  expect(challenge(shift(p, 0)).maximum).toBeGreaterThanOrEqual(premium.target);
  expect(challenge(shift({ ...p, day: 5 }, 1)).title).not.toBe(premium.title);
  expect(challenge(shift({ ...p, day: 7, level: 2 }, 1)).target).toBe(3);
});

describe("바쁜 시간의 일손과 쓸기", () => {
  it("진우는 네 마리 중 부족한 한 마리만 재료비를 내고 굽는다", () => {
    const s = shift(initial(), 1);
    tick(s, 3 * s.period);
    expect(need(s)).toBe(4);
    expect(sweep(s, 0, 2, "empty")).toBe(3);
    expect(assist(s, "oven")).toBe(true);
    expect(assist(s, "oven")).toBe(false);
    expect(hands(s)).toBe(0);
    expect(s.cost).toBe(1200);
    tick(s, 925);
    expect(sweep(s, 2, 0, "flip")).toBe(3);
    tick(s, 925);
    expect(sweep(s, 0, 2, "ready")).toBe(3);
    expect(s).toMatchObject({ sold: 4, bundleTips: 150, perfect: 1, made: 4, tips: 350, gross: 4000 });
    expect(callNext(s)).toBe(true);
    expect(assist(s, "oven")).toBe(false);
    expect(sweep(s, 0, 2, "empty")).toBe(0);
  });
  it("첫 화면에서 반죽과 초록 틀을 쓸어도 남는 빵이나 중복 팁이 없다", () => {
    const s = shift(initial(), 1);
    expect(assist(s, "wrap")).toBe(false);
    expect(sweep(s, 2, 0, "empty")).toBe(2);
    expect(assist(s, "oven")).toBe(false);
    tick(s, 950);
    expect(sweep(s, 1, 2, "flip")).toBe(2);
    tick(s, 950);
    expect(sweep(s, 2, 0, "ready")).toBe(2);
    expect(sweep(s, 0, 2, "ready")).toBe(0);
    expect(s).toMatchObject({ cost: 600, tips: 300, sold: 2, late: 0, bundleTips: 100 });
  });
  it("포장은 한 주문에서만 적용되고 간판 변경과 다음 주문으로 넘어가도 일손을 복제할 수 없다", () => {
    const s = shift({ ...initial(), level: 1 }, 1);
    expect(assist(s, "wrap")).toBe(true);
    expect(assist(s, "oven")).toBe(false);
    sweep(s, 0, 2, "empty");
    tick(s, 930);
    sweep(s, 0, 2, "flip");
    changeSign(s, 0);
    tick(s, 930);
    expect(s).toMatchObject({ perfect: 1, sold: 2, bundleTips: 0 });
    expect(hands(s)).toBe(1);
    expect(callNext(s)).toBe(true);
    tap(s, 0);
    tick(s, 930);
    tap(s, 0);
    tick(s, 930);
    expect(phase(s, 0).name).toBe("ready");
    expect(s.sold).toBe(2);
    expect(assist(s, "wrap")).toBe(true);
    expect(s.sold).toBe(3);
    expect(hands(s)).toBe(0);
  });
  it("야시장에서는 직접 맞춘 맛만 단골이 돕는다", () => {
    const s = shift({ ...initial(), level: 3, stamp: true, tools: [2, 3] }, 1, true);
    const target = s.selected;
    s.selected = (target + 1) % 4;
    expect(sweep(s, 0, 3, "empty")).toBe(0);
    expect(assist(s, "oven")).toBe(false);
    tap(s, 2);
    s.selected = target;
    tap(s, 0);
    expect(assist(s, "wrap")).toBe(true);
    tick(s, 1900);
    expect(s.sold).toBe(1);
    expect(s.slot[2]?.menu).not.toBe(target);
    expect(sweep(s, 1, 3, "ready")).toBe(0);
    expect(s.late).toBe(0);
  });
});
