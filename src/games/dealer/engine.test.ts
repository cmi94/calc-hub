import { describe, expect, it } from "vitest";
import { events } from "./events";
import {
  checkCost,
  days,
  isState,
  lot,
  opening,
  roadPlan,
  rating,
  roundEvent,
  hot,
  quote,
  rank,
  sold,
  start,
  target,
  testDrive,
  tools,
  serviceOrder,
  serviceValue,
  transition as act,
  challenge,
  environment,
  carry,
  awarded,
  type State,
} from "./engine";

function prep(s: State, i = 0, plan: "ad" | "garage" = "ad") {
  return act(act(s, { kind: "open", plan }), { kind: "call", i });
}

function drive(s: State) {
  return act(s, { kind: "drive", misses: 0 });
}
function play(seed: number) {
  let s = start(seed);
  const states: State[] = [];
  for (let i = 0; i < days; i++) {
    s = prep(s);
    const offers = Array.from({ length: rank(s) + 2 }, (_, i) => lot(s, i)).filter((c) => c.price <= s.cash);
    const selected = offers[offers.length - 1];
    if (selected) {
      s = drive(act(s, { kind: "buy", i: selected.id }));
      s = act(s, { kind: "check", i: testDrive(s).area });
      s = act(s, { kind: "repair" });
      for (const mode of ["collector", "normal", "fleet", "trade"] as const)
        s = act(s, { kind: "sell", mode });
    } else s = act(s, { kind: "work" });
    if (i === 0) {
      s = act(s, { kind: "upgrade", i: 1 });
      s = act(s, { kind: "upgrade", i: 0 });
    }
    const receipt = s;
    s = act(s, { kind: "next" });
    states.push(i + 1 === days ? s : receipt);
  }
  return states;
}

