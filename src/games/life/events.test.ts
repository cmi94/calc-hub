import { expect, it } from "vitest";
import { crossingEvent, events } from "./events";
import { chooseLife, readLife } from "./journey";
import { moveOne, walker, walkPlan, stampValue } from "./walk";

it("환승이나 재접속으로 사건을 바꿀 수 없고 확정된 선택과 출발 표에 따라 순서가 바뀐다", () => {
  const first = chooseLife(readLife(null), 0);
  const card = crossingEvent(first);
  expect(card).not.toEqual(crossingEvent({ ...first, seed: 1 }));
  expect(card).not.toEqual(crossingEvent({ ...first, history: [1] }));
  expect(card).toEqual(crossingEvent(readLife(JSON.stringify(first))));
  expect(crossingEvent(readLife(null))?.id).toBe("life-school");
  expect(crossingEvent({ ...first, history: Array(13).fill(0) })).toBeUndefined();
});

it.each([0, 1, 2])("출발표 %i · 12개 사건 모두 원래 길과 별이 있는 길의 동작을 대조한다", (seed) => {
  const seen = new Set<string>();
  for (let step = 1; step <= 12; step++) {
    const card = crossingEvent({ seed, history: Array(step).fill(seed) })!;
    seen.add(card.id);
    expect(card.used).not.toBe(card.usual);
    // These captions remain visible after delivery. Only the walker should give directions.
    expect([card.used, card.usual].join(" ")).not.toMatch(/깃발|기다린다|기다리고 있다/);
    for (const shortcuts of [false, true]) {
      const p = walkPlan(step, seed, seed, step === 11 ? 5 : 3, 0, shortcuts, card);
      expect([p.bridge, p.alternate]).not.toContain(p.star);
      const standard = { ...walker(), x: p.bridge, y: 4 };
      const special = { ...walker(), x: p.star, y: 4 };
      const cross = (m: typeof standard, train = false) => moveOne(m, p, { x: m.x, y: 3 }, train);
      if (p.need) {
        expect(cross(standard)).toBe(false);
        standard.carrying = true;
      }
      if (p.rails) expect(cross(standard, true)).toBe(false);
      expect(cross(standard)).toBe(true);
      expect(standard.crossing).toBe("ordinary");
      expect(stampValue(standard)).toBe(0);
      if (card.service === "relay") {
        expect(p.relay).toBe(true);
        expect(cross(special)).toBe(false);
        special.carrying = true;
      }
      expect(cross(special, true)).toBe(true);
      expect(special.crossing).toBe("star");
      expect(special.letter).toBe(card.service === "letter");
      expect(special.carrying).toBe(p.need);
      expect(special.given).toBe(card.service === "relay");
      expect(stampValue(special)).toBe(card.service === "relay" ? 2 : card.service === "letter" ? 1 : 0);
      // Returning from a crossing must not claim the other route as a second result.
      moveOne(standard, p, { x: p.bridge, y: 4 }, false);
      for (let i = 0; i < 8 && standard.x !== p.star; i++) moveOne(standard, p, { x: p.star, y: 4 }, false);
      expect(cross(standard)).toBe(true);
      expect(standard.crossing).toBe("ordinary");
      expect(stampValue(standard)).toBe(0);
    }
  }
  expect(seen.size).toBe(events.length);
  expect(events).toHaveLength(12);
});
