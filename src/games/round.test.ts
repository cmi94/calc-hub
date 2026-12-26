import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { events as bun } from "./bun/events";
import { events as career } from "./career/events";
import { events as home } from "./home/events";
import { events as dealer } from "./dealer/events";
import { events as chicken } from "./chicken/events";
import { events as love } from "./love/events";
import { events as life } from "./life/events";
import { taskFor } from "./bun/events";
const decks = { bun, career, home, dealer, chicken, love, life };
it("게임마다 별개로 적용되는 사건 100장의 번호와 제목, 상황 설명과 규칙을 확인한다", () => {
  const cards = Object.values(decks).flat();
  expect(cards.length).toBe(100);
  expect(new Set(cards.map((c) => c.id)).size).toBe(100);
  expect(new Set(cards.map((c) => c.title)).size).toBe(100);
  for (const [game, deck] of Object.entries(decks)) {
    expect(deck).toHaveLength(game === "bun" ? 28 : 12);
    for (const c of deck) {
      expect(c.id.startsWith(game + "-"), c.id).toBe(true);
      expect(c.story.trim().length, c.id).toBeGreaterThan(25);
      expect(c.rule.trim().length, c.id).toBeGreaterThan(15);
    }
  }
});
it("공개 목록의 사건과 추가 일감이 실제 게임과 같다", () => {
  const rows = readFileSync("docs/game-review/event-list.md", "utf8")
    .split(/\r?\n/)
    .filter((l) => /^\| \d+ /.test(l));
  const cards = Object.values(decks).flat();
  expect(rows).toEqual(
    cards.map(
      (c, i) =>
        "| " +
        (i + 1) +
        " | " +
        c.title +
        " | " +
        c.story +
        " | " +
        c.rule +
        " |" +
        (i < bun.length ? " " + taskFor(bun[i]) + " |" : ""),
    ),
  );
});

it("모든 추가 일감의 수량 단위를 쓴다", () => {
  for (const c of bun) expect(taskFor(c)).toMatch(/\d+(?:팀|마리|회)$/);
});
