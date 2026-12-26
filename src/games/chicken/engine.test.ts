import { describe, expect, it } from "vitest";
import { events, kitchenEvent } from "./events";
import {
  advance,
  environment,
  capacity,
  colorAt,
  estimate,
  event,
  roundEvent,
  recipes,
  priceList,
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
function act(s: State, a: Parameters<typeof advance>[1]) {
  if (a.kind === "handoff" && s.ticket && !s.handoff && !s.kitchen) {
    const { recipe, price } = s.ticket;
    s = advance(advance(s, { kind: "load" }), { kind: "cook", recipe, price });
  }
  return advance(s, a);
}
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
    const receipt = s;
    s = act(s, { kind: "next" });
    states.push(i + 1 === nights ? s : receipt);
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
    const side = advance(broke, { kind: "relief" });
    expect(isState(side)).toBe(true);
    expect(side.phase).toBe("sale");
    expect(roundEvent(side)).toBeUndefined();
    const offer = advance(side, { kind: "load" });
    expect(roundEvent(offer)?.id).toBe("chicken-help");
    const cook = advance(offer, { kind: "cook", recipe: 0, price: 18 });
    const paid = advance(cook, { kind: "handoff", position: 0.5, errors: 0 });
    expect(paid.phase).toBe("receipt");
    expect(paid.cash).toBe(159 - rent(side));
    expect(advance(offer, { kind: "next" })).toBe(offer);
    expect(isState({ ...broke, phase: "end" })).toBe(false);
  });
});

