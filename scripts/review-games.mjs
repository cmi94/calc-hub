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
  "benchmark.md",
  "steam-100.md",
  "board-100.md",
  "board-tags.json",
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
  }
  assert.equal(Object.keys(tags).length, 100, "보드게임 태그 수 확인");
}
checkBenchmarks();
checkPlaytime();
const common = [
  "src/app/games",
  "scripts/qa-arcade.mjs",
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
    "scripts/pace-" + group + ".mjs",
    ...games.flatMap((k) => ["src/games/" + k, "public/games-art/" + k + ".png"]),
  ];
  hashes[group] = {
    game: digest(paths),
    notes: digest([
      ...evidence,
      root + "/" + group + ".md",
      root + "/" + group + "-text.md",
      ...(group === "bun" ? [root + "/bun-sources.md"] : []),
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
      assert.ok(
        item?.playPassed === 10 &&
          item.textPassed === 10 &&
          item.references >= 10 &&
          item.independent &&
          item.openIssues === 0,
        key + " 검수 미완료",
      );
    }
  }
  console.log("Game review records match all 7 games.");
}
