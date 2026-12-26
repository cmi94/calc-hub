// A changed game cannot silently reuse the previous release's independent review.
// The digest identifies the reviewed input. It cannot judge fun or replace a reviewer.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import assert from "node:assert/strict";

const root = "docs/game-review";
const groups = {
  bun: ["bun"],
  "career-home": ["career", "home"],
  "dealer-chicken": ["dealer", "chicken"],
  "love-life": ["love", "life"],
};
const names = Object.values(groups).flat();
function list(path) {
  if (statSync(path).isFile()) return [path];
  return readdirSync(path).flatMap((p) => list(path + "/" + p));
}
function digest(paths) {
  const hash = createHash("sha256");
  for (const path of paths.flatMap(list).sort()) {
    const raw = readFileSync(path);
    hash
      .update(path + "\0")
      .update(path.endsWith(".png") ? raw : raw.toString("utf8").replaceAll("\r\n", "\n"))
      .update("\0");
  }
  return hash.digest("hex");
}
const evidence = [
  "capital.md",
  "capital-qa.md",
  "capital-play-check.md",
  "capital-touch-check.md",
  "rush.md",
  "rush-qa.md",
  "rush-play-check.md",
  "rush-touch-check.md",
  "opening.md",
  "opening-qa.md",
  "bun-opening-check.md",
  "reset-work-check.md",
  "reset-story-check.md",
  "events.md",
  "event-list.md",
  "event-board.md",
  "event-sim.md",
  "event-qa.md",
  "event-bun-check.md",
  "event-work-check.md",
  "event-shop-check.md",
  "event-story-check.md",
  "benchmark.md",
  "steam-100.md",
  "board-100.md",
  "board-tags.json",
  "ui.md",
  "ui-qa.md",
  "ui-steam.md",
  "ui-board.md",
  "ui-shop-check.md",
  "ui-story-check.md",
  "qa.md",
  "playtime.md",
  "playtime.json",
].map((file) => root + "/" + file);