describe("항구 경매장", () => {
  it("점검 뒤 손질하고, 시세와 각 고객 제안이 달라지며, 작업 재사용을 막는다", () => {
    const s = drive(act(prep(start(20)), { kind: "buy", i: 1 }));
    expect(act(s, { kind: "service" })).toBe(s);
    const plan = act(act(s, { kind: "check", i: 0 }), { kind: "service" });
    expect(isState(plan)).toBe(true);
    expect(act(plan, { kind: "sell", mode: "trade" })).toBe(plan);
    const first = act(plan, { kind: "station", index: 0, passed: true });
    expect(serviceValue(first)).toBe(9);
    expect(lot(first, 1).asking - lot(plan, 1).asking).toBe(9);
    expect(act(first, { kind: "service" })).toBe(first);
    expect(act(first, { kind: "station", index: 0, passed: true })).toBe(first);
    const run = play(11);
    expect(serviceOrder(run[1])).toHaveLength(2);
    expect(serviceOrder(run[4])).toHaveLength(3);
  });
  it("결산을 마친 뒤 같은 조건으로 재도전해도 별과 해금이 남고 임무가 바뀐다", () => {
    const first = start(3);
    const end = play(3).at(-1)!;
    const replay = carry(first, end);
    expect(replay.medals).toBe(awarded(end));
    expect(replay.log).toHaveLength(0);
    expect(challenge(replay)).not.toBe(challenge(first));
    const veteran = carry(first, { ...end, medals: 5 });
    expect(lot(veteran, 0).premium).toBe(12);
  });
  it("도로 통과 없이는 장사가 불가능하며 운전·가격·코치에 따라 제안이 달라진다", () => {
    const m = start(35);
    expect(act(m, { kind: "work" })).toBe(m);
    const s = act(prep(m), { kind: "buy", i: 1 });
    expect(act(s, { kind: "sell", mode: "trade" })).toBe(s);
    const good = drive(s),
      bad = act(s, { kind: "drive", misses: 2 });
    expect(drive(bad)).toBe(bad);
    expect(rating(good)).toBeGreaterThan(rating(bad));
    expect(rating({ ...bad, owned: [3] })).toBeGreaterThan(rating(bad));
    const low = lot({ ...good, markup: -40 }, 1),
      high = lot({ ...good, markup: 40 }, 1);
    expect(low.interested).toBeGreaterThan(high.interested);
    expect(high.asking - low.asking).toBe(80);
    const trip = play(4);
    expect(roadPlan(trip[1]).at(-1)?.park).toBe(true);
    const city = roadPlan(trip[4]);
    expect(city).toHaveLength(7);
    expect(city.filter((x) => x.slalom)).toHaveLength(4);
    expect(city.every((p, i) => !i || city[i - 1].lane !== p.lane)).toBe(true);
  });
  it("결함을 확인한 뒤 같은 매물이 바뀌거나 재진단 비용이 빠지지 않는다", () => {
    const base = prep(start(91));
    const checked = act(base, { kind: "inspect", i: 0 });
    expect(checked.cash).toBe(opening - checkCost);
    expect(act(checked, { kind: "inspect", i: 0 })).toBe(checked);
    expect(lot(checked, 0).defect).toEqual(lot(base, 0).defect);
    expect(act(checked, { kind: "buy", i: 3 })).toBe(checked);
    expect(drive(act({ ...checked, cash: 0 }, { kind: "buy", i: 0 })).phase).toBe("auction");
  });
  it("시승 손님 단서에 맞는 부위를 찾으면 예산이 늘고 재시도는 차단된다", () => {
    const s = drive(act(prep(start(124)), { kind: "buy", i: 1 }));
    const right = testDrive(s).area;
    const result = act(s, { kind: "check", i: right });
    expect(lot(result, 1).budget).toBeGreaterThan(lot(s, 1).budget);
    expect(act(result, { kind: "check", i: (right + 1) % 3 })).toBe(result);
    expect(act(result, { kind: "sell", mode: "fleet" })).toBe(result);
    expect(act(result, { kind: "sell", mode: "collector" })).toBe(result);
    expect(quote(1000)).toBeGreaterThan(quote(990));
  });
  it("리프트는 수리비를 줄이고 진단기는 정보를 미리 공개한다", () => {
    const s = Array.from({ length: 30 }, (_, i) => start(i)).find((x) => lot(x, 0).cost > 0)!;
    const improved = { ...prep(s), owned: [0, 1] };
    expect(lot(improved, 0).seen).toBe(true);
    expect(lot(improved, 0).cost).toBeLessThan(lot(s, 0).cost);
    const fixed = act(drive(act(improved, { kind: "buy", i: 0 })), { kind: "repair" });
    expect(lot(fixed, 0).grade).toBe(lot(fixed, 0).base + rating(fixed));
    expect(act(fixed, { kind: "repair" })).toBe(fixed);
  });
  it("두 대와 다섯 대에서 새로운 장소, 차종, 고객 계약이 열린다", () => {
    const states = play(0);
    expect(states.map(rank)).toEqual([0, 1, 1, 1, 2, 2, 2, 2]);
    const van = drive(act(prep(act(states[1], { kind: "next" })), { kind: "buy", i: 2 }));
    expect(van.phase).toBe("sale");
    expect(act(van, { kind: "sell", mode: "fleet" }).phase).toBe("receipt");
    const coupe = drive(act(prep(act(states[4], { kind: "next" })), { kind: "buy", i: 3 }));
    const collector = act(act(coupe, { kind: "repair" }), { kind: "sell", mode: "collector" });
    expect(collector.phase).toBe("receipt");
  });
  it("장부와 현금이 일치하며 같은 경매표를 반복해도 결과는 같다", () => {
    let wins = 0;
    for (let i = 0; i < 60; i++) {
      const turns = play(i),
        end = turns[days - 1];
      expect(turns.every(isState)).toBe(true);
      expect(end.phase).toBe("end");
      expect(end.cash).toBe(
        opening +
          end.log.reduce((n, e) => n + e.margin, 0) -
          end.owned.reduce((n, j) => n + tools[j].cost, 0),
      );
      expect(act(end, { kind: "next" })).toBe(end);
      if (end.cash >= target) wins++;
    }
    expect(wins).toBeGreaterThan(0);
    expect(play(3)).toEqual(play(3));
    expect(play(3)).not.toEqual(play(4));
    expect(sold(act(start(3), { kind: "work" }))).toBe(0);
    expect(isState({ ...start(3), chosen: 8, phase: "sale" })).toBe(false);
  });
});

