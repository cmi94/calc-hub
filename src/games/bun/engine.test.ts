import { packGuest } from "./engine";
import { describe, expect, it } from "vitest";
import {
  assist,
  clearTray,
  hands,
  sweep,
  buy,
  callNext,
  canMake,
  carried,
  market,
  challenge,
  changeSign,
  fee,
  maxPacks,
  menuCount,
  pack,
  passers,
  price,
  duration,
  indexOfGuest,
  initial,
  lostTeams,
  need,
  net,
  ordersFor,
  phase,
  purchase,
  quoteCart,
  settle,
  shift,
  soldOut,
  standardCart,
  prepareDay,
  startServing,
  tap,
  tick,
  turnAway,
  validShop,
  type Shift,
  type Shop,
} from "./engine";

function stockedShift(shop: Shop, tier: number, festival = false) {
  const s = shift({...shop,cash:100000}, tier, festival);
  expect(purchase(s, shop.level === 0 ? [4,4,0,0,0,0] : standardCart(s))).toBe(true);
  return s;
}

function startCake(s: Shift, i: number) {
  expect(tap(s, i)).toBe("oil");
  expect(tap(s, i)).toBe("pour");
  expect(tap(s, i)).toBe("fill");
}

describe("막차 붕어빵", () => {
  it("익힌 빵을 매대에 올리고 손님을 눌러야 판매하며 한 팀당 한 번 팁을 받는다", () => {
    const day = shift(initial(), 1);
    expect(purchase(day, [1, 1, 0, 0, 0, 0])).toBe(true);
    expect(day.orders[0].count).toBe(2);
    for (let i = 0; i < 2; i++) {
      startCake(day, i);
      expect(tap(day, i)).toBeUndefined();
      tick(day, 920);
      expect(tap(day, i)).toBe("flip");
      tick(day, 920);
      expect(tap(day, i)).toBe("store");
      expect(day.sold).toBe(i);
      expect(packGuest(day)).toBe(1);
    }
    expect(day.tips).toBe(200);
    expect(net(day)).toBe(2200 - 900 - 325);
    expect(need(day)).toBe(0);
    expect(day.hotOrders[0]).toBe(true);
    tick(day, duration(day));
    const next = settle(day);
    expect(next.memories).toEqual([1, 0, 0, 0]);
    expect(next.cash).toBe(5000+975-97);
    expect(next.regulars[0]).toBe(1);
    expect(tap(day, 0)).toBeUndefined();
  });
  it("일찍 누르거나 태운 빵으로 이익이나 추억이 생기지 않는다", () => {
    const s = shift(initial(), 1);
    expect(purchase(s, [1, 1, 0, 0, 0, 0])).toBe(true);
    expect(s.hotOrders[0]).toBe(false);
    startCake(s, 1);
    tick(s, 2870);
    expect(tap(s, 1)).toBe("miss");
    expect(s.cost).toBe(300);
    expect(net(s)).toBe(-1200);
    expect(() => settle(s)).toThrow();
    tick(s, duration(s));
    expect(settle(s)).toMatchObject({ cash: 3800, due: 0, day: 2, total: 0 });
  });
  it("틀과 설비는 단계와 잔액을 확인하고 중복 결제를 막는다", () => {
    let p = initial();
    expect(buy(p, -1)).toBe(p);
    p = { ...p,day:5,cash: 50000,total:5 };
    expect(buy(p, 1)).toBe(p);
    for (let i = 0; i < 4; i++) {
      const before = p;
      p = buy(p, i);
      expect(p.cash).toBeLessThan(before.cash);
      expect(buy(p, i)).toBe(p);
      expect(ordersFor(p, 1)).toHaveLength(4 + i);
      expect(new Set(ordersFor(p, 0).map((o) => o.menu)).size).toBe(menuCount(i));
      if (i !== 3) p = buy({ ...p, cash: 50000 }, -1);
    }
    expect(buy(p, -1)).toBe(p);
    const s = stockedShift(p, 1);
    expect(s.slot).toHaveLength(4);
    startCake(s, 0);
    tick(s, 690);
    expect(phase(s, 0).name).toBe("back");
    tick(s, 690 + 3449);
    expect(phase(s, 0).name).toBe("ready");
    tick(s, 1);
    expect(phase(s, 0).name).toBe("burn");
  });
  it("값을 올리면 수량이 줄고 주문과 다른 맛은 버려도 매출이 없다", () => {
    const p = { ...initial(), day:5, level: 1 };
    const s = stockedShift(p, 0);
    expect(s.orders[0].count).toBeGreaterThan(ordersFor(p, 2)[0].count);
    s.selected = 1 - s.selected;
    startCake(s, 0);
    tick(s, 950);
    tap(s, 0);
    tick(s, 950);
    expect(tap(s, 0)).toBe("store");
    expect(clearTray(s, 0)).toBe(true);
    expect(s.sold).toBe(0);
    expect(s.gross).toBe(0);
    expect(fee(s)).toBe(400);
    expect(net(s)).toBe(0 - s.invoice - fee(s));
  });
  it("잘못된 저장 기록을 거르고 정당한 장비와 단골 기록은 복원한다", () => {
    expect(validShop(initial())).toBe(true);
    for (const bad of [
      null,
      {},
      { ...initial(), day:5, level: 4 },
      { ...initial(), memories: [8, 1, 1, 1] },
      { ...initial(), tools: [3] },
      { ...initial(), day: -1 },
    ])
      expect(validShop(bad as Shop)).toBe(false);
  });
  it("본점에서 하루 5팀을 모두 챙겨야 도장이 남는다", () => {
    for (const teams of [4, 5, 7]) {
      const d = shift({ ...initial(), day:5, cash:100000,level: 3, tools: [0, 2, 3] }, 0);
      expect(purchase(d,[12,6,6,5,4,4])).toBe(true);
      for (let i = 0; i < teams; i++) {
        expect(indexOfGuest(d)).toBe(i);
        d.selected = d.orders[i].menu;
        const n = need(d);
        for (let j = 0; j < n; j++) startCake(d, j);
        tick(d, 1500);
        for (let j = 0; j < n; j++) tap(d, j);
        expect(packGuest(d)).toBe(n);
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
      const open = stockedShift(shop, 0),
        pricey = stockedShift(shop, 4);
      expect(open.supply).toEqual(pricey.supply);
      expect(open.orders.length).toEqual(passers(shop));
      expect(open.orders.length).toBeGreaterThan(pricey.orders.length);
      expect(pricey.orders.length).toBeGreaterThanOrEqual(1);
      startCake(open, 0);
      expect(open.cost).toEqual(market(day).costs[open.selected]);
    }
  });
  it("간판은 새 주문에만 적용하고 반죽 비용과 기존 손님을 보존한다", () => {
    const s = stockedShift(initial(), 1);
    expect([0, 1, 2, 3, 4].map((i) => ordersFor(s.shop, i).length)).toEqual([5, 4, 3, 2, 1]);
    startCake(s, 0);
    tick(s, 920);
    tap(s, 0);
    changeSign(s, 4);
    expect(s.orders).toHaveLength(1);
    expect(s.cost).toBe(300);
    tick(s, 920);
    tap(s, 0);
    expect(packGuest(s)).toBeGreaterThan(0);
    expect(s.gross).toBe(1000);
    changeSign(s, 0);
    expect(s.served).toEqual([1, 0, 0, 0, 0]);
    tick(s, s.period - 1840);
    startCake(s, 1);
    tick(s, 920);
    tap(s, 1);
    tick(s, 920);
    tap(s, 1);
    expect(packGuest(s)).toBeGreaterThan(0);
    expect(s.gross).toBe(1000 + price(0, 0));
    expect(s.cost).toBe(600);
    changeSign(s, 4);
    tick(s, duration(s));
    expect(settle(s).tier).toBe(4);
  });
  it("4일 중 3일 성공한 뒤 다음 대회로 넘어가고 가게와 해금이 남는다", () => {
    let p: Shop = { ...initial(), day:5,cash:100000,level: 3, tools: [0, 2, 3] };
    for (let day = 1; day <= 4; day++) {
      // At full fame the lowest price can attract more orders than 16 bags can fill.
      const s = shift(p, day === 4 ? 1 : 0);
      expect(
        purchase(
          s,
          [16, 7, 6, 4, 2, 2].map((n, i) => Math.max(0, n - Math.floor(s.stock[i] / (i ? 45 : 150)))),
        ),
      ).toBe(true);
      expect(challenge(s).night).toBe(day - 1);
      if (day !== 2) {
        while (!s.closed) {
          s.selected = s.orders[indexOfGuest(s)].menu;
          const n = need(s);
          for (let i = 0; i < n; i++) startCake(s, i);
          tick(s, 1800); // Includes days when the market event slows cooking.
          for (let i = 0; i < n; i++) tap(s, i);
          expect(packGuest(s)).toBeGreaterThan(0);
          tick(s, s.period - 1800);
        }
      } else tick(s, duration(s));
      expect(challenge(s).pass).toBe(day !== 2);
      p = settle(s);
    }
    expect(p).toMatchObject({ day: 9, badges: 1, punches: 0, level: 3 });
    const s = stockedShift(p, 1);
    expect(challenge(s).season).toBe(3);
    startCake(s, 0);
    tick(s, 620);
    expect(phase(s, 0).name).toBe("back");
  });
  it("손님 한 팀만 받아서는 야시장 별과 대회 우승을 얻지 못한다", () => {
    const d = stockedShift({ ...initial(), day: 4, stamp: true, level: 3, tools: [2, 3] }, 4, true);
    for (let j = 0; j < need(d); j++) startCake(d, j);
    tick(d, 1850);
    for (let j = 0; j < 4; j++) if (d.slot[j]) tap(d, j);
    tick(d, duration(d));
    expect(settle(d)).toMatchObject({ badges: 0, star: false });
  });
});

it("빈 틀이어야 다음 손님을 부를 수 있고 남은 반죽을 버리거나 태우지 않는다", () => {
  const s = stockedShift(initial(), 1);
  expect(callNext(s)).toBe(false);
  for (const i of [0, 1, 2]) startCake(s, i);
  tick(s, 930);
  for (const i of [0, 1, 2]) tap(s, i);
  tick(s, 930);
  tap(s, 0);
  tap(s, 1);
  expect(packGuest(s)).toBeGreaterThan(0);
  expect(callNext(s)).toBe(false);
  const next = stockedShift(initial(), 1);
  for (const i of [0, 1]) startCake(next, i);
  tick(next, 930);
  for (const i of [0, 1]) tap(next, i);
  tick(next, 930);
  tap(next, 0);
  tap(next, 1);
  expect(packGuest(next)).toBe(2);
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
    const s = stockedShift(initial(), 1);
    tick(s, 3 * s.period);
    expect(need(s)).toBe(4);
    expect(sweep(s, 0, 2, "empty")).toBe(3);
    expect(sweep(s, 0, 2, "oiled")).toBe(3);
    expect(sweep(s, 0, 2, "fill")).toBe(3);
    expect(assist(s, "oven")).toBe(true);
    expect(assist(s, "oven")).toBe(false);
    expect(hands(s)).toBe(0);
    expect(s.cost).toBe(1200);
    tick(s, 925);
    expect(sweep(s, 2, 0, "flip")).toBe(3);
    tick(s, 925);
    expect(sweep(s, 0, 2, "ready")).toBe(3);
    expect(s.sold).toBe(0);
    expect(packGuest(s)).toBeGreaterThan(0);
    expect(s).toMatchObject({ sold: 4, bundleTips: 200, perfect: 1, made: 4, tips: 400, gross: 4000 });
    expect(callNext(s)).toBe(true);
    expect(assist(s, "oven")).toBe(false);
    expect(sweep(s, 0, 2, "empty")).toBe(0);
  });
  it("첫 화면에서 반죽과 초록 틀을 쓸어도 남는 빵이나 중복 팁이 없다", () => {
    const s = stockedShift(initial(), 1);
    expect(assist(s, "wrap")).toBe(false);
    expect(sweep(s, 2, 0, "empty")).toBe(2);
    expect(sweep(s, 2, 0, "oiled")).toBe(2);
    expect(sweep(s, 2, 0, "fill")).toBe(2);
    expect(assist(s, "oven")).toBe(false);
    tick(s, 950);
    expect(sweep(s, 1, 2, "flip")).toBe(2);
    tick(s, 950);
    expect(sweep(s, 2, 0, "ready")).toBe(2);
    expect(sweep(s, 0, 2, "ready")).toBe(0);
    expect(s.sold).toBe(0);
    expect(packGuest(s)).toBeGreaterThan(0);
    expect(s).toMatchObject({ cost: 600, tips: 300, sold: 2, late: 0, bundleTips: 100 });
  });
  it("매대 일손은 한 주문에서만 적용되고 간판 변경과 다음 주문으로 넘어가도 일손을 복제할 수 없다", () => {
    const s = stockedShift({ ...initial(), day:5, level: 1 }, 1);
    expect(assist(s, "wrap")).toBe(true);
    expect(assist(s, "oven")).toBe(false);
    sweep(s, 0, 2, "empty");
    sweep(s, 0, 2, "oiled");
    sweep(s, 0, 2, "fill");
    tick(s, 930);
    sweep(s, 0, 2, "flip");
    changeSign(s, 0);
    tick(s, 930);
    expect(s.sold).toBe(0);
    expect(packGuest(s)).toBeGreaterThan(0);
    expect(s).toMatchObject({ perfect: 1, sold: 2, bundleTips: 100 });
    expect(hands(s)).toBe(1);
    expect(callNext(s)).toBe(true);
    s.selected = s.orders[indexOfGuest(s)].menu;
    startCake(s, 0);
    tick(s, 930);
    tap(s, 0);
    tick(s, 930);
    expect(phase(s, 0).name).toBe("ready");
    expect(s.sold).toBe(2);
    expect(assist(s, "wrap")).toBe(true);
    expect(packGuest(s)).toBeGreaterThan(0);
    expect(s.sold).toBe(3);
    expect(hands(s)).toBe(0);
  });
  it("야시장에서는 직접 맞춘 맛만 단골이 돕는다", () => {
    const s = stockedShift({ ...initial(), day:5, level: 3, stamp: true, tools: [2, 3] }, 1, true);
    const target = s.selected;
    s.selected = (target + 1) % 4;
    expect(sweep(s, 0, 3, "empty")).toBe(0);
    expect(assist(s, "oven")).toBe(false);
    startCake(s, 2);
    s.selected = target;
    startCake(s, 0);
    expect(assist(s, "wrap")).toBe(true);
    tick(s, 1900);
    expect(s.sold).toBe(0);
    expect(packGuest(s)).toBeGreaterThan(0);
    expect(s.sold).toBe(1);
    expect(s.slot[2]?.menu).not.toBe(target);
    expect(sweep(s, 1, 3, "ready")).toBe(0);
    expect(s.late).toBe(0);
  });
});

