import { expect, it } from "vitest";
import * as e from "./engine";

function morning() {
  const s = e.prepareDay({ ...e.initial(), day: 3, cash: 10000 });
  expect(e.purchase(s, [3, 1, 1, 0, 0, 1])).toBe(true);
  expect(e.beginPrep(s)).toBe(true);
  return s;
}

it("셋째 날 반죽 세 봉으로 세 가지 맛을 세 마리씩 만든다", () => {
  const s = morning();
  expect(s.invoice).toBe(3690);
  expect(s.stock).toEqual([450, 45, 45, 0, 0, 45]);
  for (const id of [0, 1, 4]) {
    expect(e.sweep(s, 0, 2, "empty")).toBe(3);
    expect(e.sweep(s, 0, 2, "oiled")).toBe(3);
    s.selected = id;
    expect(e.sweep(s, 0, 2, "fill")).toBe(3);
    e.tick(s, 1100);
    expect(e.sweep(s, 0, 2, "flip")).toBe(3);
    e.tick(s, 1100);
    expect(e.sweep(s, 0, 2, "ready")).toBe(3);
    expect(e.phase(s, 0).name).toBe("empty");
  }
  expect(s.tray.filter(Boolean).map((b) => b!.menu)).toEqual([0, 0, 0, 1, 1, 1, 4, 4, 4]);
  expect(s.stock).toEqual([0, 0, 0, 0, 0, 0]);
  expect(e.startServing(s)).toBe(true);
  expect(s.street?.offerings).toEqual([0, 1, 4]);
});

it("기름칠만 한 틀은 타지 않고 재료를 쓰지 않는다. 쓸기는 같은 단계에만 적용된다", () => {
  const s = morning();
  const before = s.stock.slice();
  expect(e.tap(s, 1)).toBe("oil");
  e.tick(s, 60000);
  expect(e.phase(s, 1).name).toBe("oiled");
  expect(e.sweep(s, 0, 2, "empty")).toBe(2);
  expect(s.stock).toEqual(before);
  expect(s.made).toBe(0);
  expect(e.tap(s, 1)).toBe("pour");
  expect(e.sweep(s, 2, 0, "oiled")).toBe(2);
  for (const [pan, id] of [4, 1, 0].entries()) {
    s.selected = id;
    expect(e.tap(s, pan)).toBe("fill");
    expect(s.slot[pan]?.menu).toBe(id);
  }
  expect(s.stock).toEqual([300, 30, 30, 0, 0, 30]);
  e.tick(s, 4000);
  expect(e.tap(s, 0)).toBe("miss");
  expect(e.tap(s, 0)).toBe("oil");
});

it("준비로 돌아가 틀을 늘려도 기름칠한 위치만 남는다", () => {
  const s = morning();
  e.tap(s, 2);
  expect(e.backToPrep(s)).toBe(true);
  const a = e.replan(s, { ...s.shop, level: 2, tools: [2] }, 3);
  expect(a.oiled).toEqual([false, false, true, false]);
  expect(e.beginPrep(a)).toBe(true);
  expect(e.tap(a, 2)).toBe("pour");
  expect(e.tap(a, 1)).toBe("oil");
  expect(e.backToPrep(a)).toBe(true);
  expect(e.replan(a, a.shop, 1).oiled).toEqual([false, true, false, false]);
});

it.each([0, 1, 4])("재료 번호 %i 하나만 준비하면 그 맛만 주문한다", (id) => {
  const s = e.prepareDay({ ...e.initial(), day: 3, cash: 10000 });
  const cart = [2, 0, 0, 0, 0, 0];
  cart[id + 1] = 2;
  expect(e.purchase(s, cart)).toBe(true);
  expect(s.selected).toBe(id);
  expect(e.startServing(s, () => 0.2)).toBe(true);
  e.tick(s, 40000);
  expect(s.orders.length).toBeGreaterThan(1);
  expect(s.orders.every((o) => o.menu === id)).toBe(true);
});

it("기본·천천히·빠르게 모두 종전보다 10% 느리며 반죽은 실제 4초에 탄다", () => {
  expect(e.playRate(false, false)).toBe(0.9);
  expect(e.playRate(true, false)).toBeCloseTo(0.65 * 0.9);
  expect(e.playRate(false, true)).toBeCloseTo(3 * 0.9);
  const s = morning();
  e.tap(s, 0);
  e.tap(s, 0);
  e.tick(s, 3900 * e.playRate(false, false));
  expect(e.phase(s, 0).name).toBe("fill");
  e.tick(s, 100 * e.playRate(false, false));
  expect(e.phase(s, 0).name).toBe("burn");
});
