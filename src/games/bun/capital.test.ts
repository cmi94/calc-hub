import { describe, expect, it } from "vitest";
import * as e from "./engine";

const batch = [1, 1, 0, 0, 0, 0];

describe("재기 자금과 장부", () => {
  it("시작금은 5천 원. 장을 보면 그 돈으로 장비를 사거나 상환하지 못한다", () => {
    const p = e.initial(),
      s = e.prepareDay(p);
    expect([p.cash, p.debt]).toEqual([5000, 1_000_000_000]);
    expect(e.buy(p, -1)).toBe(p);
    expect(e.repay(p, 1000)).toBe(p);
    expect(e.purchase(s, [6, 6, 0, 0, 0, 0])).toBe(false);
    expect(e.purchase(s, e.affordableCart(s))).toBe(true);
    expect(s.invoice).toBe(3600);
    expect(e.buy(p, 0, s.invoice)).toBe(p);
    const later = { ...p, total: 3 };
    expect(e.repay(later, 1401, s.invoice)).toBe(later);
    expect(e.repay(later, 1400, s.invoice).cash).toBe(3600);
    const smaller = e.prepareDay(e.buy(p, 0));
    expect(e.purchase(smaller, e.standardCart(smaller))).toBe(false);
    expect(e.purchase(smaller, e.affordableCart(smaller))).toBe(true);
    expect(smaller.invoice).toBe(2700);
  });
  it("외상과 재료가 부족한 날은 일한 만큼 최소 수량만 살 수 있다", () => {
    const p = e.morningWork({ ...e.initial(), day: 2, cash: 800, due: 300 });
    expect(p.cash).toBe(1530);
    expect(e.morningWork({ ...p, cash: 0 }).cash).toBe(0);
    const s = e.prepareDay(p);
    expect(e.purchase(s, e.minimumCart(s))).toBe(true);
    expect(e.availableCash(p, s.invoice)).toBe(0);
    const pantry = { ...p, worked: undefined, cash: 0, pantry: [150, 45, 0, 0, 0, 0] };
    expect(e.morningWork(pantry)).toBe(pantry);
    expect(
      e.purchase(
        e.prepareDay(pantry),
        batch.map(() => 0),
      ),
    ).toBe(true);
  });
  it("예전 저장의 지갑과 장비를 유지한다. 잘못된 원금이나 가맹 계약은 거른다", () => {
    const old = { ...e.initial(), cash: 7500, day: 5, tools: [0], debt: undefined, district: undefined };
    expect(e.validShop(old)).toBe(true);
    expect(e.outstanding(old)).toBe(e.principal);
    expect(e.validShop({ ...old, debt: e.principal + 1 })).toBe(false);
    expect(e.validShop({ ...old, district: 1 })).toBe(false);
    const paid = e.repay({ ...old, debt: 5, total: 10 }, 5);
    expect(paid).toMatchObject({ cash: 7495, debt: 0, tools: [0] });
    expect(e.outstanding(JSON.parse(JSON.stringify(paid)))).toBe(0);
    expect(e.repay(paid, 1)).toBe(paid);
  });
  it("가맹점은 본점과 판매 실적, 재료비를 빼고 남은 현금이 필요하다", () => {
    const p = { ...e.initial(), level: 3, total: 49, cash: 10000 };
    expect(e.expandNetwork(p)).toBe(p);
    const ready = { ...p, total: 50 };
    expect(e.expandNetwork(ready, 3600)).toBe(ready);
    const deal = e.expandNetwork(ready);
    expect(e.partners(deal)).toBe(3);
    expect(deal.cash).toBe(2000);
    expect(e.expandNetwork(deal)).toBe(deal);
  });
  it("적자에는 송금이 없고 가맹점 정산은 원금만 줄인다. 완납 후 초과분은 받지 않는다", () => {
    const s = e.prepareDay({ ...e.initial(), level: 3, district: 1, total: 50 });
    e.purchase(s, batch);
    e.startServing(s, () => 0.3);
    e.tick(s, e.hours);
    expect(e.payments(s)).toMatchObject({ fromCounter: 0, fromPartners: 0 });
    s.gross = 40000;
    const profit = e.net(s);
    const personal = Math.floor(profit / 10);
    expect(e.payments(s)).toMatchObject({ fromCounter: personal, fromPartners: 900000 });
    expect(e.settle(s).cash).toBe(5000 + profit - personal + e.challenge(s).prize);
    s.shop.debt = personal + 300;
    expect(e.payments(s)).toMatchObject({ fromCounter: personal, fromPartners: 300, remaining: 0 });
    s.shop.debt = 83;
    expect(e.payments(s)).toMatchObject({ fromCounter: 83, fromPartners: 0, remaining: 0 });
    const paid = e.settle(s);
    expect(e.payments(e.prepareDay(paid))).toMatchObject({ fromCounter: 0, fromPartners: 0, remaining: 0 });
  });
});
describe("미리 구운 뒤 돌아가기", () => {
  it("불을 끄고 돌아와도 굽던 틀, 빵, 사용한 재료는 되돌아가지 않는다", () => {
    const s = e.prepareDay(e.initial());
    e.purchase(s, e.standardCart(s));
    e.beginPrep(s);
    e.tap(s, 0);
    e.tap(s, 0);
    e.tap(s, 0);
    e.tick(s, 1000);
    e.tap(s, 0);
    e.tick(s, 1000);
    e.tap(s, 0);
    e.tap(s, 1);
    e.tap(s, 1);
    expect(e.backToPrep(s)).toBe(true);
    e.tick(s, 50000);
    expect(s.clock).toBe(2000);
    const next = e.replan(s, s.shop, 3);
    expect(next.tray[0]).toMatchObject({ menu: 0, grams: 15 });
    expect(e.phase(next, 1).name).toBe("fill");
    expect(e.topUp(next, [2, 2, 0, 0, 0, 0])).toBeUndefined();
    const more = e.topUp(next, batch)!;
    expect(more.invoice).toBe(4500);
    expect(more.stock).toEqual([650, 210, 0, 0, 0, 0]);
    expect(e.beginPrep(more)).toBe(true);
    expect(e.tap(more, 1)).toBe("fill");
    expect(e.startServing(more)).toBe(true);
    expect(e.backToPrep(more)).toBe(false);
    expect(e.topUp(more, batch)).toBeUndefined();
  });
  it("보온 덮개는 10초 연장, 온열 매대는 식은 빵을 데우고 마감까지 유지한다", () => {
    const p = { ...e.initial(), level: 1, cash: 20000 };
    const covered = e.buy(p, 1),
      s = e.prepareDay(covered);
    expect(e.warmMs(s)).toBe(22000);
    const bread = { menu: 0, grams: 15, baked: 0, early: true };
    s.clock = 30000;
    expect(e.warmth(s, bread)).toBe(0);
    const warm = e.buy(covered, 4);
    expect(warm.cash).toBe(7700);
    expect(e.buy(warm, 4)).toBe(warm);
    const next = e.prepareDay(warm);
    next.clock = e.hours + 30000;
    expect(e.warmth(next, bread)).toBe(1);
  });
});

