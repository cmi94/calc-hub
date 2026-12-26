import { describe, expect, it } from "vitest";
import {
  checkCost,
  days,
  isState,
  lot,
  opening,
  roadPlan,
  rating,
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
  carry,
  awarded,
  type State,
} from "./engine";

function drive(s: State) {
  return act(s, { kind: "drive", misses: 0 });
}
function play(seed: number) {
  let s = start(seed);
  const states: State[] = [];
  for (let i = 0; i < days; i++) {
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
    states.push(s);
    s = act(s, { kind: "next" });
  }
  return states;
}

describe("항구 경매장", () => {
  it("점검 뒤 손질하고, 시세와 각 고객 제안이 달라지며, 작업 재사용을 막는다", () => {
    const s = drive(act(start(20), { kind: "buy", i: 1 }));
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
    const s = act(m, { kind: "buy", i: 1 });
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
    const base = start(91);
    const checked = act(base, { kind: "inspect", i: 0 });
    expect(checked.cash).toBe(opening - checkCost);
    expect(act(checked, { kind: "inspect", i: 0 })).toBe(checked);
    expect(lot(checked, 0).defect).toEqual(lot(base, 0).defect);
    expect(act(checked, { kind: "buy", i: 3 })).toBe(checked);
    expect(drive(act({ ...checked, cash: 0 }, { kind: "buy", i: 0 })).phase).toBe("market");
  });
  it("시승 손님 단서에 맞는 부위를 찾으면 예산이 늘고 재시도는 차단된다", () => {
    const s = drive(act(start(124), { kind: "buy", i: 1 }));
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
    const improved = { ...s, owned: [0, 1] };
    expect(lot(improved, 0).seen).toBe(true);
    expect(lot(improved, 0).cost).toBeLessThan(lot(s, 0).cost);
    const fixed = act(drive(act(improved, { kind: "buy", i: 0 })), { kind: "repair" });
    expect(lot(fixed, 0).grade).toBe(lot(fixed, 0).base + rating(fixed));
    expect(act(fixed, { kind: "repair" })).toBe(fixed);
  });
  it("두 대와 다섯 대에서 새로운 장소, 차종, 고객 계약이 열린다", () => {
    const states = play(0);
    expect(states.map(rank)).toEqual([0, 1, 1, 1, 2, 2, 2, 2]);
    const van = drive(act(act(states[1], { kind: "next" }), { kind: "buy", i: 2 }));
    expect(van.phase).toBe("sale");
    expect(act(van, { kind: "sell", mode: "fleet" }).phase).toBe("receipt");
    const coupe = drive(act(act(states[4], { kind: "next" }), { kind: "buy", i: 3 }));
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