describe("영업 전 발주와 납품", () => {
  it("발주 전에는 조리, 일손, 손님 시간과 고정비가 모두 멈춘다", () => {
    const s = shift({ ...initial(), day:5, level: 1 }, 1);
    tick(s, duration(s));
    expect(tap(s, 0)).toBeUndefined();
    expect(sweep(s, 0, 2, "empty")).toBe(0);
    expect(assist(s, "oven")).toBe(false);
    expect(assist(s, "wrap")).toBe(false);
    expect(turnAway(s)).toBe(false);
    expect(s).toMatchObject({ ordered: false, elapsed: 0, made: 0, invoice: 0, closed: false });
    expect(net(s)).toBe(0);
    expect(() => settle(s)).toThrow();
    expect(purchase(s, [1, 0, 1, 0, 0, 0])).toBe(true);
  });

  it("슈크림만 준비하면 첫 손님도 슈크림을 주문한다", () => {
    const s = prepareDay({ ...initial(), day:5, level: 1 }, 0);
    expect(s.orders).toEqual([]);
    changeSign(s, 0);
    expect(s.orders).toEqual([]);
    expect(purchase(s, [1, 0, 1, 0, 0, 0])).toBe(true);
    expect(soldOut(s)).toBe(false);
    expect(startServing(s, () => 0.05)).toBe(true);
    expect(s.orders).toHaveLength(0);
    tick(s, 3500);
    expect(s.orders).toHaveLength(1);
    expect(s.orders[0]).toMatchObject({ menu: 1, count: 3, tier: 0 });
    expect(soldOut(s)).toBe(false);
  });

  it("잘못된 발주로 입고하거나 청구하지 않고 올바른 봉지 수로 다시 주문할 수 있다", () => {
    const s = shift(initial(), 1);
    for (const cart of [
      [1, 1],
      [0, 1, 0, 0, 0, 0],
      [1, 0, 0, 0, 0, 0],
      [1, -1, 0, 0, 0, 0],
      [1.5, 1, 0, 0, 0, 0],
      [1, NaN, 0, 0, 0, 0],
      [1, 1, 0, 1, 0, 0],
      [maxPacks + 1, 1, 0, 0, 0, 0],
    ]) {
      expect(purchase(s, cart)).toBe(false);
      expect(s).toMatchObject({ ordered: false, invoice: 0, stock: [0, 0, 0, 0, 0, 0] });
    }
    expect(purchase(s, [1, 1, 0, 0, 0, 0])).toBe(true);
  });

  it("가게 규모별 기본 발주에서 창고에 남은 봉지는 제외한다", () => {
    const s = shift({ ...initial(), pantry: [300, 45, 0, 0, 0, 0] }, 0);
    expect(s.orders.map((o) => o.count)).toEqual([3, 4, 3, 4, 4]);
    expect(standardCart(s)).toEqual([2, 3, 0, 0, 0, 0]);
    expect(quoteCart(s, standardCart(s))).toBe(2250);
    expect(s.invoice).toBe(0);
    expect(s.stock).toEqual([300, 45, 0, 0, 0, 0]);
  });

  it("이미 보관한 봉지를 포함해 최대치까지만 입고하고 중복 발주를 거부한다", () => {
    const s = shift({ ...initial(),cash:10000, pantry: [150, 45, 0, 0, 0, 0] }, 1);
    expect(purchase(s, [1, maxPacks, 0, 0, 0, 0])).toBe(false);
    const cart = [1, maxPacks - 1, 0, 0, 0, 0];
    expect(purchase(s, cart)).toBe(true);
    cart[0] = 4;
    expect(purchase(s, cart)).toBe(false);
    expect(s.invoice).toBe(maxPacks * 450);
    expect(s.stock).toEqual([300, maxPacks * pack(1), 0, 0, 0, 0]);
    expect(s.shop.pantry).toEqual([150, 45, 0, 0, 0, 0]);
  });

  it("발주 뒤에는 간판을 여러 번 바꿔도 현재 손님과 입고 수량, 매입가는 고정된다", () => {
    const s = shift(initial(), 0);
    expect(purchase(s, [2, 1, 0, 0, 0, 0])).toBe(true);
    for (const tier of [4, 1, 3]) {
      changeSign(s, tier);
      expect(s.orders[0]).toMatchObject({ ticket: 0, tier: 0, count: 3 });
      expect(s.orders.slice(1)).toEqual(ordersFor(s.shop, tier).slice(1));
      expect(s).toMatchObject({ invoice: 1350, stock: [300, 45, 0, 0, 0, 0] });
    }
  });
});

