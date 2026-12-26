// Only fresh, local Playwright contexts. Never touch a player's actual storage.
import { chromium, webkit } from "@playwright/test";
import assert from "node:assert/strict";
const root = new URL(process.env.GAMES_BASE_URL || "http://127.0.0.1:4173/games/");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(root.hostname));
const scenarios = [
  "첫 준비와 확인문",
  "한 손으로 취소",
  "키보드로 돌아가기",
  "조작법과 구분",
  "운영 중 확인",
  "다른 게임 보존",
  "진행 중 새로고침",
  "사건 유지와 취소",
  "삭제 뒤 새로고침",
  "다시 시작한 뒤 재조작",
];
const checks = [
  ["love", "촬영한 필름"],
  ["life", "여행 기록"],
  ["chicken", "가게와 장비"],
];
const errors = [];
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    for (const [slug, feature] of checks) {
      const key = "dagyesan." + slug + ".v1";
      const other = slug === "love" ? "dagyesan.chicken.v1" : "dagyesan.love.v1";
      const page = await browser.newPage({
        viewport: { width: 320, height: 640 },
        hasTouch: true,
        serviceWorkers: "block",
      });
      page.setDefaultTimeout(9000);
      page.on("pageerror", (e) => errors.push(e.message));
      await page.route("**/*", (r) =>
        r
          .request()
          .url()
          .startsWith(root.origin + "/")
          ? r.continue()
          : r.abort(),
      );
      const L = (s) => page.locator(s);
      const control = L("[data-reset-game]");
      const confirm = L("[data-confirm-reset]");
      const dialog = L("[data-game-reset-dialog][open]");
      const cancel = L("[data-cancel-reset]");
      const prep = L("[data-turn=prep][data-round='1']");
      const play = L("[data-turn=play]");
      const card = L("[data-round-event]");
      const saved = () => page.evaluate((k) => localStorage.getItem(k), key);
      const report = (idx, notes) =>
        console.log("PASS", slug, idx, engine.name(), page.viewportSize().width, scenarios[idx - 1], notes);
      async function open() {
        await control.tap();
        await dialog.waitFor();
        const text = await dialog.innerText();
        for (const bit of [feature, "다른 게임", "되돌릴 수 없어요", await L("h1").innerText()])
          assert.ok(text.includes(bit), bit);
        assert.ok(await cancel.evaluate((el) => el === document.activeElement));
        assert.ok(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }
      const close = async () => {
        await cancel.tap();
        await dialog.waitFor({ state: "hidden" });
      };
      const erase = async () => {
        await confirm.tap();
        await dialog.waitFor({ state: "hidden" });
        await prep.waitFor();
        assert.equal(await card.count(), 0);
      };
      const begin = async (kit) => {
        await L(slug === "chicken" ? "[data-action=quick]" : "[data-kit='" + kit + "']").tap();
        await play.waitFor();
        await L("[data-stage][data-ready=true] canvas").first().waitFor();
      };
      const reveal = async () => {
        const canvas = L("[data-stage][data-ready=true] canvas").first();
        if (slug === "love") await canvas.tap();
        else if (slug === "life") await canvas.press("ArrowLeft");
        else {
          const { from, goal } = await canvas.evaluate((c) => ({ ...c.dataset }));
          await canvas.press("Space");
          const dx = (goal % 3) - (from % 3),
            dy = Math.floor(goal / 3) - Math.floor(from / 3);
          for (let n = 0; n < Math.abs(dx); n++) await canvas.press(dx > 0 ? "ArrowRight" : "ArrowLeft");
          for (let n = 0; n < Math.abs(dy); n++) await canvas.press(dy > 0 ? "ArrowDown" : "ArrowUp");
          await canvas.press("Space");
        }
        await card.waitFor();
        return card.getAttribute("data-round-event");
      };
      await page.goto(new URL(slug, root).href);
      await prep.waitFor();
      if (engine === chromium) {
        await open();
        await close();
        report(1, feature);
        await page.setViewportSize({ width: 375, height: 740 });
        await begin(0);
        const before = await saved();
        assert.ok(before);
        await open();
        await close();
        await play.waitFor();
        assert.equal(await saved(), before);
        report(2, "선택 보존");
        await page.setViewportSize({ width: 1366, height: 768 });
        await control.press("Enter");
        await dialog.waitFor();
        await page.keyboard.press("Escape");
        await dialog.waitFor({ state: "hidden" });
        assert.equal(await saved(), before);
        report(3, "Esc");
        await L("[data-help]").click();
        await L("[data-game-guide][open]").waitFor();
        assert.equal(await dialog.count(), 0);
        await page.keyboard.press("Escape");
        await L("[data-game-guide][open]").waitFor({ state: "hidden" });
        const action = await reveal();
        report(4, action);
        await open();
        await erase();
        report(5, "첫 준비 복원");
        await page.evaluate((k) => {
          localStorage.setItem(k, "untouched");
          localStorage.setItem("calculation-note", "77");
        }, other);
        await begin(1);
        await open();
        await erase();
        assert.deepEqual(
          await page.evaluate(
            (k) => [localStorage.getItem(k), localStorage.getItem("calculation-note")],
            other,
          ),
          ["untouched", "77"],
        );
        report(6, "별도 저장 두 곳 유지");
      } else {
        await page.setViewportSize({ width: 390, height: 844 });
        await begin(1);
        await page.reload();
        await play.waitFor();
        await open();
        await close();
        await play.waitFor();
        report(7, "운영 복원");
        await page.setViewportSize({ width: 740, height: 375 });
        const id = await reveal();
        await open();
        await close();
        assert.equal(await card.getAttribute("data-round-event"), id);
        report(8, id);
        await page.setViewportSize({ width: 360, height: 720 });
        await open();
        await erase();
        await page.reload();
        await prep.waitFor();
        assert.equal(await play.count(), 0);
        report(9, "초기화 유지");
        await begin(0);
        const action = await reveal();
        await open();
        await erase();
        await begin(1);
        await play.waitFor();
        assert.equal(await L("[data-stage][data-ready=true] canvas").count(), 1);
        report(10, action + " · 판 하나");
      }
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
