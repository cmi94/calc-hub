import { chromium, webkit } from "@playwright/test";
import assert from "node:assert/strict";
const root = new URL(process.env.GAMES_BASE_URL || "http://127.0.0.1:4173/games/");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(root.hostname));
// First day, default order and settings on 24ca290, 390 × 844. Count the whole
// game board, including controls below the fold. Skip only clipped reader text.
const baseline = { setup: 296, ready: 351, prep: 182, quiet: 242, guest: 257 };
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(9000);
    const l = (s) => page.locator(s),
      tap = (s) => l(s).tap();
    await page.route("**/*", (r) =>
      r
        .request()
        .url()
        .startsWith(root.origin + "/")
        ? r.continue()
        : r.abort(),
    );
    await page.goto(new URL("bungeoppang", root).href);
    // Compare the same playable screens, after closing the first-visit lesson.
    await tap("[data-intro-skip]");
    await l("[data-intro-skip]").waitFor({ state: "hidden" });
    const board = l("[data-game=bun]");
    async function check(key) {
      const n = await board.evaluate((el) => {
        const status = [...el.querySelectorAll("[role=status]")].filter(
          (n) => getComputedStyle(n).clipPath !== "none",
        );
        return status.reduce((text, n) => text.replace(n.innerText, ""), el.innerText).replace(/\s/g, "")
          .length;
      });
      const before = baseline[key];
      assert.ok(n <= before * 0.2, key + " " + n + " / " + before);
      assert.equal(
        await board
          .locator("[data-panel],[data-market],[data-mission],[data-ledger],[data-environment]")
          .count(),
        0,
      );
      console.log(engine.name(), key, before, n, ((1 - n / before) * 100).toFixed(1) + "%");
    }
    await l("[data-stock-open]").waitFor();
    await check("setup");
    await tap("[data-stock-open]");
    assert.equal(await l("[data-stock-buy]").getAttribute("data-invoice"), "3600");
    await tap("[data-stock-buy]");
    await l("[data-bake-ahead]:enabled").waitFor();
    await check("ready");
    await tap("[data-bake-ahead]");
    await l("[data-open-shop]").waitFor();
    assert.deepEqual(await l("[data-menu]").evaluateAll((list) => list.map((el) => el.dataset.menu)), ["0"]);
    assert.deepEqual(await l("[data-heat]").evaluateAll((list) => list.map((el) => el.dataset.heat)), [
      "1",
      "2",
      "3",
    ]);
    await check("prep");
    await tap("[data-open-shop]");
    await tap("[data-continue]");
    await l("[data-quiet]").waitFor();
    await check("quiet");
    await l("[data-guest]").waitFor();
    assert.equal(await l("[data-guest]").getAttribute("data-flavor"), "팥");
    assert.equal(await l("[data-counter-status]").getAttribute("data-rate"), "0.9");
    await check("guest");
    for (const panel of ["stock", "price", "goals", "menu"]) {
      const button = l("[data-open-panel=" + panel + "]");
      await button.click();
      await l("[data-panel=" + panel + "][open]").waitFor();
      const clock = () => l("[data-counter-status]").getAttribute("data-seconds");
      const frozen = await clock();
      await page.keyboard.press("1");
      await page.waitForTimeout(1100);
      assert.equal(await clock(), frozen);
      assert.equal(await l("[data-pan='0']").getAttribute("data-stage"), "empty");
      await page.keyboard.press("Escape");
      await l("[data-panel]").waitFor({ state: "detached" });
      assert.equal(await l("[data-pause]").getAttribute("aria-label"), "일시정지");
    }
    await page.keyboard.press("1");
    await l("[data-pan='0'][data-stage=oiled]").waitFor();
    assert.equal(await l("[data-batter]").getAttribute("data-batter"), "600");
    await page.keyboard.press("1");
    await l("[data-pan='0'][data-stage=fill]").waitFor();
    assert.equal(await l("[data-batter]").getAttribute("data-batter"), "550");
    await tap("[data-menu='0']");
    await page.keyboard.press("1");
    await l("[data-pan='0'][data-stage=front]").waitFor();
    assert.equal(await l("[data-menu='0']").getAttribute("data-grams"), "165");
    assert.deepEqual(errors, []);
    console.log(engine.name(), "PASS");
  } finally {
    await browser.close();
  }
}
