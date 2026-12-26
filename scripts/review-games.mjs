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
const common = [
  "src/app/games",
  "scripts/qa-arcade.mjs",
  ...readdirSync("src/games")
    .filter((s) => !names.includes(s))
    .map((s) => "src/games/" + s),
];
const hashes = {};
for (const [group, games] of Object.entries(groups)) {
  const paths = [
    ...common,
    "scripts/qa-" + group + ".mjs",
    ...games.flatMap((k) => ["src/games/" + k, "public/games-art/" + k + ".png"]),
  ];
  hashes[group] = {
    game: digest(paths),
    notes: digest([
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
