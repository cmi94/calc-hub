import { describe, expect, it } from "vitest";
import {
  advance as act,
  capacity,
  colorAt,
  estimate,
  event,
  gear,
  guests,
  kitchenSteps,
  packingList,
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
  challenge,
  carry,
  awarded,
  type State,
} from "./engine";

import { doneness } from "./kitchen";
function finishPack(s: State) {
  for (let i = 0; s.pack && i < 4; i++)
    s = act(s, { kind: "pack", item: packingList(s, s.pack.route)[s.pack.step] });
  return s;
}
function play(seed: number, invest = true) {
  let s = start(seed);
  const states: State[] = [];
  for (let i = 0; i < nights; i++) {
    const ticket = suggest(s);
    if (invest) ticket.batch = maxOrder(s, ticket.recipe);
    s = act(s, { kind: "open", ticket });
    s = act(s, { kind: "handoff", errors: 0, position: invest ? 0.5 : 0.8 });
    const next = (["regular", "club", "delivery"] as const)
      .map((route) => finishPack(act(s, { kind: "serve", route })))
      .filter((x) => x.phase !== "sale");
    s = invest ? next.sort((a, b) => b.cash - a.cash)[0] : next[0];
    if (invest && i === 0) for (const k of [0, 2, 1]) s = act(s, { kind: "upgrade", i: k });
    states.push(s);
    s = act(s, { kind: "next" });
  }
  return states;
}

describe("달밤 치킨", () => {
  it("단골 주문은 순서와 손님을 확인하며 솔의 도움, 연속 성공과 실수에 따른 수익을 다르게 적용한다", () => {
    const s = act(play(3)[6], { kind: "next" });
    const sale = act(act({ ...s, gear: [...s.gear, 3] }, { kind: "open", ticket: suggest(s) }), {
      kind: "handoff",
      position: 0.5,
      errors: 0,
    });
    const q = act(sale, { kind: "counter" });
    expect(q.counter?.step).toBe(1);
    expect(isState(q)).toBe(true);
    expect(act(q, { kind: "serve", route: "regular" })).toBe(q);
    const list = guests(q);
    function serve(correct: boolean) {
      let state = q;
      for (let i = 1; i < list.length; i++) {
        const { flavor, customer } = list[i];
        state = act(state, {
          kind: "top",
          step: i,
          flavor,
          customer: correct ? customer : (customer + 1) % 3,
        });
      }
      return state;
    }
    expect(serve(true).cash).toBeGreaterThan(serve(false).cash);
    expect(serve(true).log.at(-1)?.counterSales?.hits).toBe(list.length);
  });
  it("결산을 마친 뒤 같은 조건으로 재도전해도 별과 해금이 남고 임무가 바뀐다", () => {
    const first = start(3);
    const end = play(3).at(-1)!;
    const replay = carry(first, end);
    expect(replay.medals).toBe(awarded(end));
    expect(replay.log).toHaveLength(0);
    expect(challenge(replay)).not.toBe(challenge(first));
    const veteran = carry(first, { ...end, medals: 5 });
    expect(capacity(veteran)).toBe(capacity(first) + 2);
  });
  it("손으로 건네기 전에는 정산 불가, 보조와 영업일과 확장에 따른 변화", () => {
    const s = start(88);
    const ticket = suggest(s);
    const open = act(s, { kind: "open", ticket });
    expect(act(open, { kind: "serve", route: "regular" })).toBe(open);
    const dark = { kind: "handoff", errors: 1, position: 0.9 } as const;
    expect(act(open, dark).handoff?.lost).toBe(2);
    expect(act({ ...open, gear: [3] }, dark).handoff?.lost).toBe(1);
    expect(colorAt(doneness(2200, true, false))).toBe("gold");
    expect(colorAt(doneness(2200, false, false))).toBe("dark");
    const run = play(5);
    expect(unitCost(s, 0)).not.toBe(unitCost({ ...s, log: [run[0].log[0]] }, 0));
    expect(kitchenSteps({ ...run[8], ticket: { ...ticket, recipe: 2 } })).toEqual([
      "raw",
      "fry",
      "garlic",
      "stamp",
      "serve",
    ]);
  });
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
    const gold = act(sale, { kind: "handoff", errors: 0, position: 0.35 });
    expect(colorAt(0.65)).toBe("gold");
    expect(colorAt(0.34)).toBe("pale");
    expect(colorAt(0.66)).toBe("dark");
    expect(act(gold, { kind: "handoff", errors: 0, position: 0.8 })).toBe(gold);
    const perfect = act(gold, { kind: "serve", route: "regular" });
    const base = act(act(sale, { kind: "handoff", errors: 0, position: 0.2 }), {
      kind: "serve",
      route: "regular",
    });
    expect(perfect.cash - base.cash).toBe(sold(perfect));
    expect(base.cash).toBe(initial + sold(base) * ticket.price - ticket.batch * unitCost(s, 0) - rent(s));
    expect(perfect.log[0].waste + sold(perfect)).toBe(ticket.batch);
  });
  it("단체 주문은 손님 대기열에 영향을 주고 장비로 야식 판매가 열린다", () => {
    const s = { ...start(12), gear: [1, 0] };
    const ticket = { recipe: 0, price: 21, batch: 22 };
    const sale = act(act(s, { kind: "open", ticket }), { kind: "handoff", errors: 0, position: 0.5 });
    const accepted = act(sale, { kind: "serve", route: "club" });
    expect(accepted.phase).toBe("sale");
    expect(act(accepted, { kind: "cancel" })).toEqual(sale);
    expect(act(accepted, { kind: "serve", route: "regular" })).toBe(accepted);
    const wrong = { kind: "pack", item: (packingList(accepted, "club")[0] + 1) % 3 } as const;
    const firstError = act(accepted, wrong);
    expect(act(firstError, { kind: "cancel" })).toBe(firstError);
    expect(isState(JSON.parse(JSON.stringify(firstError)))).toBe(true);
    const group = finishPack(accepted);
    const delivery = finishPack(act(sale, { kind: "serve", route: "delivery" }));
    expect(group.cash - finishPack(act(firstError, wrong)).cash).toBe(2 * group.log[0].extra);
    expect(act({ ...sale, gear: [3] }, { kind: "serve", route: "club" }).pack?.step).toBe(1);
    expect(group.log).toHaveLength(1);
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
