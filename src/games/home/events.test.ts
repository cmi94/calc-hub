import { prepare, pickUp, review, confirm, phase } from "../career/turn";
import { quarterlyReport, positionCost } from "./engine";
import { expect, it } from "vitest";
import { events } from "./events";
import { home, blueprint, placement, eventAction, neighborhood, decisions } from "./engine";

it.each(events.map((card, id) => [card.id, id] as const))(
  "%s 배치에 따라 이웃 활동이 한 계절만 열린다",
  (_, id) => {
    let s = { ...home.create(1), q: 1, cards: [id] };
    const card = events[id];
    const { seats } = neighborhood(s)!;
    const leak = blueprint(s).leak;
    expect(home.advance(s, eventAction)).toBe(s);
    s = home.advance(s, placement(3, leak));
    expect(neighborhood(s)?.seats).toEqual(seats);
    expect(home.advance(s, eventAction)).toBe(s);
    const item = blueprint(s).wish;
    const declined = home.advance(
      s,
      placement(
        item,
        s.room.findIndex((_, i) => !seats.includes(i)),
      ),
    );
    expect(home.advance(declined, eventAction)).toBe(declined);
    expect(declined.diary.at(-1)).toContain(card.fallback);
    const placed = home.advance(s, placement(item, seats[0]));
    const invitation = decisions(placed).find((x) => x.id === eventAction)!;
    expect(invitation.title).toBe(card.activity.title);
    const accepted = home.advance(placed, eventAction);
    expect(accepted.cash).toBe(placed.cash + invitation.delta);
    expect(accepted.ease).toBe(invitation.ease);
    expect(accepted.diary.at(-1)).toContain(card.activity.reason);
    expect(home.advance(accepted, eventAction)).toBe(accepted);
    expect(neighborhood(accepted)?.card.id).not.toBe(card.id);
  },
);

it("남은 칸에서만 초대 자리를 정하고 전체 경로의 중복과 재추첨을 막는다", () => {
  const start = home.create(1);
  expect(neighborhood(start)).toBeNull();
  const preview = (round: number, act: number) =>
    home.advance(home.advance(home.create(round), placement(0, 12)), act).cards;
  expect(preview(1, 0)).toEqual(preview(1, 0));
  expect(preview(1, 0)).not.toEqual(preview(1, 1));
  expect(preview(1, 0)).not.toEqual(preview(2, 0));
  let s = start;
  while (!home.done(s)) {
    const seats = neighborhood(s)?.seats;
    if (seats) {
      expect(seats).toHaveLength(2);
      for (const cell of seats) expect(s.room[cell]).toBe(-1);
    }
    const { leak } = blueprint(s);
    if (leak >= 0) s = home.advance(s, placement(3, leak));
    s = home.advance(s, placement(blueprint(s).wish, seats?.[0] ?? 12));
    expect(s.placed).toBe(true);
    s = home.advance(s, 0);
  }
  expect(new Set(s.cards).size).toBe(11);
  expect(neighborhood(s)).toBeNull();
  expect(new Set(events.map((e) => e.id)).size).toBe(12);
});

it("물건을 든 뒤에만 사건이 시작되고 활동 마감 확정 전에는 계절이 흐르지 않는다", () => {
  let s = home.create(1);
  const planned = home.advance(s, prepare),
    free = home.advance(s, prepare + 1);
  expect(positionCost(planned, 0, 13).tip - positionCost(free, 0, 13).tip).toBe(60);
  expect(positionCost(free, 0, 0).tip - positionCost(planned, 0, 0).tip).toBe(60);
  for (let i = 0; i < 12; i++) {
    expect(phase(s.turn, false)).toBe("prep");
    const play = home.advance(s, prepare + (i % 2));
    expect(neighborhood(play)).toBeNull();
    expect(home.advance(play, placement(0, 12))).toBe(play);
    expect(home.advance(play, confirm)).toBe(play);
    expect(home.advance(play, prepare)).toBe(play);
    let open = home.advance(play, pickUp + blueprint(play).tray[0]);
    expect(neighborhood(open)).toBeTruthy();
    expect(open.cards).toHaveLength(i + 1);
    const { leak } = blueprint(open);
    if (leak >= 0) open = home.advance(open, placement(3, leak));
    expect(home.advance(open, review)).toBe(open);
    const item = blueprint(open).wish;
    const held = home.advance(open, pickUp + item);
    expect(held.cards).toEqual(open.cards);
    const placed = home.advance(held, placement(item, neighborhood(held)!.seats[0]));
    expect(home.advance(placed, eventAction)).toBe(placed);
    const pending = home.advance(placed, review + eventAction);
    expect(phase(pending.turn, true)).toBe("close");
    expect(pending.q).toBe(i);
    expect(home.done(pending)).toBe(false);
    expect(home.advance(pending, review)).toBe(pending);
    s = home.advance(pending, confirm);
    expect(s).toEqual(quarterlyReport(pending));
    expect(s.q).toBe(i + 1);
    expect(home.advance(s, confirm)).toBe(s);
  }
  expect(new Set(s.cards).size).toBe(12);
  expect(home.done(s)).toBe(true);
});