describe("첫 바구니 뒤 영업 사건", () => {
  function market(effect: (typeof events)[number]["effect"]) {
    const receipt = play(5)[6];
    const s = act(
      { ...receipt, cash: 1500, gear: [], log: receipt.log.map((e) => ({ ...e, incident: undefined })) },
      { kind: "next" },
    );
    for (let tours = 0; tours < 12; tours++) {
      const trial = advance(advance({ ...s, tours }, { kind: "open", ticket: t }), { kind: "load" });
      if (roundEvent(trial)?.effect === effect) return trial;
    }
    throw Error(effect);
  }
  const t = { recipe: 0, price: 18, batch: 24 };
  it("발주와 개점까지 사건을 감추고 바구니를 담은 뒤 가격을 변경하며 마지막 날도 마감을 확정한다", () => {
    const s = start(0);
    const ticket = suggest(s);
    const drafted = advance(s, { kind: "draft", ticket });
    expect(isState(drafted)).toBe(true);
    expect(roundEvent(drafted)).toBeUndefined();
    const opened = advance(drafted, { kind: "open", ticket });
    expect(roundEvent(opened)).toBeUndefined();
    expect(advance(opened, { kind: "handoff", position: 0.5, errors: 0 })).toBe(opened);
    const news = advance(opened, { kind: "load" });
    expect(roundEvent(news)?.effect).toBe("matinee");
    expect(isState(news)).toBe(true);
    expect(advance(news, { kind: "load" })).toBe(news);
    expect(advance(news, { kind: "cook", recipe: 2, price: 22 })).toBe(news);
    const cooking = advance(news, { kind: "cook", recipe: 0, price: 15 });
    expect(cooking.ticket).toEqual({ ...ticket, price: 15 });
    expect(advance(cooking, { kind: "cook", recipe: 0, price: 18 })).toBe(cooking);
    expect(roundEvent(cooking)).toEqual(roundEvent(news));
    expect(isState(JSON.parse(JSON.stringify(cooking)))).toBe(true);
    const final = play(3).at(-1)!;
    const close: State = { ...final, phase: "receipt" };
    expect(isState(close)).toBe(true);
    expect(advance(close, { kind: "upgrade", i: 3 })).toBe(close);
    expect(advance(close, { kind: "next" })).toEqual(final);
  });
  it("마감과 준비에서는 사건을 감추고 같은 조건으로 조리하면 사건이 재현된다", () => {
    const seen = new Set<string>();
    expect(roundEvent(start(0))).toBeUndefined();
    for (let seed = 0; seed < 20; seed++) {
      const run = play(seed);
      const ids = new Set<string>([run[0].log[0].incident!.id]);
      seen.add(run[0].log[0].incident!.id);
      for (const [i, receipt] of run.entries()) {
        expect(roundEvent(receipt)).toBeUndefined();
        if (i === nights - 1) {
          continue;
        }
        const next = act(act(JSON.parse(JSON.stringify(receipt)), { kind: "upgrade", i: 3 }), {
          kind: "next",
        });
        expect(roundEvent(next)).toBeUndefined();
        expect(environment(next)).toBe(environment(JSON.parse(JSON.stringify(next))));
        const card = roundEvent(
          advance(advance(next, { kind: "open", ticket: suggest(next) }), { kind: "load" }),
        );
        expect(run[i + 1].log.at(-1)?.incident).toMatchObject({ id: card!.id, result: expect.any(String) });
        ids.add(card!.id);
        seen.add(card!.id);
      }
      expect(ids.size).toBe(nights);
    }
    expect(seen.size).toBe(12);
  });
  it("학생은 최저가만, 지도 손님은 인기 메뉴 중 중간가 이하만 찾아온다", () => {
    const control = market("honey");
    const recipe = event(control).preferred;
    for (const [i, price] of priceList(recipe).entries()) {
      const before = estimate(control, recipe, price);
      expect(estimate(market("matinee"), recipe, price) - before).toBe(i === 0 ? 3 : 0);
      expect(estimate(market("fair"), recipe, price) - before).toBe(i === 2 ? 0 : 2);
    }
    const other = (recipe + 1) % 3;
    expect(estimate(market("fair"), other, 15)).toBe(estimate(control, other, 15));
  });
  it("비가 오면 세 명이 매장에서 단체로 옮기고 가족 모임은 가격과 남은 마릿수에 맞춰 요청한다", () => {
    const base = rush(market("honey"), t);
    const rain = rush(market("rain"), t);
    expect(rain.regulars).toBe(base.regulars - 3);
    expect(rain.requested).toBe(base.requested + 3);
    const rally = market("rally");
    expect(rush(rally, t).requested).toBe(base.requested + 4);
    expect(rush(rally, { ...t, price: 21 }).requested).toBe(base.requested);
    expect(rush(rally, { ...t, batch: 3 }).requested).toBe(3);
  });
  it("교대 시간의 오배송에는 한 명이 더 떠나고 시식은 노릇할 때에만 단체가가 오른다", () => {
    const relay = act(market("relay"), { kind: "cook", recipe: t.recipe, price: t.price });
    const late = act(relay, { kind: "handoff", position: 0.5, errors: 1 });
    expect(late.handoff?.lost).toBe(2);
    expect(act({ ...relay, gear: [3] }, { kind: "handoff", position: 0.5, errors: 1 }).handoff?.lost).toBe(1);
    const sample = act(market("sample"), { kind: "cook", recipe: t.recipe, price: t.price });
    const plain = act(sample, { kind: "handoff", position: 0.1, errors: 0 });
    const crisp = act(sample, { kind: "handoff", position: 0.5, errors: 0 });
    expect(rush(crisp, t).clubPrice - rush(plain, t).clubPrice).toBe(2);
    const group = finishPack(act(crisp, { kind: "serve", route: "club" }));
    expect(group.log.at(-1)?.incident?.result).toContain("2천 원");
  });
  it("포장대 양 끝은 치킨무를 받고 합창단은 다른 모자에도 모두 꿀을 주문한다", () => {
    const wrap = market("wrap");
    const order = packingList(wrap, "club");
    expect([order[0], order.at(-1)]).toEqual([0, 0]);
    expect(packingList(wrap, "delivery")).toEqual(packingList(market("honey"), "delivery"));
    const sale = act(act(market("honey"), { kind: "cook", recipe: t.recipe, price: t.price }), {
      kind: "handoff",
      position: 0.5,
      errors: 0,
    });
    const line = guests(sale);
    expect(new Set(line.map((o) => o.customer)).size).toBeGreaterThan(1);
    expect(line.every((o) => o.flavor === 0)).toBe(true);
  });
  it("후라이드 공동 구매, 양념 손님, 막차 승객과 단체 메뉴 교체가 서로 다른 메뉴에만 반영된다", () => {
    const control = market("honey");
    const last = control.log.at(-1)!.recipe;
    for (const [recipe, menu] of recipes.entries()) {
      const ticket = { ...t, recipe, price: priceList(recipe)[1] };
      const base = rush(control, ticket);
      expect(unitCost(control, recipe) - unitCost(market("crumb"), recipe)).toBe(recipe === 0 ? 1 : 0);
      expect(rush(market("spicy"), ticket).regulars - base.regulars).toBe(recipe === 1 ? 4 : 0);
      expect(rush(market("train"), ticket).regulars - base.regulars).toBe(recipe === 2 ? -3 : 0);
      expect(rush(market("train"), ticket).requested - base.requested).toBe(recipe === 2 ? 0 : 2);
      expect(rush(market("variety"), ticket).clubPrice - base.clubPrice).toBe(menu.name === last ? 0 : 3);
    }
  });
});

it("열흘째에도 첫 매대인 경우 아홉 사건을 반복하지 않고 막차 단체 포장을 받는다", () => {
  const nine = events.filter((e) => e.stage === 0);
  const past = play(3)[8];
  const s: State = {
    ...past,
    phase: "sale",
    kitchen: "news",
    log: past.log.map((entry, i) => ({ ...entry, incident: { id: nine[i].id, result: "매장 주문" } })),
  };
  const final = kitchenEvent(s, 0);
  expect(final?.effect).toBe("train");
  expect(final?.rule).toContain("후라이드");
  expect(s.log.some((day) => day.incident?.id === final?.id)).toBe(false);
});
