import { describe, expect, it } from "vitest";
import {
  checkCost,
  days,
  isState,
  lot,
  opening,
  quote,
  rank,
  sold,
  start,
  target,
  testDrive,
  tools,
  transition as act,
  type State,
} from "./engine";

function play(seed: number) {
  let s = start(seed);
  const states: State[] = [];
  for (let i = 0; i < days; i++) {
    const offers = Array.from({ length: rank(s) + 2 }, (_, i) => lot(s, i)).filter((c) => c.price <= s.cash);
    const selected = offers[offers.length - 1];
    if (selected) {
      s = act(s, { kind: "buy", i: selected.id });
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
  it("결함을 확인한 뒤 같은 매물이 바뀌거나 재진단 비용이 빠지지 않는다", () => {
    const base = start(91);
    const checked = act(base, { kind: "inspect", i: 0 });
    expect(checked.cash).toBe(opening - checkCost);
    expect(act(checked, { kind: "inspect", i: 0 })).toBe(checked);
    expect(lot(checked, 0).defect).toEqual(lot(base, 0).defect);
    expect(act(checked, { kind: "buy", i: 3 })).toBe(checked);
    expect(act({ ...checked, cash: 0 }, { kind: "buy", i: 0 }).phase).toBe("market");
  });
  it("시승 손님 단서에 맞는 부위를 찾으면 예산이 늘고 재시도는 차단된다", () => {
    const s = act(start(124), { kind: "buy", i: 1 });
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
    const fixed = act(act(improved, { kind: "buy", i: 0 }), { kind: "repair" });
    expect(lot(fixed, 0).grade).toBe(lot(fixed, 0).base);
    expect(act(fixed, { kind: "repair" })).toBe(fixed);
  });
  it("두 대와 다섯 대에서 새로운 장소, 차종, 고객 계약이 열린다", () => {
    const states = play(0);
    expect(states.map(rank)).toEqual([0, 1, 1, 1, 2, 2, 2, 2]);
    const van = act(act(states[1], { kind: "next" }), { kind: "buy", i: 2 });
    expect(van.phase).toBe("sale");
    expect(act(van, { kind: "sell", mode: "fleet" }).phase).toBe("receipt");
    const coupe = act(act(states[4], { kind: "next" }), { kind: "buy", i: 3 });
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
