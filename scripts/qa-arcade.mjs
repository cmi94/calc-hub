import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const preview = new URL(process.env.GAMES_BASE_URL || "http://127.0.0.1:4173");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(preview.hostname));
const base = preview.origin;
const publicSite = "https://dagyesan.com";
const paths = {
  bungeoppang: [],
  career: ["salary"],
  home: ["mortgage"],
  dealer: ["car-installment"],
  chicken: ["retirement"],
  life: ["age", "life-remaining"],
  love: ["mbti-compatibility"],
};
const browser = await chromium.launch();
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 820 }, serviceWorkers: "block" });
  // Serve the export under the production origin without sending any traffic to analytics or the site.
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== publicSite) return route.abort();
    const response = await route.fetch({ url: base + url.pathname + url.search, maxRedirects: 0 });
    if (!response.ok()) errors.push([url.pathname, response.status()]);
    await route.fulfill({ response });
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(publicSite + "/");
  await page.locator('nav a[href="/games"]:visible').first().click();
  await page.waitForURL(publicSite + "/games");
  await page.locator("main h1").waitFor();
  assert.equal(await page.locator('main a[href^="/games/"]').count(), 7);
  const sitemap = await (await fetch(base + "/sitemap.xml")).text();
  const links = Array.from(sitemap.matchAll(/<loc>https:\/\/dagyesan\.com([^<]*)<\/loc>/g), (m) => m[1]);
  assert.equal(links.filter((p) => p.startsWith("/games")).length, 8);
  assert.equal(new Set(links).size, links.length);
  for (const path of links) {
    const r = await fetch(base + path, { method: "HEAD" });
    assert.ok(r.ok, path + " sitemap link missing");
  }
  console.log("Sitemap and game list", links.length, "valid URLs");
  for (const [slug, calcs] of Object.entries(paths)) {
    const url = "/games/" + slug;
    if (calcs.length)
      for (const calc of calcs) {
        await page.goto(publicSite + "/" + calc);
        await page
          .locator('main a[href="' + url + '"],a[href="' + url + '"]')
          .first()
          .click();
        await page.waitForURL(publicSite + url);
        await page.locator("[data-game]").waitFor();
        assert.ok((await page.locator('main a[href="/' + calc + '"]').count()) > 0);
      }
    else {
      await page.locator('main a[href="' + url + '"]').click();
      await page.locator("[data-stock-open]").waitFor();
    }
    assert.equal(
      await page.locator("[data-game]").first().getAttribute("data-game"),
      slug === "bungeoppang" ? "bun" : slug,
    );
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    console.log(slug, "navigation OK");
  }
  const events = () =>
    page.evaluate(() =>
      window.dataLayer.filter((x) => x[0] === "event" && x[1].startsWith("game_")).map((x) => [x[1], x[2]]),
    );
  async function choose(i = 0) {
    await page.locator("[data-kit='0']").click();
    const canvas = page.locator("[data-stage=love][data-ready=true] canvas");
    await canvas.waitFor();
    await canvas.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    // After navigation the picture can move as the page settles. Aim at the stable canvas.
    await canvas.click({ trial: true });
    const box = await canvas.boundingBox();
    console.log("Camera ready", i + 1);
    const x = (n) => box.x + (n * box.width) / 480,
      y = (n) => box.y + (n * box.height) / 300;
    assert.equal(await page.locator("[data-choice]:enabled").count(), 0);
    await canvas.click();
    await page.locator("[data-round-event]").waitFor();
    const face = i ? (i % 2 ? 320 : 160) : 85;
    const develop = [3, 5, 7].includes(i);
    if ([2, 4, 6, 7].includes(i)) {
      await page.mouse.move(x(480 - face), y(185));
      await page.mouse.down();
      await page.locator("[data-phase=eyes]").waitFor();
      await page.mouse.up();
    }
    await page.mouse.move(x(face), y(144));
    await page.mouse.down();
    await page.locator(develop ? "[data-phase=print]" : "[data-phase=done]").waitFor();
    await page.mouse.up();
    if (develop) {
      await page.mouse.move(x(32), y(154));
      await page.mouse.down();
      await page.mouse.move(x(448), y(158), { steps: 6 });
      await page.mouse.up();
      await page.locator("[data-phase=done]").waitFor();
    }
    if ([2, 4, 6].includes(i)) {
      const strip = page.locator("[data-stage=love-cut][data-ready=true] canvas");
      await strip.waitFor();
      await strip.press("1");
      await strip.press("3");
      await page.locator("[data-edit]:not([data-edit='0'])").waitFor();
    }
    await page.locator("[data-choice]:enabled").first().click();
    await page.locator("[data-close-turn]").click();
  }
  assert.deepEqual(await events(), []);
  for (let i = 0; i < 8; i++) await choose(i);
  await page.locator("[data-ending]").waitFor();
  await page.locator("[data-replay]").first().click();
  assert.equal((await events()).length, 3);
  await choose();
  assert.deepEqual(
    await events(),
    ["game_start", "game_finish", "game_first_finish", "game_start", "game_first_replay_60s"].map((e) => [
      e,
      { game_id: "love" },
    ]),
  );
  assert.deepEqual(errors, []);
  console.log("PASS · first finish and replay event sequence, no scores, external requests blocked");
} finally {
  await browser.close();
}