describe("틀에 붓고 속을 넣는 순서", () => {
  it("반죽을 부을 때 50g만 쓰고 나중에 선택한 속과 양을 담는 순간부터 익는다", () => {
    const s = shift({ ...initial(), day:5, level: 1 }, 1);
    expect(purchase(s, [1, 1, 1, 0, 0, 0])).toBe(true);
    expect(s.selected).toBe(1);
    expect(tap(s, 0)).toBe("oil");
    expect(tap(s, 0)).toBe("pour");
    expect(s).toMatchObject({ stock: [100, 45, 45, 0, 0, 0], cost: 130, made: 1 });
    tick(s, 1100);
    expect(phase(s, 0).name).toBe("fill");
    s.selected = 0;
    s.portion = 20;
    expect(tap(s, 0)).toBe("fill");
    expect(s.slot[0]).toMatchObject({ menu: 0, grams: 20, start: 1100 });
    expect(s).toMatchObject({ stock: [100, 25, 45, 0, 0, 0], cost: 250, made: 1 });
    tick(s, 919);
    expect(phase(s, 0).name).toBe("front");
    tick(s, 1);
    expect(phase(s, 0).name).toBe("flip");
  });

  it("비어 있는 슈크림 통을 눌러도 반죽은 남고 팥으로 바꿔 채울 수 있다", () => {
    const s = shift({ ...initial(), day:5, level: 1 }, 1);
    expect(purchase(s, [1, 1, 0, 0, 0, 0])).toBe(true);
    expect(tap(s, 0)).toBe("oil");
    expect(tap(s, 0)).toBe("pour");
    expect(tap(s, 0)).toBeUndefined();
    expect(phase(s, 0).name).toBe("fill");
    s.selected = 0;
    expect(tap(s, 0)).toBe("fill");
    expect(s.stock).toEqual([100, 30, 0, 0, 0, 0]);
    expect(s.cost).toBe(220);
  });

  it("속을 못 담은 반죽은 자동으로 뒤집히지 않고 3.6초가 되면 반죽만 잃는다", () => {
    const s = shift({ ...initial(), day:5, level: 3, tools: [3] }, 1);
    expect(purchase(s, [1, 0, 0, 0, 1, 0])).toBe(true);
    expect(tap(s, 0)).toBe("oil");
    expect(tap(s, 0)).toBe("pour");
    tick(s, 3599);
    expect(phase(s, 0).name).toBe("fill");
    tick(s, 1);
    expect(tap(s, 0)).toBe("miss");
    expect(s).toMatchObject({ burns: 1, cost: 130, stock: [100, 0, 0, 0, 45, 0] });
  });

  it("10g 남았을 때 큰 스푼을 거절하고 작은 스푼으로 마지막 한 마리를 채운다", () => {
    const s = shift(initial(), 0);
    expect(purchase(s, [1, 1, 0, 0, 0, 0])).toBe(true);
    expect(sweep(s, 0, 2, "empty")).toBe(3);
    expect(sweep(s, 0, 2, "oiled")).toBe(3);
    s.portion = 20;
    expect(tap(s, 0)).toBe("fill");
    s.portion = 15;
    expect(tap(s, 1)).toBe("fill");
    expect(tap(s, 2)).toBeUndefined();
    expect(s.stock.slice(0, 2)).toEqual([0, 10]);
    s.portion = 10;
    expect(tap(s, 2)).toBe("fill");
    expect(s.stock.slice(0, 2)).toEqual([0, 0]);
    expect(s.cost).toBe(900);
    expect(soldOut(s)).toBe(false);
  });

  it("남은 5g으로는 새 반죽을 붓거나 일손을 써서 빵을 만들지 못한다", () => {
    const s = shift(initial(), 0);
    expect(purchase(s, [1, 1, 0, 0, 0, 0])).toBe(true);
    s.portion = 20;
    expect(sweep(s, 0, 1, "empty")).toBe(2);
    expect(sweep(s, 0, 1, "oiled")).toBe(2);
    expect(sweep(s, 0, 1, "fill")).toBe(2);
    s.portion = 10;
    expect(tap(s, 2)).toBeUndefined();
    expect(assist(s, "oven")).toBe(false);
    expect(hands(s)).toBe(1);
    expect(s.stock.slice(0, 2)).toEqual([50, 5]);
    expect(soldOut(s)).toBe(false);
    tick(s, 920);
    expect(sweep(s, 0, 1, "flip")).toBe(2);
    tick(s, 920);
    expect(sweep(s, 0, 1, "ready")).toBe(2);
    expect(packGuest(s)).toBeGreaterThan(0);
    expect(need(s)).toBe(1);
    expect(soldOut(s)).toBe(true);
  });

  it("주문이 넘어가도 직접 고른 맛을 보존하고 다른 맛은 쓸기로 섞지 않는다", () => {
    const s = shift({ ...initial(), day:5, level: 1 }, 1);
    expect(purchase(s, [1, 1, 1, 0, 0, 0])).toBe(true);
    tick(s, s.period);
    expect(s.orders[indexOfGuest(s)].menu).toBe(0);
    expect(s.selected).toBe(1);
    expect(sweep(s, 0, 2, "empty")).toBe(0);
    s.selected = 0;
    expect(sweep(s, 0, 2, "empty")).toBe(3);
    expect(sweep(s, 0, 2, "oiled")).toBe(3);
    s.selected = 1;
    expect(sweep(s, 0, 2, "fill")).toBe(0);
    expect(s.stock.slice(0, 3)).toEqual([0, 45, 45]);
    expect(turnAway(s)).toBe(false);
    s.selected = 0;
    expect(sweep(s, 0, 2, "fill")).toBe(3);
  });
});