function checkPlaytime() {
  const records = JSON.parse(readFileSync(root + "/playtime.json", "utf8"));
  for (const run of ["before", "after", "brisk"]) {
    for (const game of names) {
      const { result, laps } = records[run][game];
      const label = run + " " + game;
      assert.equal(result.game, game);
      assert.equal(result.speed, run === "brisk" ? 1.8 : 1);
      assert.ok(result.ending?.trim() && laps.length, label + " 결말 또는 구간 누락");
      assert.ok(
        laps.every((lap) => lap.name && lap.seconds > 0),
        label + " 구간 확인",
      );
      // The clock omits the final sub-50ms gap after the last lap. Laps are rounded to ms.
      const elapsed = laps.reduce((sum, lap) => sum + lap.seconds, 0);
      assert.ok(Math.abs(elapsed - result.seconds) < 0.051 + laps.length * 0.0005, label + " 시간 합계");
      for (const field of ["reading", "thinking", "reaction", "other"]) {
        const total = laps.reduce((sum, lap) => sum + lap[field], 0);
        assert.ok(Math.abs(total - result[field]) < 0.001, label + " " + field);
      }
    }
  }
}
function checkBenchmarks() {
  const tags = JSON.parse(readFileSync(root + "/board-tags.json", "utf8"));
  for (const [filename, pattern] of [
    ["steam-100.md", /store\.steampowered\.com\/app\/(\d+)\//],
    ["board-100.md", /boardgamegeek\.com\/boardgame\/(\d+)\)/],
  ]) {
    const rows = readFileSync(root + "/" + filename, "utf8")
      .split(/\r?\n/)
      .filter((r) => /^\| \d+ \|/.test(r));
    const ids = rows.map((r) => {
      const id = r.match(pattern)?.[1];
      assert.ok(id, filename + " 작품 출처 누락");
      if (filename === "steam-100.md") {
        assert.ok(
          r.includes("steamcommunity.com/app/" + id + "/reviews/") && /\d시간\]/.test(r),
          "리뷰 시간 누락 " + id,
        );
      } else {
        assert.ok(tags[id]?.length && /\d분 \|/.test(r), "한 판 시간 또는 규칙 누락 " + id);
      }
      assert.match(r, / \| (붕어빵|직장|내 집|딜러|치킨|연애|인생) \|$/, "적용 대상 누락");
      return id;
    });
    assert.equal(ids.length, 100, filename + " 사례 수 확인");
    assert.equal(new Set(ids).size, 100, filename + " 중복 작품");
    const ui = "ui-" + filename.replace("-100", "");
    const uiIds = readFileSync(root + "/" + ui, "utf8")
      .split(/\r?\n/)
      .filter((r) => /^\| \d+ \|/.test(r))
      .map((r) => {
        const cells = r
          .split("|")
          .slice(1, -1)
          .map((cell) => cell.trim());
        assert.ok(cells.length >= 7 && cells.every(Boolean), ui + " 근거 또는 적용 제안 누락");
        return r.match(pattern)?.[1];
      });
    assert.deepEqual(uiIds, ids, ui + " 원본 작품 목록과 순서 확인");
  }
  assert.equal(Object.keys(tags).length, 100, "보드게임 태그 수 확인");
}
function checkRounds() {
  for (const [name, start, n] of [
    ["event-board", 1, 50],
    ["event-sim", 51, 50],
    ["event-list", 1, 100],
  ]) {
    const rows = readFileSync(root + "/" + name + ".md", "utf8")
      .split(/\r?\n/)
      .filter((r) => /^\| \d+ /.test(r));
    assert.equal(rows.length, n, name + " 사례 누락");
    rows.forEach((r, i) => {
      assert.ok(r.startsWith("| " + (start + i) + " |"), name + " 번호");
      if (name !== "event-list") assert.match(r, /\]\(https:\/\//, name + " 근거 누락");
    });
  }
}
checkRounds();
checkBenchmarks();
checkPlaytime();
function checkUiReview() {
  for (const [name, games, count, start = 1] of [
    ["fire-play-check", 1, 10],
    ["fire-touch-check", 1, 10, 11],
    ["oil-play-check", 1, 10],
    ["oil-touch-check", 1, 10, 11],
    ["service-play-check", 1, 10],
    ["service-touch-check", 1, 10, 11],
    ["quiet-play-check", 1, 10],
    ["quiet-touch-check", 1, 10, 11],
    ["capital-play-check", 1, 10],
    ["capital-touch-check", 1, 10, 11],
    ["rush-play-check", 1, 10],
    ["rush-touch-check", 1, 10, 11],
    ["bun-opening-check", 1, 20],
    ["reset-work-check", 3, 10],
    ["reset-story-check", 3, 10],
    ["event-bun-check", 1, 20],
    ["event-work-check", 2, 10],
    ["event-shop-check", 2, 10],
    ["event-story-check", 2, 10],
    ["ui-shop-check", 3, 10],
    ["ui-story-check", 4, 10],
    ["bun-stock-check", 1, 20],
  ]) {
    const rows = readFileSync(root + "/" + name + ".md", "utf8")
      .split(/\r?\n/)
      .filter((line) => /^\| \d+ /.test(line));
    assert.equal(rows.length, games * count, name + " 검수 회차 누락");
    rows.forEach((line, index) => {
      assert.equal(Number(line.match(/^\| (\d+) /)?.[1]), (index % count) + start, name + " 검수 번호");
      if (
        name === "bun-stock-check" ||
        name === "bun-opening-check" ||
        name.startsWith("event-") ||
        name.startsWith("fire-") ||
        name.startsWith("oil-") ||
        name.startsWith("service-") ||
        name.startsWith("quiet-") ||
        name.startsWith("capital-") ||
        name.startsWith("rush-") ||
        name.startsWith("reset-")
      )
        assert.match(
          line,
          /\| (?:수정 후 )?통과 \/ (?:수정 후 )?통과 \|$/,
          "조작·문구 검수 보류 " + (index + 1),
        );
    });
  }
  const runs = JSON.parse(readFileSync(root + "/bun-playtime.json", "utf8"));
  for (const [key, speed] of [
    ["standard", 1],
    ["brisk", 1.8],
  ]) {
    const { result, laps, days } = runs[key];
    assert.equal(result.ending, "겨울 이야기 완성");
    assert.equal(result.speed, speed);
    assert.ok(
      laps.length >= 4 && days.length >= 4 && days.every((row, i) => row.day === i + 1 && row.fills > 0),
    );
    assert.ok(Math.abs(laps.reduce((sum, lap) => sum + lap.seconds, 0) - result.seconds) < 0.06);
  }
}
checkUiReview();
const common = [
  "src/app/games",
  "scripts/qa-arcade.mjs",
  "scripts/qa-reset.mjs",
  "scripts/qa-library.mjs",
  "scripts/pace.mjs",
  ...readdirSync("src/games")
    .filter((s) => !names.includes(s))
    .map((s) => "src/games/" + s),
];
const hashes = {};
for (const [group, games] of Object.entries(groups)) {
  const paths = [
    ...common,
    "scripts/qa-" + group + ".mjs",
    ...(group === "bun" ? ["scripts/qa-stand.mjs", "scripts/qa-bun-hud.mjs"] : []),
    "scripts/pace-" + group + ".mjs",
    ...games.flatMap((k) => ["src/games/" + k, "public/games-art/" + k + ".png"]),
  ];
  hashes[group] = {
    game: digest(paths),
    notes: digest([
      ...evidence,
      root + "/" + group + ".md",
      root + "/" + group + "-text.md",
      ...(group === "bun"
        ? [
            root + "/fire.md",
            root + "/fire-qa.md",
            root + "/fire-play-check.md",
            root + "/fire-touch-check.md",
            root + "/oil.md",
            root + "/oil-qa.md",
            root + "/oil-play-check.md",
            root + "/oil-touch-check.md",
            root + "/service.md",
            root + "/service-qa.md",
            root + "/service-play-check.md",
            root + "/service-touch-check.md",
            root + "/quiet.md",
            root + "/quiet-qa.md",
            root + "/quiet-play-check.md",
            root + "/quiet-touch-check.md",
            root + "/bun-sources.md",
            root + "/bun-market.md",
            root + "/bun-stock-check.md",
            root + "/bun-playtime.json",
          ]
        : []),
    ]),
  };
}
if (process.argv.includes("--show")) {
  console.log(JSON.stringify(hashes, null, 2));
} else {
  const record = JSON.parse(readFileSync(root + "/release.json", "utf8"));
  for (const [name, pair] of Object.entries(groups)) {
    const current = hashes[name],
      review = record[name];
    assert.ok(
      review && current.game === review.game && current.notes === review.notes,
      name + " 변경됨. docs/game-review/README.md에 따라 다시 검수하세요.",
    );
    for (const key of pair) {
      const item = review.results[key];
      const rounds = key === "bun" ? 20 : 10;
      assert.ok(
        item?.playPassed >= rounds &&
          item.textPassed >= rounds &&
          item.references >= 10 &&
          item.independent &&
          item.openIssues === 0,
        key + " 검수 미완료",
      );
    }
  }
  console.log("Game review records match all 7 games.");
}
