import { describe, expect, it } from "vitest";
import {
  assist,
  beginPrep,
  callNext,
  canMake,
  changeSign,
  clearTray,
  duration,
  fee,
  hands,
  indexOfGuest,
  initial,
  net,
  phase,
  prepareDay,
  revealIncident,
  forecast,
  replan,
  buy,
  purchase,
  prices,
  need,
  settle,
  shelve,
  shift,
  soldOut,
  standardCart,
  startServing,
  sweep,
  takeFromTray,
  tap,
  tick,
  turnAway,
  validShop,
  warmMs,
  warmth,
  type Shift,
} from "./engine";
import { blockedTask, current, events, taskResult, taskWarning, nextDeck } from "./events";

function stocked(event?: number, level = 0) {
  const s = shift({ ...initial(),cash:1000000, day:level?5:1,level, deck: event === undefined ? undefined : [event] }, 1);
  expect(purchase(s, level === 0 ? [4,4,0,0,0,0] : standardCart(s))).toBe(true);
  return s;
}
function bake(s: Shift, i = 0) {
  expect(tap(s, i)).toBe("oil");
  expect(tap(s, i)).toBe("pour");
  expect(tap(s, i)).toBe("fill");
  tick(s, 1100);
  expect(tap(s, i)).toBe("flip");
  tick(s, 1100);
  expect(phase(s, i).name).toBe("ready");
}
describe("미리 구워 둔 매대", () => {
  it("첫 손님을 멈춘 채 세 틀을 채우고, 한 번씩만 꺼내 판다", () => {
    const s = stocked();
    expect(beginPrep(s)).toBe(true);
    for (const phase of ["empty", "oiled", "fill", "flip", "ready"] as const) {
      expect(sweep(s, 0, 2, phase)).toBe(3);
      if (phase === "fill" || phase === "flip") tick(s, 925);
    }
    expect(s.tray.filter(Boolean)).toHaveLength(3);
    expect(s).toMatchObject({ elapsed: 0, sold: 0, tips: 0, stock: [450, 135, 0, 0, 0, 0] });
    expect(assist(s, "oven")).toBe(false);
    expect(takeFromTray(s, 0)).toBe(false);
    expect(clearTray(s, 0)).toBe(false);
    expect(callNext(s)).toBe(false);
    expect(startServing(s)).toBe(true);
    expect(beginPrep(s)).toBe(false);
    expect(takeFromTray(s, 0)).toBe(true);
    expect(takeFromTray(s, 0)).toBe(false);
    expect(takeFromTray(s, 1)).toBe(true);
    expect(takeFromTray(s, 2)).toBe(false);
    const left = warmth(s, s.tray[2]!);
    expect(callNext(s)).toBe(true);
    expect(warmth(s, s.tray[2]!)).toBe(left);
    expect(takeFromTray(s, 2)).toBe(true);
    expect(s).toMatchObject({ traySales: 3, preSold: 3, made: 3, sold: 3, gross: 3000, tips: 200, late: 0 });
  });
  it("마지막 반죽과 속을 다 썼어도 남겨 둔 빵은 판매한다", () => {
    const s = shift(initial(), 1);
    purchase(s, [1, 1, 0, 0, 0, 0]);
    beginPrep(s);
    for (let n = 0; n < 3; n++) {
      bake(s);
      shelve(s, 0);
    }
    startServing(s);
    expect(s.stock.every((g) => !g)).toBe(true);
    expect(soldOut(s)).toBe(false);
    expect(turnAway(s)).toBe(false);
    takeFromTray(s, 0);
    takeFromTray(s, 1);
    callNext(s);
    expect(canMake(s, 0)).toBe(true);
    takeFromTray(s, 2);
    expect(soldOut(s)).toBe(true);
    expect(turnAway(s)).toBe(true);
    expect(s.closed).toBe(true);
  });
  it("덜 익은 빵과 탄 빵을 옮길 수 없다", () => {
    const s = stocked();
    beginPrep(s);
    tap(s, 0);
    tap(s, 0);
    expect(shelve(s, 0)).toBe(false);
    tap(s, 0);
    tick(s, 3100);
    expect(phase(s, 0).name).toBe("burn");
    expect(shelve(s, 0)).toBe(false);
    expect(tap(s, 0)).toBe("miss");
    expect(s.tray.every((b) => !b)).toBe(true);
  });
  it("빈자리가 없을 때 빵과 틀을 지키고 폐기 후 다시 올린다", () => {
    const s = stocked();
    beginPrep(s);
    for (let n = 0; n < s.tray.length; n++) {
      bake(s);
      expect(shelve(s, 0)).toBe(true);
    }
    bake(s);
    expect(shelve(s, 0)).toBe(false);
    expect(phase(s, 0).name).toBe("ready");
    startServing(s);
    expect(clearTray(s, 2)).toBe(true);
    expect(clearTray(s, 2)).toBe(false);
    expect(shelve(s, 0)).toBe(true);
    expect(s.tray[2]?.early).toBe(false);
    expect(s).toMatchObject({ late: 1, gross: 0, sold: 0 });
  });
  it("다른 맛인 빵은 손님이나 가격이 바뀔 때까지 보관한다", () => {
    const s = stocked(undefined, 1);
    s.selected = s.orders[1].menu;
    expect(s.orders[0].menu).not.toBe(s.selected);
    bake(s);
    expect(tap(s, 0)).toBe("store");
    expect(takeFromTray(s, 0)).toBe(false);
    changeSign(s, 0);
    tick(s, s.period - s.elapsed);
    expect(indexOfGuest(s)).toBe(1);
    expect(takeFromTray(s, 0)).toBe(true);
    expect(s.gross).toBe(800);
  });
  it("개점 전 굽기와 매대 온기는 흐르고 손님 대기 시간은 흐르지 않는다", () => {
    const s = stocked();
    beginPrep(s);
    bake(s);
    shelve(s, 0);
    tick(s, warmMs(s) - 1);
    expect(warmth(s, s.tray[0]!)).toBeGreaterThan(0);
    tick(s, 1);
    expect(s.elapsed).toBe(0);
    expect(warmth(s, s.tray[0]!)).toBe(0);
    startServing(s);
    takeFromTray(s, 0);
    expect(s).toMatchObject({ cold: 1, gross: 800, late: 0, sold: 1 });
  });
  it("매대에 담을 때의 속 양과 손님 취향이 맞아야 팁을 받는다", () => {
    const s = stocked(7);
    beginPrep(s);
    s.portion = 10;
    bake(s);
    shelve(s, 0);
    s.portion = 20;
    startServing(s);
    takeFromTray(s, 0);
    expect(s.matches).toBe(1);
    expect(s.tips).toBe(150);
  });
  it("팥을 더 살 수 없는 마감 때 남은 빵은 보관 재료와 분리한다", () => {
    const s = stocked();
    beginPrep(s);
    bake(s);
    shelve(s, 0);
    startServing(s);
    tick(s, duration(s));
    const p = settle(s);
    expect(s.made - s.sold - s.late).toBe(1);
    expect(p.pantry?.slice(0, 2)).toEqual([450, 135]);
    expect(shift(p, 1).tray.every((b) => !b)).toBe(true);
    expect(takeFromTray(s, 0)).toBe(false);
    expect(clearTray(s, 0)).toBe(false);
  });
});
describe("다음 영업의 사건", () => {
  it("첫 영수증에서 하교 시간이 겹치고 28장 한 바퀴 동안 사건은 중복되지 않는다", () => {
    const s = stocked();
    expect(current(s.shop)).toBeUndefined();
    tick(s, duration(s));
    let p = settle(s);
    const ids = new Set<string>();
    for (let i = 0; i < 28; i++) {
      expect(validShop(p)).toBe(true);
      const c = current(p)!;
      if (!i) expect(c.id).toBe("bun-bell");
      ids.add(c.id);
      const d = shift(p, 1);
      purchase(d, standardCart(d));
      tick(d, duration(d));
      const next = settle(d);
      expect(current(next)?.id).not.toBe(c.id);
      expect(nextDeck(d)).toEqual(next.deck);
      expect(current(JSON.parse(JSON.stringify(next)))).toEqual(current(next));
      p = next;
    }
    expect(ids.size).toBe(28);
  });
  it("중복된 사건, 없는 사건과 빈 더미는 저장에서 거른다", () => {
    for (const deck of [[1, 1], [], [-1], [28], [0.5]]) expect(validShop({ ...initial(), deck })).toBe(false);
  });
  it("같은 사건에서 미리 구워 약속을 달성하거나 거절하거나 실패하면 정산이 다르다", () => {
    const s = stocked(0);
    expect(s.period).toBe(5500);
    s.pledged = true;
    beginPrep(s);
    for (let i = 0; i < 2; i++) {
      bake(s);
      shelve(s, 0);
    }
    startServing(s);
    takeFromTray(s, 0);
    takeFromTray(s, 1);
    tick(s, duration(s));
    expect(taskResult(s)).toMatchObject({ progress: 2, met: true, amount: 1600 });
    const earned = net(s);
    s.pledged = false;
    expect(net(s)).toBe(earned - 1600);
    const miss = stocked(0);
    miss.pledged = true;
    tick(miss, duration(miss));
    expect(taskResult(miss)?.amount).toBe(-400);
    expect(settle(miss).cash).toBe(miss.shop.cash-miss.invoice-fee(miss)-400);
  });
  it("보온 덮개와 차가운 바람이 겹쳐도 지속 시간은 두 효과를 반영한다", () => {
    const s = stocked(6, 1);
    expect(warmMs(s)).toBe(7000);
    s.shop.tools.push(1);
    expect(warmMs(s)).toBe(17000);
  });
  it("실제 조작 조건과 주문량, 도우미, 봉투비가 사건에 맞게 바뀐다", () => {
    expect(stocked(2).orders.map((o) => o.prefer)).toEqual([10, 20, 10, 20]);
    expect(stocked(4).tray).toHaveLength(9);
    expect(hands(stocked(4))).toBe(3);
    const s = stocked(15);
    bake(s);
    tap(s, 0);
    expect(takeFromTray(s, 0)).toBe(true);
    expect(fee(s)).toBe(300);
    const a = stocked(22);
    bake(a);
    tap(a, 0);
    expect(takeFromTray(a, 0)).toBe(true);
    expect(fee(a)).toBe(360);
    const b = stocked(11);
    tap(b, 0);
    tap(b, 0);
    tap(b, 0);
    tick(b, 820);
    expect(phase(b, 0).name).toBe("flip");
  });
  it.each(events.map((card, index) => [card.id, index] as const))(
    "%s 사건이 당일에 적용되고 마감 후 교체된다",
    (_, i) => {
      const s = stocked(i);
      expect(current(s.shop)).toBe(events[i]);
      expect(s.period).toBe(6000 + (events[i].changes.patience ?? 0));
      expect(s.tray.length).toBe(10 + (events[i].changes.slots ?? 0));
      expect(s.ordered).toBe(true);
      changeSign(s, 0);
      expect(current(s.shop)).toBe(events[i]);
      tick(s, duration(s));
      expect(current(settle(s))).not.toEqual(events[i]);
    },
  );
});