describe("맛과 양에 따른 손님 반응", () => {
  it("10g을 원한 손님은 직접 굽든 일손을 쓰든 마리마다 팁을 주고 박한 양으로 세지 않는다", () => {
    const s = shift({ ...initial(), fame: 1 }, 0);
    expect(purchase(s, [1, 1, 0, 0, 0, 0])).toBe(true);
    tick(s, 2 * s.period);
    expect(s.orders[2]).toMatchObject({ prefer: 10, count: 3 });
    s.portion = 10;
    expect(assist(s, "oven")).toBe(true);
    expect(s.sold).toBe(0);
    expect(packGuest(s)).toBeGreaterThan(0);
    expect(s).toMatchObject({ matches: 1, thin: 0, cost: 250, tips: 150, stock: [100, 35, 0, 0, 0, 0] });
    expect(sweep(s, 0, 1, "empty")).toBe(2);
    expect(sweep(s, 0, 1, "oiled")).toBe(2);
    expect(sweep(s, 0, 1, "fill")).toBe(2);
    s.portion = 15;
    tick(s, 920);
    expect(sweep(s, 0, 1, "flip")).toBe(2);
    tick(s, 920);
    expect(sweep(s, 0, 1, "ready")).toBe(2);
    expect(packGuest(s)).toBeGreaterThan(0);
    expect(s).toMatchObject({ matches: 3, thin: 0, tips: 3 * 150 + 200 + 100, stock: [0, 15, 0, 0, 0, 0] });
    tick(s, duration(s));
    // 세 번 취향을 맞춰, 완판한 팀이 절반 미만일 때 떨어지는 평판 한 칸을 회복한다.
    expect(settle(s).fame).toBe(1);
  });

  it("나래가 매대에 올려도 담을 때의 20g으로 팁을 받으며 현재 스푼은 판정에 영향을 주지 않는다", () => {
    const s = shift({ ...initial(), day:13, level: 1 }, 1);
    expect(purchase(s, [1, 0, 1, 0, 0, 0])).toBe(true);
    // 가격 때문에 지나간 손님이 있어 대기열의 다섯 번째 팀이 5번 표를 가진다.
    tick(s, 4 * s.period);
    expect(s.orders[indexOfGuest(s)]).toMatchObject({ ticket: 5, prefer: 20, menu: 1 });
    s.portion = 20;
    expect(tap(s, 0)).toBe("oil");
    expect(tap(s, 0)).toBe("pour");
    expect(tap(s, 0)).toBe("fill");
    expect(assist(s, "wrap")).toBe(true);
    s.portion = 10;
    tick(s, 920);
    expect(tap(s, 0)).toBe("flip");
    tick(s, 920);
    expect(s.sold).toBe(0);
    expect(packGuest(s)).toBeGreaterThan(0);
    expect(s).toMatchObject({ matches: 1, thin: 0, sold: 1, tips: 150, stock: [100, 0, 25, 0, 0, 0] });
  });

  it("기본량을 기대한 손님에게 두 번 적게 담으면 같은 판매량이라도 평판이 더 떨어진다", () => {
    for (const grams of [10, 15]) {
      const s = shift({ ...initial(), fame: 3 }, 1);
      expect(purchase(s, [1, 1, 0, 0, 0, 0])).toBe(true);
      expect(s.orders[0].prefer).toBe(15);
      s.portion = grams;
      expect(sweep(s, 0, 1, "empty")).toBe(2);
      expect(sweep(s, 0, 1, "oiled")).toBe(2);
      expect(sweep(s, 0, 1, "fill")).toBe(2);
      tick(s, 920);
      expect(sweep(s, 0, 1, "flip")).toBe(2);
      tick(s, 920);
      expect(sweep(s, 0, 1, "ready")).toBe(2);
      expect(packGuest(s)).toBeGreaterThan(0);
      expect(s).toMatchObject({ matches: 0, thin: grams === 10 ? 2 : 0, sold: 2, tips: 300 });
      tick(s, duration(s));
      expect(settle(s).fame).toBe(grams === 10 ? 1 : 2);
    }
  });

  it("기차역에서는 치즈를 발주할 수 없고 본점 시식회에는 다섯 맛이 모두 필요하다", () => {
    const station = shift({ ...initial(), day:5, level: 2 }, 0);
    expect(purchase(station, [1, 1, 0, 0, 1, 0])).toBe(false);
    const main = shift({ ...initial(), day: 7, level: 3 }, 0);
    expect(challenge(main)).toMatchObject({ target: 5, maximum: 5, done: 0 });
    expect(main.orders[0].menu).toBe(4);
    expect(purchase(main, [1, 0, 0, 0, 0, 1])).toBe(true);
  });

  it("피자 속으로 손님을 받아 해당 재료만 소진하고 간판에 약속한 추가금을 받는다", () => {
    const s = shift({ ...initial(), day:6, level: 3 }, 1);
    expect(purchase(s, [1, 0, 0, 0, 0, 1])).toBe(true);
    expect(s.invoice).toBe(2640);
    expect(turnAway(s)).toBe(true);
    expect(s.orders[indexOfGuest(s)].menu).toBe(4);
    s.selected = 4;
    expect(tap(s, 0)).toBe("oil");
    expect(tap(s, 0)).toBe("pour");
    expect(tap(s, 0)).toBe("fill");
    changeSign(s, 4);
    tick(s, 920);
    expect(tap(s, 0)).toBe("flip");
    tick(s, 920);
    expect(tap(s, 0)).toBe("store");
    expect(packGuest(s)).toBe(1);
    expect(s).toMatchObject({ cost: 880, stock: [100, 0, 0, 0, 0, 30], sold: 1, gross: 1700 });
  });
});

