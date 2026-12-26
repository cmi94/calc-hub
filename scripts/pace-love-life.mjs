// node scripts/pace-love-life.mjs [http://127.0.0.1:4173/games/] [love|life]
// Reenact two reader paths. Only visible controls, no saves, game clock changes, reloads or retries.
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { session } from "./pace.mjs";
const base = new URL(process.argv[2] ?? "http://127.0.0.1:4173/games/");
assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(base.hostname));
const paths = {
  love: [
    "윤슬 · 사진가",
    "웃는 얼굴",
    "내가 우산",
    "그 하품",
    "린 감독과 빈 벽",
    "필름 보관실",
    "둘만의 옥상",
    "오늘부터 우리",
  ],
  life: [
    "대전 중앙시장",
    "주워 온 라디오",
    "친구들과 라디오",
    "선배의 작업실",
    "수리공",
    "낡은 매표기",
    "기찻길 수리소",
    "골목 무료 수리",
    "이웃들과 모임",
    "후배 나루",
    "마지막 수업",
    "나루에게 가게",
    "내가 지켜 온 일",
  ],
};
async function run(browser, slug) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    locale: "ko-KR",
  });
  try {
    await page.route("**/*", (r) =>
      new URL(r.request().url()).origin === base.origin ? r.continue() : r.abort(),
    );
    page.setDefaultTimeout(8000);
    await page.goto(new URL(slug, base).href, { waitUntil: "domcontentloaded" });
    const timer = session(slug),
      game = page.locator("section[data-game=" + slug + "]"),
      canvas = game.locator("[data-ready=true] canvas"),
      isLove = slug === "love";
    await game.locator("[data-kit]:enabled").first().waitFor();
    timer.start();
    for (const [i, pick] of paths[slug].entries()) {
      await game.locator("[data-turn=prep]").waitFor();
      await timer.read(await game.locator("[data-environment]").innerText());
      await timer.read(await game.locator("[data-prepare]").innerText(), 2);
      const kit = isLove ? i % 2 : Number([0, 4, 9].includes(i));
      await game.locator('[data-kit="' + kit + '"]').tap();
      await canvas.waitFor();
      const choices = game.locator("[data-choice]"),
        target = choices.filter({ hasText: pick });
      assert.equal(await target.count(), 1, pick);
      const labels = (await choices.allInnerTexts()).map((s) => s.split("\n")[1]);
      const title = await game.locator("h3").innerText();
      const story = await game
        .locator("h3")
        .evaluate((h) => h.parentElement.querySelector("p")?.innerText || "");
      const cue = await game.locator(isLove ? "[data-phase]" : "[data-gate]").innerText();
      await timer.read([title, story, ...labels, i === 0 ? cue : ""].join(" "), labels.length);
      if (i === 2 && isLove) {
        await timer.move();
        await game.locator("summary").filter({ hasText: "숨은 쪽지" }).tap();
        await timer.read(await game.locator("details[open] p").innerText());
      }
      if (!isLove && [5, 10].includes(i)) {
        await timer.move();
        await game.locator("[data-companion]").tap();
        await timer.read(
          await game
            .locator("[data-companion]")
            .evaluate((el) => el.parentElement.nextElementSibling.innerText),
        );
      }
      const aim = async () => {
        await canvas.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
        const b = await canvas.boundingBox();
        return (x, y) => [b.x + (x * b.width) / 480, b.y + (y * b.height) / (isLove ? 300 : 360)];
      };
      let spot = await aim();
      const drag = async (a, b) => {
        await timer.move();
        await page.mouse.move(...a);
        await page.mouse.down();
        await page.mouse.move(...b, { steps: 14 });
        await page.mouse.up();
      };
      if (isLove) {
        await timer.move();
        await page.touchscreen.tap(...spot(240, 148));
        await timer.read(await game.locator("[data-round-event]").innerText(), 2);
        spot = await aim();
        await drag(spot(68, 260), spot(208, 260));
        const face = [85, 320, 160, 320, 160, 320, 160, 320][i];
        const hold = async (x, y, phase) => {
          await timer.move();
          await page.mouse.move(...spot(x, y));
          await page.mouse.down();
          await game.locator("[data-phase=" + phase + "]").waitFor();
          await page.mouse.up();
        };
        if ([2, 4, 6, 7].includes(i)) await hold(480 - face, 185, "eyes");
        const print = [3, 5, 7].includes(i);
        await hold(face, 144, print ? "print" : "done");
        if (print) {
          if (i === 3) await timer.read(await game.locator("[data-phase]").innerText(), 2);
          const edge = i === 5 ? 448 : 32;
          await drag(spot(edge, 156), spot(480 - edge, 156));
          await game.locator("[data-phase=done]").waitFor();
        }
        if (await game.locator("[data-edit]").count()) {
          await game.locator('[data-stage="love-cut"][data-ready=true] canvas').waitFor();
          await timer.read(await game.locator("[data-edit]").innerText(), 3);
          spot = await aim();
          // Let the cinema keep the umbrella, then save one smile for Yoonseul and make an invitation.
          const [first, last] = i === 2 ? [0, 1] : i === 4 ? [2, 0] : [1, 2];
          await drag(spot(84 + 156 * first, 224), spot(149, 100));
          await drag(spot(84 + 156 * last, 224), spot(331, 100));
          await game.locator("[data-edit]:not([data-edit='0'])").waitFor();
          await timer.read(await game.locator("[data-edit]").innerText());
        }
      } else {
        if (await game.locator("[data-switch]").count()) {
          await timer.read(await game.locator("[data-switch]").innerText(), 2);
          for (const [x, y] of i < 8
            ? [[240, 184]]
            : [
                [320, 222],
                [240, 170],
              ]) {
            await timer.move();
            await page.touchscreen.tap(...spot(x, y));
          }
          // Earn a fare while starting out. Take the riverside express in retirement.
          await timer.move();
          await page.touchscreen.tap(...spot(i < 8 ? 388 : 92, 95));
          await game.locator('[data-stage="life"][data-ready=true] canvas').waitFor();
          spot = await aim();
        }
        // Bridge columns transcribed from the Daejeon screen sequence.
        const bridge = [2, 1, 4, 7, 3, 6, 2, 5, 1, 4, 7, 3, 6][i];
        const left = bridge <= 4;
        const tap = async (x, y) => {
          await timer.move();
          await page.touchscreen.tap(...spot(48 + 48 * x, 108 + 44 * y));
        };
        if (!(await game.locator("[data-round-event]").count())) await tap(4, 4);
        await timer.read(await game.locator("[data-round-event]").innerText(), 2);
        spot = await aim();
        if (i >= 3 && i < 12) {
          await tap(left ? 7 : 1, 5);
          await game.locator("[data-carrying=true]").waitFor();
        }
        await tap(bridge, 3);
        await game
          .locator("[data-gate]")
          .filter({ hasText: /분홍 편지|체크 깃발/ })
          .waitFor();
        if (i >= 6 && i < 12) {
          await tap(left ? 7 : 1, 2);
          await game.locator("[data-given=true]").waitFor();
        }
        if ([0, 4, 9].includes(i)) {
          await tap(bridge, 1);
          await game.locator("[data-letter=true]").waitFor();
        }
        const letter = (await target.innerText())[0],
          idx = "ABCDE".indexOf(letter);
        const door = 4 + (idx - (labels.length - 1) / 2) * (labels.length === 3 ? 3 : 2);
        await tap(door, 0);
      }
      await timer.move();
      await target.tap();
      await timer.read(await game.locator("[data-turn-result]").innerText());
      await timer.move();
      await game.locator("[data-close-turn]").tap();
      timer.lap(i + 1 + " " + pick);
    }
    const end = game.locator("[data-ending] h3");
    timer.end(await end.innerText());
  } finally {
    await page.close();
  }
}
const browser = await chromium.launch();
try {
  await Promise.all(
    (process.argv[3] ? [process.argv[3]] : ["love", "life"]).map((slug) => run(browser, slug)),
  );
} finally {
  await browser.close();
}
