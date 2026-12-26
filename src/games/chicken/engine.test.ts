import { describe, expect, it } from "vitest";
import {
  advance as act,
  capacity,
  colorAt,
  estimate,
  event,
  gear,
  initial,
  isState,
  maxOrder,
  nights,
  rent,
  rush,
  sold,
  start,
  suggest,
  target,
  tier,
  unitCost,
  venue,
  type State,
} from "./engine";

function play(seed: number, invest = true) {
  let s = start(seed);
  const states: State[] = [];
  for (let i = 0; i < nights; i++) {
    const ticket = suggest(s);
    if (invest) ticket.batch = maxOrder(s, ticket.recipe);
    s = act(s, { kind: "open", ticket });
    s = act(s, { kind: "scoop", position: invest ? 0.5 : 0.8 });
    const next = (["regular", "club", "delivery"] as const)
      .map((route) => act(s, { kind: "serve", route }))
      .filter((x) => x.phase !== "sale");
    s = invest ? next.sort((a, b) => b.cash - a.cash)[0] : next[0];
    if (invest && i === 0) for (const k of [0, 2, 1]) s = act(s, { kind: "upgrade", i: k });
    states.push(s);
    s = act(s, { kind: "next" });
  }
  return states;
}

describe("달밤 치킨", () => {
  it("주문 수, 조리 한도, 원가와 수요가 서로 맞물린다", () => {
    const s = start(200),
      ticket = suggest(s);
    expect(estimate(s, 0, 15)).toBeGreaterThan(estimate(s, 0, 21));
    expect(capacity({ ...s, gear: [0] })).toBe(capacity(s) + 8);
    expect(unitCost({ ...s, gear: [2] }, 0)).toBe(unitCost(s, 0) - 1);
    expect(act(s, { kind: "open", ticket: { ...ticket, batch: capacity(s) + 1 } })).toBe(s);
    expect(act(s, { kind: "open", ticket: { ...ticket, recipe: 1, price: 20 } })).toBe(s);
    const sale = act(s, { kind: "open", ticket });
    expect(act(sale, { kind: "serve", route: "delivery" })).toBe(sale);
  });
  it("기름 온도가 맞으면 판매한 수만큼 팁을 받고 중복 보상은 없다", () => {
    const s = start(129),
      ticket = suggest(s);
    const sale = act(s, { kind: "open", ticket });
    const gold = act(sale, { kind: "scoop", position: 0.35 });
    expect(colorAt(0.65)).toBe("gold");
    expect(colorAt(0.34)).toBe("pale");
    expect(colorAt(0.66)).toBe("dark");
    expect(act(gold, { kind: "scoop", position: 0.8 })).toBe(gold);
    const perfect = act(gold, { kind: "serve", route: "regular" });
    const base = act(sale, { kind: "serve", route: "regular" });
    expect(perfect.cash - base.cash).toBe(sold(perfect));
    expect(base.cash).toBe(initial + sold(base) * ticket.price - ticket.batch * 8 - rent(s));
    expect(perfect.log[0].waste + sold(perfect)).toBe(ticket.batch);
  });
  it("단체 주문은 손님 대기열에 영향을 주고 장비로 야식 판매가 열린다", () => {
    const s = { ...start(12), gear: [1, 0] };
    const ticket = { recipe: 0, price: 21, batch: 22 };
    const sale = act(s, { kind: "open", ticket });
    const group = act(sale, { kind: "serve", route: "club" });
    const delivery = act(sale, { kind: "serve", route: "delivery" });
    expect(group.log[0].extra).toEqual(rush(s, ticket).requested);
    expect(delivery.log[0].extra).toBeGreaterThan(0);
    expect(delivery.log[0].extra).toBeLessThanOrEqual(6);
  });
  it("누적 판매로 가게와 메뉴가 달라지고 조리량과 방문객이 증가한다", () => {
    const run = play(52);
    expect([...new Set(run.map(tier))]).toEqual([0, 1, 2]);
    for (const level of [1, 2]) {
      const phase = run.find((s) => tier(s) === level)!;
      const s = act(phase, { kind: "next" });
      expect(venue(level)).not.toBe(venue(level - 1));
      expect(capacity(s)).toBe(22 + level * 5);
      const open = act(s, { kind: "open", ticket: { recipe: level, price: 18 + level * 2, batch: 5 } });
      expect(open.phase).toBe("sale");
      const before = { ...s, log: s.log.slice(0, -1) };
      expect(tier(before)).toBe(level - 1);
      const quiet = {
        ...s,
        log: s.log.map((day, i) => (i === s.log.length - 1 ? { ...day, sold: 0 } : day)),
      };
      expect(event(quiet).name).toBe(event(s).name);
      expect(event(quiet).club).not.toBe(event(s).club);
      expect(event(quiet).message).not.toBe(event(s).message);
      expect(estimate(quiet, 0, 18)).toBeLessThan(estimate(s, 0, 18));
    }
  });
  it("재도전과 다른 상권을 구별하고 투자와 지출, 잔액을 검증한다", () => {
    expect(play(2)).toEqual(play(2));
    expect(play(2)).not.toEqual(play(3));
    let won = 0;
    for (let i = 0; i < 60; i++) {
      const run = play(i),
        end = run[nights - 1];
      expect(run.every(isState)).toBe(true);
      expect(end.phase).toBe("end");
      expect(act(end, { kind: "next" })).toBe(end);
      expect(end.cash).toBe(
        initial + end.log.reduce((n, d) => n + d.net, 0) - end.gear.reduce((n, j) => n + gear[j].price, 0),
      );
      if (end.cash >= target) won++;
    }
    expect(won).toBeGreaterThan(0);
    expect(play(0, false)[9].cash).toBeLessThan(target);
    const broke = { ...start(6), cash: 0 };
    expect(act(broke, { kind: "relief" }).cash).toBeGreaterThan(0);
    expect(isState({ ...broke, phase: "end" })).toBe(false);
  });
});
