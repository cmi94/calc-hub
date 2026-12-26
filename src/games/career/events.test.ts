import { prepare, dispatch, review, confirm, phase } from "./turn";
import { annualReport } from "./engine";
import { expect, it } from "vitest";
import { events } from "./events";
import { career, fee, order, walkAction, workEvent, deliveryForecast, type Career } from "./engine";

function send(s: Career, special: boolean) {
  while (order(s).target !== -1) {
    const { target, stations } = order(s);
    const branch = workEvent(s);
    const cell = special && branch?.open ? branch.cell : stations[target];
    const next = career.advance(s, walkAction(s, cell));
    expect(next.work.step).toBe(s.work.step + 1);
    s = next;
  }
  return s;
}

it.each(events.map((card, id) => [card.id, id] as const))(
  "%s 특별 작업대와 기존 경로를 분리한다",
  (_, id) => {
    for (const rank of [0, 1, 2, 3, 4]) {
      const s = { ...career.create(1), year: 1, rank, cards: [id] };
      const branch = workEvent(s)!;
      expect(order(s).stations).not.toContain(branch.cell);
      expect(branch.card).toBe(events[id]);
      if (!branch.open) expect(career.advance(s, 400 + branch.cell)).toBe(s);
      expect(career.advance(s, 100 + branch.cell).work.special).toBe(false);
      const normal = send(s, false),
        alternate = send(s, true);
      expect(deliveryForecast(s).needed).toBeLessThanOrEqual(
        Math.min(normal.work.steps, alternate.work.steps),
      );
      expect(alternate.work.special).toBe(true);
      expect(fee(alternate) - fee({ ...alternate, work: { ...alternate.work, special: false } })).toBe(
        branch.card.bonus,
      );
      expect(career.advance(alternate, 400 + branch.cell)).toBe(alternate);
      expect(career.advance(normal, 2).journal.at(-1)).toContain(branch.card.regular);
      expect(career.advance(alternate, 2).journal.at(-1)).toContain(branch.card.result);
    }
  },
);

it("기록 재생 중 같은 사건을 고정하고 이전 결정과 재입사에 따라 바꾼다", () => {
  const start = career.create(1);
  expect(workEvent(start)).toBeNull();
  const preview = (round: number, choice: number) =>
    career.advance(send(career.create(round), false), choice).cards;
  expect(preview(1, 0)).toEqual(preview(1, 0));
  expect(preview(1, 0)).not.toEqual(preview(1, 1));
  expect(preview(1, 0)).not.toEqual(preview(2, 0));
  let s = start;
  while (!career.done(s)) s = career.advance(send(s, true), 2);
  expect(new Set(s.cards).size).toEqual(11);
  expect(workEvent(s)).toBeNull();
  expect(new Set(events.map((e) => e.id)).size).toBe(12);
});

it("준비와 주문서 수령, 결산 확정이 별개이며 각 해에 한 번만 적용된다", () => {
  let s = career.create(1);
  for (let i = 0; i < 12; i++) {
    expect(phase(s.turn, false)).toBe("prep");
    const regular = career.advance(s, prepare);
    const cart = career.advance(s, prepare + 1);
    expect(order(cart).limit - order(regular).limit).toBe(2);
    const play = i % 2 ? cart : regular;
    expect(workEvent(play)).toBeNull();
    expect(career.advance(play, 100)).toBe(play);
    expect(career.advance(play, confirm)).toBe(play);
    expect(career.advance(play, prepare + 1)).toBe(play);
    const open = career.advance(play, dispatch);
    expect(workEvent(open)).toBeTruthy();
    expect(open.cards).toHaveLength(i + 1);
    expect(career.advance(open, dispatch)).toBe(open);
    expect(career.advance(open, review + 2)).toBe(open);
    const delivered = send(open, true);
    expect(career.advance(delivered, 2)).toBe(delivered);
    const pending = career.advance(delivered, review + 2);
    expect(phase(pending.turn, true)).toBe("close");
    expect(pending.year).toBe(i);
    expect(career.done(pending)).toBe(false);
    expect(career.advance(pending, review)).toBe(pending);
    s = career.advance(pending, confirm);
    expect(s).toEqual(annualReport(pending));
    expect(s.year).toBe(i + 1);
    expect(career.advance(s, confirm)).toBe(s);
  }
  expect(new Set(s.cards).size).toBe(12);
  expect(career.done(s)).toBe(true);
});
