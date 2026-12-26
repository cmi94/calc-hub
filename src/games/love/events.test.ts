import { expect, it } from "vitest";
import { cameraEvent, events, leverProgress } from "./events";
import { aim, cameraRun, composition, expose, focusRadius, useTool } from "./camera";
import { freshLove, chooseLove, readLove } from "./story";

it("촬영 사건은 확정한 답으로만 바뀌며 촬영, 인화, 재시도 때 다시 뽑지 않는다", () => {
  const seen = new Set<string>();
  expect(cameraEvent([], 0)?.id).toBe("love-badges");
  expect(cameraEvent(Array(8).fill(0), 0)).toBeUndefined();
  for (let runs = 0; runs < 12; runs++) {
    let save = { ...freshLove, runs };
    const current = new Set<string>();
    for (let t = 1; t < 8; t++) {
      save = chooseLove(save, 0);
      const card = cameraEvent(save.history, save.runs)!;
      seen.add(card.id);
      current.add(card.id);
      const restored = readLove(JSON.stringify(save));
      expect(cameraEvent(restored.history, restored.runs)).toEqual(card);
    }
    expect(current.size).toBe(7);
  }
  expect(seen.size).toBe(12);
  expect(cameraEvent([0], 0)).not.toEqual(cameraEvent([1], 0));
  expect(cameraEvent([0, 0], 0)).not.toEqual(cameraEvent([0, 1], 0));
  expect(leverProgress(-20)).toBe(0);
  expect(leverProgress(138)).toBe(0.5);
  expect(leverProgress(220)).toBe(1);
});

it.each(events)("$title · 도구를 쓰거나 평소처럼 찍을 수 있다", (card) => {
  const m = cameraRun(1, 0),
    other = cameraRun(1, 0);
  expect(card.used).not.toBe(card.candid);
  expect(useTool(m, card.effect)).toBe(true);
  expect(useTool(m, card.effect)).toBe(false);
  const pose = composition(m).heads[0];
  m.clock = other.clock = 1;
  if (card.effect === "steady") {
    expect(composition(m).heads[0]).toEqual(pose);
    expect(composition(other).heads[0]).not.toEqual(pose);
  }
  if (card.effect === "wide") {
    expect(focusRadius(m)).toBeGreaterThan(focusRadius(other));
    for (const shot of [m, other]) {
      const p = composition(shot).heads[0];
      aim(shot, { ...p, x: p.x + 65 }, true);
      expose(shot, 40, true);
    }
    expect(m.focus).toBeGreaterThan(0);
    expect(other.focus).toBe(0);
  }
  for (const shot of [m, other]) {
    aim(shot, composition(shot).heads[0], true);
    expose(shot, 50, true);
  }
  if (card.effect === "quick" || card.effect === "steady") expect(m.focus).toBeGreaterThan(other.focus);
  if (card.effect === "hold") {
    for (const shot of [m, other]) expose(shot, 50, false);
    expect(m.focus).toBeGreaterThan(0);
    expect(other.focus).toBe(0);
  }
  for (const shot of [m, other]) {
    for (let i = 0; i < 15; i++) {
      aim(shot, composition(shot).heads[0], true);
      expose(shot, 60, true);
    }
    expect(shot.phase).toBe("done");
    expect(useTool(shot, card.effect)).toBe(false);
  }
});