it("판매가를 바꾸거나 도구를 사도 오늘 산 재료와 추가 일감을 지킨다", () => {
  const s = stocked(0);
  s.pledged = true;
  expect(taskWarning(s)).toBe("");
  const costly = replan(s, { ...s.shop, cash: 100000 }, 4);
  expect(taskWarning(costly)).toBe("");
  const next = replan(costly, buy(costly.shop, 0), 1);
  expect(next.shop.tools).toContain(0);
  expect(next).toMatchObject({ ordered: true, pledged: true, stock: s.stock, invoice: s.invoice });
  expect(taskWarning(next)).toBe("");
});

describe("준비와 영업의 경계", () => {
  it.each(events.map((c, n) => [n, c.title] as const))(
    "카드 %i %s는 준비와 미리 굽기에서 작동하지 않고 한 번만 공개된다",
    (n) => {
      const shop = { ...initial(), deck: [n] };
      const prep = prepareDay(shop);
      expect(current(prep.shop)).toBeUndefined();
      expect(prep.orders).toEqual([]);
      expect(prep.period).toBe(6000);
      purchase(prep, standardCart(prep));
      beginPrep(prep);
      expect(revealIncident(prep, shop)).toBe(false);
      startServing(prep);
      expect(revealIncident(prep, shop)).toBe(true);
      const active = shift(shop, 1);
      expect(current(prep.shop)).toEqual(events[n]);
      expect(prep.period).toBe(11000 + (events[n].changes.patience ?? 0));
      expect(prep.orders).toEqual([]);
      expect(prep.tray).toHaveLength(active.tray.length);
      expect(revealIncident(prep, shop)).toBe(false);
    },
  );
  it("가득 찬 매대가 공사로 좁아지면 판 빵 자리만 내준다", () => {
    const shop = { ...initial(), deck: [4] };
    const s = prepareDay(shop);
    expect(purchase(s, [4,4,0,0,0,0])).toBe(true);
    beginPrep(s);
    for (let i = 0; i < 10; i++) {
      bake(s);
      expect(shelve(s, 0)).toBe(true);
    }
    startServing(s);
    revealIncident(s, shop);
    expect(s.tray.filter(Boolean)).toHaveLength(10);
    tick(s, 3800);
    takeFromTray(s, 0);
    expect(s.tray).toHaveLength(9);
    expect(s.tray.every(Boolean)).toBe(true);
  });
  it("게임마스터는 전날 입소문을 알리되 팀 수나 당일 사건은 공개하지 않는다", () => {
    const day = prepareDay(initial());
    purchase(day, standardCart(day));
    startServing(day);
    day.thin = 3;
    tick(day, duration(day));
    const next = settle(day);
    expect(forecast(next)).not.toBe(forecast({ ...next, away: 0 }));
    expect(forecast(next)).not.toMatch(/\d+팀/);
    expect(forecast(next)).not.toContain(current(next)?.title);
  });
});