describe("첫 호가 뒤 경매 사건", () => {
  // An older showroom save has no event history. Vary only the tour, keeping the same vehicles and ledger.
  function market(effect: (typeof events)[number]["effect"], seed = 4) {
    const receipt = play(seed)[5];
    const s = act(
      { ...receipt, cash: 4000, owned: [], log: receipt.log.map((e) => ({ ...e, incident: undefined })) },
      { kind: "next" },
    );
    for (let tours = 0; tours < 12; tours++) {
      const trial = prep({ ...s, tours });
      if (roundEvent(trial)?.effect === effect) return trial;
    }
    throw Error(effect);
  }

  it("호가 전에 매입과 선공개를 막고 광고와 정비 제휴가 각각 다르게 작동한다", () => {
    const s = start(0);
    expect(act(s, { kind: "buy", i: 0 })).toBe(s);
    const a = act(s, { kind: "open", plan: "ad" });
    expect(roundEvent(a)).toBeUndefined();
    expect(act(a, { kind: "buy", i: 0 })).toBe(a);
    const ad = prep(s),
      garage = prep(s, 0, "garage");
    expect(lot(ad, 0).price).toBe(lot(s, 0).price - 10);
    expect(lot(ad, 1).price).toBe(lot(s, 1).price);
    expect(lot(ad, 0).interested).toBe(lot(garage, 0).interested + 1);
    expect(act(ad, { kind: "call", i: 1 })).toBe(ad);
    expect(isState({ ...ad, called: 4 })).toBe(false);
    expect(isState(ad)).toBe(true);
    expect(roundEvent(ad)).toEqual(roundEvent(JSON.parse(JSON.stringify(ad))));
    const repair = [0, 1, 2, 3, 4].map(start).find((x) => lot(x, 0).cost > 0)!;
    expect(lot(prep(repair, 0, "garage"), 0).cost).toBe(lot(prep(repair), 0).cost - 15);
    const final = play(3).at(-1)!;
    const close: State = { ...final, phase: "receipt" };
    expect(isState(close)).toBe(true);
    expect(act(close, { kind: "upgrade", i: 3 })).toBe(close);
    expect(act(close, { kind: "next" })).toEqual(final);
  });
  it("마감과 준비는 사건을 감추고 호가를 받은 뒤에만 같은 사건이 재현된다", () => {
    const seen = new Set<string>();
    expect(roundEvent(start(0))).toBeUndefined();
    for (let seed = 0; seed < 20; seed++) {
      const run = play(seed);
      const ids = new Set<string>([run[0].log[0].incident!.id]);
      seen.add(run[0].log[0].incident!.id);
      for (const [i, receipt] of run.entries()) {
        expect(roundEvent(receipt)).toBeUndefined();
        if (i === days - 1) {
          continue;
        }
        const next = act(act(JSON.parse(JSON.stringify(receipt)), { kind: "upgrade", i: 3 }), {
          kind: "next",
        });
        expect(roundEvent(next)).toBeUndefined();
        expect(environment(next)).toEqual(environment(JSON.parse(JSON.stringify(next))));
        const card = roundEvent(prep(next));
        expect(run[i + 1].log.at(-1)?.incident).toMatchObject({ id: card!.id, result: expect.any(String) });
        ids.add(card!.id);
        seen.add(card!.id);
      }
      expect(ids.size).toBe(days);
    }
    expect(seen.size).toBe(12);
  });
  it("골목 상인회는 경차 가격 상한을 지키고 세단을 찾는 가족은 수리를 기다린다", () => {
    const control = market("photo");
    const alley = market("alley");
    for (const markup of [20, 40]) {
      expect(lot({ ...alley, markup }, 0).interested - lot({ ...control, markup }, 0).interested).toBe(
        markup === 20 ? 1 : 0,
      );
    }
    expect(lot(alley, 1).interested).toBe(lot(control, 1).interested);
    const family = market("family");
    expect(lot({ ...family, repaired: true }, 1).interested).toBe(
      lot({ ...control, repaired: true }, 1).interested + 1,
    );
  });
  it("매입 뒤 공개된 결함은 사전 진단서로 쓰지 못하고 진단기는 수리와 도매 양쪽에서 통한다", () => {
    const report = market("report");
    const sale = drive(act(report, { kind: "buy", i: 0 }));
    const paper = drive(act(act(report, { kind: "inspect", i: 0 }), { kind: "buy", i: 0 }));
    expect(lot(paper, 0).wholesale - lot(sale, 0).wholesale).toBe(52);
    expect(lot({ ...sale, owned: [0] }, 0).wholesale).toBe(lot(paper, 0).wholesale);
    const repair = market("repair");
    const id = [0, 1, 2, 3].find((i) => lot(repair, i).cost > 0)!;
    const scanned = { ...repair, owned: [0] };
    expect(lot(repair, id).cost - lot(scanned, id).cost).toBe(20);
    const bought = drive(act(scanned, { kind: "buy", i: id }));
    expect(act(bought, { kind: "repair" }).cash).toBe(bought.cash - lot(scanned, id).cost);
  });
  it("도색일 좌우 반전 후 무접촉일 때만 추가 시세를 주고 잡소리 상담은 올바른 답만 인정한다", () => {
    const detour = market("detour");
    const clean = { ...detour, mistakes: 0 };
    const bumped = { ...detour, mistakes: 1 };
    expect(lot(clean, 0).base - lot(bumped, 0).base).toBe(22);
    expect(roadPlan(detour)[0].lane).toBe(
      (detour.seed + (detour.tours ?? 0) * 23 + detour.log.length * 11) % 2 ? 2 : 0,
    );
    const board = market("referral");
    const control = market("photo");
    const touched = testDrive(board).area;
    expect(lot({ ...board, touched }, 0).chance).toBe(
      Math.min(100, lot({ ...control, touched }, 0).chance + 20),
    );
    expect(lot(board, 0).chance).toBe(lot(control, 0).chance);
  });
  it("촬영료는 첫 작업에 한 번, 유리 작업은 전부 성공한 차에만 구매 후보가 생긴다", () => {
    const photo = market("photo");
    expect(serviceValue({ ...photo, service: { step: 1, hits: 1 } })).toBe(33);
    expect(serviceValue({ ...photo, service: { step: 2, hits: 2 } })).toBe(42);
    const glass = market("glass");
    expect(serviceOrder(glass)[0]).toBe(0);
    expect(lot({ ...glass, service: { step: 3, hits: 3 } }, 0).interested).toBe(
      lot({ ...glass, service: { step: 3, hits: 2 } }, 0).interested + 1,
    );
    const overflow = market("overflow");
    expect(lot(overflow, hot(overflow)).premium).toBe(0);
    expect(lot(overflow, (hot(overflow) + 1) % 4).premium).toBe(38);
  });
  it("배송 주문은 원하는 차종과 주행 결과에 따라 바뀌고 특별전에는 주행거리가 긴 세단도 들어간다", () => {
    const control = market("photo");
    expect(lot(market("courier"), 0).fleet - lot(control, 0).fleet).toBe(76);
    const flowers = market("flowers");
    for (const mistakes of [0, 1]) {
      expect(lot({ ...flowers, mistakes }, 2).fleet - lot({ ...control, mistakes }, 2).fleet).toBe(
        mistakes ? 0 : 45,
      );
    }
    const show = [0, 1, 2, 3, 4].map((seed) => market("show", seed)).find((s) => lot(s, 1).mileage > 5)!;
    const fixed = act(drive(act(show, { kind: "buy", i: 1 })), { kind: "repair" });
    expect(act(fixed, { kind: "sell", mode: "collector" }).phase).toBe("receipt");
  });
});
