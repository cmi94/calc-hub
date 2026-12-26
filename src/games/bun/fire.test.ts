import { expect, it } from "vitest";
import * as e from "./engine";

function ready(day = 1) {
  const s = e.prepareDay({ ...e.initial(), day, cash: 100000 });
  expect(e.purchase(s, [5, 5, 0, 0, 0, 0])).toBe(true);
  return s;
}

it("팥 → 슈크림 → 피자 순서로 입고, 같은 가게에서 열리고 이전해도 앞당기지 않는다", () => {
  for (const level of [0, 1, 2, 3]) {
    for (const day of [1, 2, 3]) {
      const shop = { ...e.initial(), level, day, cash: 100000 };
      const s = e.prepareDay(shop);
      const cart = e.standardCart(s);
      expect(e.purchase(s, cart)).toBe(true);
      expect(e.startServing(s)).toBe(true);
      const menu = s.street!.offerings;
      expect(menu.includes(0)).toBe(true);
      expect(menu.includes(1)).toBe(day >= 2);
      expect(menu.includes(4)).toBe(day >= 3);
      if (day === 1) expect(menu).toEqual([0]);
      expect(e.purchase(e.prepareDay(shop), [1, 0, 1, 0, 0, 0])).toBe(day >= 2);
      expect(e.purchase(e.prepareDay(shop), [1, 0, 0, 0, 0, 1])).toBe(day >= 3);
    }
  }
});

it("구버전에서 사 둔 피자 속은 이튿날 보관했다가 셋째 날에만 사용한다", () => {
  const shop = { ...e.initial(), day: 2, pantry: [0, 0, 0, 0, 0, 45] };
  expect(e.validShop(shop)).toBe(true);
  const s = e.prepareDay(shop);
  expect(s.stock[5]).toBe(0);
  expect(e.purchase(s, [1, 0, 0, 0, 0, 0])).toBe(false);
  expect(e.purchase(s, [1, 1, 0, 0, 0, 0])).toBe(true);
  e.startServing(s);
  expect(s.street?.offerings).toEqual([0]);
  e.tick(s, e.hours);
  const next = e.settle(s);
  expect(e.validShop(next)).toBe(true);
  expect(e.prepareDay(next).stock[5]).toBe(45);
});

it("세 칸부터 한 칸씩 여섯 칸까지. 굽다 돌아와 늘려도 진행 상태와 불을 보존한다", () => {
  let shop = { ...e.initial(), level: 2, day: 3, cash: 50000 };
  expect(e.buy(e.initial(), 2)).toEqual(e.initial());
  expect(e.buy(shop, 5)).toBe(shop);
  expect(e.validShop({ ...shop, tools: [2, 6] })).toBe(false);
  expect(e.validShop({ ...shop, tools: [2, 2] })).toBe(false);
  let s = e.prepareDay(shop);
  expect(e.purchase(s, [4, 4, 0, 0, 0, 0])).toBe(true);
  e.beginPrep(s);
  e.setHeat(s, 3);
  e.sweep(s, 0, 2, "empty");
  e.tap(s, 0);
  e.tap(s, 0);
  expect(e.backToPrep(s)).toBe(true);
  for (const [i, id] of [2, 5, 6].entries()) {
    const next = e.buy(shop, id, s.invoice);
    expect(shop.cash - next.cash).toBe([4800, 7200, 11000][i]);
    expect(e.buy(next, id)).toBe(next);
    expect(e.validShop(next)).toBe(true);
    s = e.replan(s, next, s.tier);
    expect(s.slot.length).toBe(i + 4);
    expect(s.heat).toBe(3);
    expect(e.phase(s, 0).name).toBe("front");
    expect(e.phase(s, 2).name).toBe("oiled");
    expect(e.phase(s, 3 + i).name).toBe("empty");
    shop = next;
  }
  e.beginPrep(s);
  expect(e.sweep(s, 3, 5, "empty")).toBe(3);
  expect(e.sweep(s, 1, 5, "oiled")).toBe(5);
  expect(e.sweep(s, 1, 5, "fill")).toBe(5);
  e.tick(s, 736);
  expect(e.sweep(s, 0, 5, "flip")).toBe(6);
});