it("시작 전 태운 빵이나 부족한 반죽 때문에 불가능해진 일감은 받지 않는다", () => {
  const s = stocked(11);
  expect(blockedTask(s)).toBe("");
  beginPrep(s);
  tap(s, 0);
  tap(s, 0);
  tick(s, 4000);
  tap(s, 0);
  startServing(s);
  expect(blockedTask(s)).toContain("태운 빵");
  const day = stocked(0);
  day.stock[0] = 50;
  expect(blockedTask(day)).toContain("반죽");
});
it("미리 구운 빵이 충분하면 손님 부족은 일감을 막지 않는다", () => {
  const s = stocked(13);
  beginPrep(s);
  for (let i = 0; i < 4; i++) {
    bake(s);
    shelve(s, 0);
  }
  startServing(s);
  s.orders = s.orders.slice(0, 1);
  expect(blockedTask(s)).toBe("");
  expect(taskWarning(s)).toContain("손님을 누르면");
});

describe("개점 전에는 주문도 손님도 없다", () => {
  it.each([0, 1, 2, 3])(
    "세 번째 맛 해금 후 가게 %i단계에서 가격과 평판이 바뀌어도 기본 발주는 재고와 규모만 따른다",
    (level) => {
      const shop = { ...initial(),cash:100000, day: 3, level, pantry: [150, 45, 0, 0, 0, 0] };
      const cart = standardCart(prepareDay(shop));
      prices.forEach((_, tier) => {
        const s = prepareDay({ ...shop, fame: tier, day: 3 + tier }, tier);
        expect(s.orders).toEqual([]);
        expect(standardCart(s)).toEqual(cart);
        expect(startServing(s)).toBe(false);
        expect(purchase(s, cart)).toBe(true);
        const before = [...s.stock];
        changeSign(s, (tier + 1) % prices.length);
        expect(s.stock).toEqual(before);
        expect(s.orders).toEqual([]);
        tick(s, 9000);
        expect(s).toMatchObject({ served: [], hotOrders: [], elapsed: 0, closed: false, clock: 0 });
        expect(need(s)).toBe(0);
        expect(tap(s, 0)).toBeUndefined();
        expect(callNext(s)).toBe(false);
        expect(startServing(s)).toBe(true);
        expect(s.orders).toEqual([]);
        expect(startServing(s)).toBe(false);
      });
    },
  );
  it("미리 구운 슈크림은 주문과 무관하게 매대에 있고 개점한 뒤 팥 주문에는 못 판다", () => {
    const s = prepareDay({ ...initial(), level: 1, day: 2 }, 0);
    expect(purchase(s, [2, 1, 1, 0, 0, 0])).toBe(true);
    expect(beginPrep(s)).toBe(true);
    s.selected = 1;
    for (const stage of ["empty", "oiled", "fill", "flip", "ready"] as const) {
      expect(sweep(s, 0, 2, stage)).toBe(3);
      if (stage === "fill" || stage === "flip") tick(s, 950);
    }
    expect(s.orders).toEqual([]);
    expect(s.sold).toBe(0);
    expect(s.tray.filter(Boolean)).toHaveLength(3);
    expect(startServing(s, () => 0)).toBe(true);
    tick(s, 2800);
    expect(s.orders[0].menu).toBe(0);
    expect(takeFromTray(s, 0)).toBe(false);
    expect(s.tray[0]?.menu).toBe(1);
  });
});