describe("속을 적게 담은 다음 날의 손님", () => {
  it("세 마리마다 한 팀씩 줄고 아무리 많이 팔아도 세 팀을 넘지 않는다", () => {
    const s = shift(initial(), 0);
    for (const [thin, away] of [
      [0, 0],
      [2, 0],
      [3, 1],
      [5, 1],
      [6, 2],
      [8, 2],
      [9, 3],
      [12, 3],
    ]) {
      expect(lostTeams({ ...s, thin })).toBe(away);
    }
  });

  it("진우가 적게 담은 세 번째 빵도 집계하고 손님이 10g으로 주문한 세 마리는 제외한다", () => {
    const s = shift(initial(), 0);
    expect(purchase(s, [2, 2, 0, 0, 0, 0])).toBe(true);
    s.portion = 10;
    expect(sweep(s, 0, 1, "empty")).toBe(2);
    expect(sweep(s, 0, 1, "oiled")).toBe(2);
    expect(sweep(s, 0, 1, "fill")).toBe(2);
    tick(s, 920);
    expect(sweep(s, 0, 1, "flip")).toBe(2);
    tick(s, 920);
    expect(sweep(s, 0, 1, "ready")).toBe(2);
    expect(packGuest(s)).toBeGreaterThan(0);
    expect(lostTeams(s)).toBe(0);
    expect(assist(s, "oven")).toBe(true);
    expect(packGuest(s)).toBeGreaterThan(0);
    expect(lostTeams(s)).toBe(1);
    tick(s, 2 * s.period - s.elapsed);
    expect(s.orders[2].prefer).toBe(10);
    expect(sweep(s, 0, 2, "empty")).toBe(3);
    expect(sweep(s, 0, 2, "oiled")).toBe(3);
    expect(sweep(s, 0, 2, "fill")).toBe(3);
    tick(s, 920);
    expect(sweep(s, 0, 2, "flip")).toBe(3);
    tick(s, 920);
    expect(sweep(s, 0, 2, "ready")).toBe(3);
    expect(packGuest(s)).toBeGreaterThan(0);
    expect(s).toMatchObject({ thin: 3, matches: 3, sold: 6 });
    expect(s.orders).toHaveLength(5);
    tick(s, duration(s));
    expect(settle(s).away).toBe(1);
  });

  it("평판이 최고인 본점에서 다 팔아도 10g만 담으면 다음 날 손님이 세 팀 줄어든다", () => {
    const shop = { ...initial(), day:5,cash:100000,level: 3, fame: 4, tools: [2, 3] };
    for (const alwaysThin of [false, true]) {
      const s = shift(shop, 0);
      expect(purchase(s, [14, 7, 5, 4, 2, 2])).toBe(true);
      for (const order of s.orders) {
        s.selected = order.menu;
        s.portion = alwaysThin ? 10 : order.prefer;
        expect(sweep(s, 0, 3, "empty")).toBe(order.count);
        expect(sweep(s, 0, 3, "oiled")).toBe(order.count);
        expect(sweep(s, 0, 3, "fill")).toBe(order.count);
        tick(s, 1840);
        expect(sweep(s, 0, 3, "ready")).toBe(order.count);
        expect(packGuest(s)).toBeGreaterThan(0);
        expect(callNext(s)).toBe(true);
      }
      expect(s.perfect).toBe(s.orders.length);
      const next = settle(s);
      expect(next).toMatchObject({ day: 6, fame: 4, away: alwaysThin ? 3 : 0 });
      expect(next.satisfaction).toBe(97);
      expect(passers({ ...next, satisfaction: 70 })).toBe(alwaysThin ? 7 : 10);
      expect(passers(next)).toBe(alwaysThin ? 8 : 12);
      expect(ordersFor(next, 0)).toHaveLength(alwaysThin ? 8 : 12);
    }
  });

  it("줄어든 손님 수는 하루만 적용하고 보통 양으로 장사한 뒤에는 원래 수로 돌아온다", () => {
    const s = shift({ ...initial(), away: 3 }, 0);
    expect(s.orders).toHaveLength(2);
    expect(purchase(s, [1, 1, 0, 0, 0, 0])).toBe(true);
    expect(assist(s, "oven")).toBe(true);
    tick(s, duration(s));
    const next = settle(s);
    expect(next.away).toBe(0);
    expect(passers(next)).toBe(passers({ ...initial(), day: 2 }));
  });

  it("이탈 기록이 없는 옛 저장과 0~3팀만 허용하며 음수, 소수와 초과 수량을 거른다", () => {
    expect(validShop({ ...initial(), away: undefined })).toBe(true);
    for (const away of [0, 1, 2, 3]) expect(validShop({ ...initial(), away })).toBe(true);
    for (const away of [-1, 1.5, 4, NaN, Infinity]) expect(validShop({ ...initial(), away })).toBe(false);
  });
});