it.each([
  [1, 1104],
  [2, 920],
  [3, 736],
] as const)("불 %i단계 앞뒷면과 손님 대기는 서로 독립적이다", (heat, ms) => {
  const s = ready();
  e.startServing(s, () => 0);
  expect(s.heat).toBe(2);
  e.tick(s, 2200);
  e.setHeat(s, heat);
  const patience = e.patience(s);
  e.tap(s, 0);
  e.tap(s, 0);
  e.tap(s, 0);
  e.tick(s, ms - 1);
  expect(e.phase(s, 0).name).toBe("front");
  e.tick(s, 1);
  expect(e.tap(s, 0)).toBe("flip");
  e.tick(s, ms - 1);
  expect(e.phase(s, 0).name).toBe("back");
  e.tick(s, 1);
  expect(e.phase(s, 0).name).toBe("ready");
  expect(e.patience(s)).toBe(patience - ms * 2);
  expect(s.elapsed).toBe(2200 + ms * 2);
});

it("중간에 약불로 내려도 반만 익은 면과 이미 탄 면이 되돌아가지 않는다", () => {
  const s = ready();
  e.beginPrep(s);
  e.tap(s, 0);
  e.tap(s, 0);
  e.tap(s, 0);
  e.tick(s, 460);
  e.setHeat(s, 1);
  expect(e.phase(s, 0).fill).toBeCloseTo(0.5);
  e.tick(s, 552);
  expect(e.phase(s, 0).name).toBe("flip");
  e.tick(s, 1170);
  e.setHeat(s, 3);
  expect(e.phase(s, 0).fill).toBeCloseTo(0.5);
  e.tick(s, 781);
  expect(e.phase(s, 0).name).toBe("burn");
  e.setHeat(s, 1);
  expect(e.phase(s, 0).name).toBe("burn");
});

it("넷째 날부터 영업 중 한 번만 단체 주문을 받고 거절하면 주문·매출이 그대로다", () => {
  for (const day of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const s = ready(day);
    expect(e.offerBulk(s)).toBe(false);
    e.startServing(s, () => 0.99);
    e.tick(s, 11999);
    expect(e.offerBulk(s)).toBe(false);
    e.tick(s, 1);
    expect(e.offerBulk(s)).toBe(day >= 4);
    if (day < 4) continue;
    const before = s.orders.length;
    e.tick(s, 20000);
    expect(s.elapsed).toBe(12000);
    expect(s.bulk?.count).toBe(5 + (day % 4));
    expect(e.answerBulk(s, false)).toBe(true);
    expect(e.answerBulk(s, true)).toBe(false);
    expect(e.offerBulk(s)).toBe(false);
    expect(s.orders).toHaveLength(before);
    expect(s.gross + s.tips).toBe(0);
  }
});

it("여럿이 나눠 받아도 마지막 봉지에서만 단체 보너스와 따뜻한 완판 추억을 준다", () => {
  const s = ready(4);
  e.startServing(s, () => 0.99);
  e.tick(s, 12000);
  expect(e.offerBulk(s)).toBe(true);
  expect(e.answerBulk(s, true)).toBe(true);
  expect(e.answerBulk(s, true)).toBe(false);
  const i = s.bulk!.ticket!;
  expect(e.indexOfGuest(s)).toBe(i);
  expect(e.patience(s)).toBe(s.period + 7000);
  e.changeSign(s, 4);
  for (const n of [2, 3]) {
    for (let j = 0; j < n; j++) s.tray[j] = { menu: 0, grams: 15, baked: s.clock, early: false };
    expect(e.packGuest(s)).toBe(n);
    expect(s.hotOrders[i]).toBe(n === 3);
    expect(s.tips).toBe(n === 2 ? 0 : 200 + 150 + 1000);
  }
  expect(e.packGuest(s)).toBe(0);
  expect(s.gross).toBe(5000);
  e.tick(s, e.hours);
  expect(e.settle(s).memories[0]).toBe(1);
});

it("한 봉지라도 식었다면 추억을 주지 않는다", () => {
  const s = ready();
  e.startServing(s, () => 0);
  e.tick(s, 2300);
  for (const baked of [-20000, s.clock]) {
    s.tray[0] = { menu: 0, grams: 15, baked, early: false };
    e.packGuest(s);
  }
  expect(s.hotOrders[0]).toBe(false);
  expect(s.cold).toBe(1);
});