// Only use today's visible order. Keep enough cash to buy stock before expanding.
function operate(seed: number) {
  let p = e.initial();
  let n = seed;
  const roll = () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
  const milestones = [];
  while (p.day <= 150 && e.outstanding(p)) {
    const old = p;
    p = e.morningWork(p);
    for (const i of [0, -1, 2, 3, 4, 1]) {
      const q = e.buy(p, i);
      if (q !== p && q.cash >= (p.level === 0 ? 6000 : 12000)) p = q;
    }
    const q = e.expandNetwork(p);
    if (q !== p && q.cash >= 19000) p = q;
    if (p.level !== old.level || p.district !== old.district)
      milestones.push([p.day, p.level, e.partners(p)]);
    const s = e.prepareDay(p, 1);
    if (!e.purchase(s, e.affordableCart(s)) || !e.startServing(s, roll)) throw Error("locked day " + p.day);
    while (!s.closed) {
      e.tick(s, 100);
      if (s.closed) break;
      if (s.elapsed === 1300) e.revealIncident(s, p);
      const order = s.orders[e.indexOfGuest(s)];
      if (!order) continue;
      const menu = order.menu;
      s.selected = menu;
      s.portion = 15;
      if (e.soldOut(s)) {
        e.turnAway(s);
        continue;
      }
      for (let i = 0; i < s.slot.length; i++) {
        const step = e.phase(s, i).name;
        if (
          step === "empty" &&
          (s.stock[menu + 1] < 15 ||
            s.slot.filter(Boolean).length + s.tray.filter(Boolean).length >= e.need(s))
        )
          continue;
        if (step === "front" || step === "back") continue;
        e.tap(s, i);
      }
      if (
        s.tray.filter(Boolean).length >= e.need(s) ||
        (!s.slot.some(Boolean) && (s.stock[0] < 50 || s.stock[menu + 1] < 15))
      )
        e.packGuest(s);
      if (!e.need(s)) e.callNext(s);
    }
    p = e.settle(s);
    if (!e.validShop(p) || e.outstanding(p) > e.outstanding(old)) throw Error("bad settlement");
  }
  return { day: p.day - 1, sold: p.total, cash: p.cash, left: e.outstanding(p), milestones };
}
it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])(
  "초기 자본으로 시작해 전국 가맹점과 완납까지 진행한다 · 방문 난수 %i",
  (seed) => {
    const result = operate(seed);
    expect(result.left).toBe(0);
    expect(result.cash).toBeGreaterThan(0);
    expect(result.milestones.at(-1)?.[2]).toBe(300);
    expect(result.day).toBeGreaterThan(15);
    expect(result.day).toBeLessThanOrEqual(45);
  },
);