describe("품절, 마감과 다음 날 장부", () => {
  it("정가로 여러 마리를 산 팀은 한 봉지, 버린 빵에는 봉투를 쓰지 않는다", () => {
    const s = shift({ ...initial(), day:5, level: 1 }, 1);
    expect(purchase(s, [2, 1, 1, 0, 0, 0])).toBe(true);
    expect(fee(s)).toBe(400);
    expect(sweep(s, 0, 1, "empty")).toBe(2);
    expect(sweep(s, 0, 1, "oiled")).toBe(2);
    expect(sweep(s, 0, 1, "fill")).toBe(2);
    s.selected = 0;
    expect(tap(s, 2)).toBe("oil");
    expect(tap(s, 2)).toBe("pour");
    expect(tap(s, 2)).toBe("fill");
    tick(s, 920);
    expect(sweep(s, 0, 2, "flip")).toBe(3);
    tick(s, 920);
    expect(tap(s, 2)).toBe("store");
    expect(clearTray(s, 0)).toBe(true);
    expect(fee(s)).toBe(400);
    expect(tap(s, 0)).toBe("store");
    expect(packGuest(s)).toBe(1);
    expect(fee(s)).toBe(425);
    expect(tap(s, 1)).toBe("store");
    expect(packGuest(s)).toBe(1);
    expect(fee(s)).toBe(425);
    expect(callNext(s)).toBe(true);
    expect(assist(s, "oven")).toBe(true);
    expect(packGuest(s)).toBeGreaterThan(0);
    expect(fee(s)).toBe(450);
  });

  it("시간이 지나 놓친 손님 중 재료가 없는 맛을 원한 팀만 품절로 센다", () => {
    const s = shift({ ...initial(), day:13, level: 1 }, 1);
    expect(purchase(s, [1, 1, 0, 0, 0, 0])).toBe(true);
    expect(s.orders.map((o) => o.menu)).toEqual([1, 0, 1, 0, 1]);
    expect(s.shortages).toBe(0);
    tick(s, 3 * s.period);
    expect(s.shortages).toBe(2);
    tick(s, duration(s));
    expect(s.shortages).toBe(3);
    tick(s, duration(s));
    expect(s.shortages).toBe(3);
  });

  it("여러 팀이 한 번에 지나가도 팀마다 떠날 때 빵이 남아 있었는지 따로 판단한다", () => {
    for (const skipToClose of [false, true]) {
      const s = shift(initial(), 0);
      expect(purchase(s, [1, 1, 0, 0, 0, 0])).toBe(true);
      tick(s, s.period - 1000);
      expect(sweep(s, 0, 2, "empty")).toBe(3);
      expect(sweep(s, 0, 2, "oiled")).toBe(3);
      expect(sweep(s, 0, 2, "fill")).toBe(3);
      if (skipToClose) tick(s, duration(s));
      else {
        tick(s, 1000);
        expect(s.shortages).toBe(0);
        tick(s, 1870);
        expect(turnAway(s)).toBe(true);
      }
      expect(s.closed).toBe(true);
      expect(s.shortages).toBe(s.orders.length - 1);
    }
  });

  it("마지막 재료로 주문을 채웠을 때 완판한 팀과 간판값을 보고 지나간 팀은 품절에서 뺀다", () => {
    const s = shift(initial(), 0);
    expect(purchase(s, [1, 1, 0, 0, 0, 0])).toBe(true);
    expect(sweep(s, 0, 2, "empty")).toBe(3);
    expect(sweep(s, 0, 2, "oiled")).toBe(3);
    expect(sweep(s, 0, 2, "fill")).toBe(3);
    tick(s, 920);
    expect(sweep(s, 0, 2, "flip")).toBe(3);
    tick(s, 920);
    expect(sweep(s, 0, 2, "ready")).toBe(3);
    expect(packGuest(s)).toBeGreaterThan(0);
    changeSign(s, 2);
    expect(s.orders).toHaveLength(3);
    expect(callNext(s)).toBe(true);
    expect(s.shortages).toBe(0);
    expect(turnAway(s)).toBe(true);
    expect(s).toMatchObject({ shortages: 2, perfect: 1, closed: true });
  });

  it("품절 손님을 보내도 다음 손님용으로 굽던 빵이 더 익거나 타지 않는다", () => {
    const s = shift({ ...initial(), day:5, level: 1 }, 1);
    expect(purchase(s, [1, 1, 0, 0, 0, 0])).toBe(true);
    expect(soldOut(s)).toBe(true);
    s.selected = 0;
    expect(tap(s, 0)).toBe("oil");
    expect(tap(s, 0)).toBe("pour");
    expect(tap(s, 0)).toBe("fill");
    tick(s, 820);
    const before = phase(s, 0);
    expect(turnAway(s)).toBe(true);
    expect(indexOfGuest(s)).toBe(1);
    expect(s.shortages).toBe(1);
    expect(phase(s, 0)).toEqual(before);
    expect(soldOut(s)).toBe(false);
    expect(turnAway(s)).toBe(false);
    expect(s.shortages).toBe(1);
    tick(s, 100);
    expect(tap(s, 0)).toBe("flip");
    tick(s, 920);
    expect(tap(s, 0)).toBe("store");
    expect(packGuest(s)).toBe(1);
    expect(s.served.slice(0, 2)).toEqual([0, 1]);
  });

  it("재료를 다 썼어도 틀에 한 마리가 남으면 기다리고 전부 탄 뒤에는 조기 마감한다", () => {
    const s = shift(initial(), 0);
    expect(purchase(s, [1, 1, 0, 0, 0, 0])).toBe(true);
    expect(sweep(s, 0, 2, "empty")).toBe(3);
    expect(sweep(s, 0, 2, "oiled")).toBe(3);
    expect(sweep(s, 0, 2, "fill")).toBe(3);
    expect(s.stock).toEqual([0, 0, 0, 0, 0, 0]);
    tick(s, 2869);
    expect(canMake(s, 0)).toBe(true);
    expect(turnAway(s)).toBe(false);
    tick(s, 1);
    expect(canMake(s, 0)).toBe(false);
    expect(turnAway(s)).toBe(true);
    expect(s.closed).toBe(true);
    expect(turnAway(s)).toBe(false);
    expect(s.shortages).toBe(s.orders.length);
    expect(settle(s)).toMatchObject({ cash: 3800, due: 0, total: 0 });
  });

  it("남은 반죽과 속에서 각각 뜯지 않은 봉지만 보관하고 미사용 재료도 매입일에 결제한다", () => {
    const s = shift(initial(), 1);
    expect(purchase(s, [2, 2, 0, 0, 0, 0])).toBe(true);
    expect(net(s)).toBe(-2100);
    expect(tap(s, 0)).toBe("oil");
    expect(tap(s, 0)).toBe("pour");
    expect(carried(s)).toEqual([150, 90, 0, 0, 0, 0]);
    s.portion = 20;
    expect(tap(s, 0)).toBe("fill");
    expect(s).toMatchObject({ stock: [250, 70, 0, 0, 0, 0], cost: 350, invoice: 1800 });
    expect(net(s)).toBe(-2100);
    tick(s, duration(s));
    const shop = settle(s);
    expect(shop).toMatchObject({ pantry: [150, 45, 0, 0, 0, 0], cash: 2900, due: 0 });
    expect(validShop(shop)).toBe(true);
    expect(s.shop.pantry).toBeUndefined();
  });

  it("비싸진 날에도 어제 산 봉지만 쓰면 추가 매입 없이 외상을 갚고 차액만 남긴다", () => {
    const s = shift({ ...initial(), day: 2,cash:0, due: 2100, pantry: [150, 45, 0, 0, 0, 0] }, 4);
    expect(s.supply.costs[0]).toBe(600);
    expect(standardCart(s)).toEqual([4, 2, 2, 0, 0, 0]);
    expect(purchase(s, [0, 0, 0, 0, 0, 0])).toBe(true);
    for (const i of [0, 1]) {
      expect(tap(s, i)).toBe("oil");
      expect(tap(s, i)).toBe("pour");
      expect(tap(s, i)).toBe("fill");
    }
    tick(s, 920);
    for (const i of [0, 1]) expect(tap(s, i)).toBe("flip");
    tick(s, 920);
    for (const i of [0, 1]) {
      expect(tap(s, i)).toBe("store");
      expect(packGuest(s)).toBe(1);
    }
    expect(s).toMatchObject({ invoice: 0, gross: 3200, tips: 200 });
    expect(net(s)).toBe(3075);
    tick(s, duration(s));
    expect(settle(s)).toMatchObject({ day: 3, due: 0, cash: 975-307, pantry: [0, 0, 0, 0, 0, 0] });
  });

  it("외상과 재고가 없던 예전 저장은 읽고 개봉분, 초과 수량, 잠긴 맛과 잘못된 외상은 거른다", () => {
    expect(validShop(initial())).toBe(true);
    expect(validShop({ ...initial(), due: 50, pantry: [150, 45, 0, 0, 0, 0] })).toBe(true);
    for (const pantry of [
      [150, 45],
      [100, 45, 0, 0, 0, 0],
      [150, 44, 0, 0, 0, 0],
      [150, 45, 0, 0, 45, 0],
      [(maxPacks + 1) * 150, 0, 0, 0, 0, 0],
    ]) {
      expect(validShop({ ...initial(), pantry })).toBe(false);
    }
    for (const due of [-1, NaN, 0.5, Infinity]) expect(validShop({ ...initial(), due })).toBe(false);
  });
});
