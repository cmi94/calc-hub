// Real-time campaign. Keep the preview server running throughout the ten nights.
import { chromium, webkit } from "@playwright/test";
import assert from "node:assert/strict";

const root = new URL(process.env.GAMES_BASE_URL || "http://127.0.0.1:4173/games/");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(root.hostname));
const key = "dgy:night-bus:v1";
const course = [
  ["첫 주문과 단골의 부탁", 320, 1],
  ["일시 정지 후 재개", 375, 1],
  ["단골 세 명 모으기", 900, 1],
  ["불 조절 실패 뒤 복귀", 360, 1],
  ["저가 대량 주문", 768, 0],
  ["높은 판매가와 다른 선물", 420, 2],
  ["키보드와 미리 굽기", 1060, 1],
  ["자동화 후 야시장 도전", 390, 1],
  ["순이익 계산기 왕복", 1280, 0],
  ["느긋한 영업과 재도전", 375, 2],
];
const errors = [];
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ hasTouch: true });
  if (process.argv.includes("--accelerate")) {
    // Shorten local regression runs only. Inputs still go through the same UI.
    await page.addInitScript(() => {
      const frame = window.requestAnimationFrame.bind(window),
        base = performance.now();
      window.requestAnimationFrame = (callback) => frame((now) => callback(base + (now - base) * 4));
    });
  }
  page.on("pageerror", (err) => errors.push(err.message));
  await page.route("**/*", (r) =>
    r
      .request()
      .url()
      .startsWith(root.origin + "/")
      ? r.continue()
      : r.abort(),
  );
  const section = page.locator("[data-game=bun]");
  const button = (name) => section.getByRole("button", { name, exact: true });
  const read = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), key);
  const levels = new Set(),
    pictures = new Set();
  for (const [i, [angle, width, tier]] of course.entries()) {
    await page.setViewportSize({ width, height: width < 390 ? 680 : 875 });
    await page.goto(new URL("bungeoppang" + (i === 8 ? "?mode=profit" : ""), root).href);
    if (i === 8) {
      await section.getByText(/예상 순익 [0-9,]+원/).waitFor();
      await button("이 가격으로 장사하기").click();
    }
    await section.locator('[data-pan="0"]:enabled').waitFor();
    const sign = section.locator("[data-sign]"),
      market = section.locator("[data-market]");
    const setPrice = async (target) => {
      for (let j = 0; j < 5; j++) {
        const current = Number(await sign.getAttribute("data-sign"));
        if (current === target) return Number(await market.getAttribute("data-teams"));
        await button(current > target ? "판매가 내리기" : "판매가 올리기").click();
      }
      throw Error("price sign");
    };
    const cheap = await setPrice(0),
      expensive = await setPrice(4);
    assert.ok(cheap > expensive);
    const visitors = await setPrice(tier),
      quote = await market.getAttribute("data-cost");
    assert.ok(await section.locator("[data-mission]").isVisible());
    if (i === 7) await section.locator("[data-festival]").click();
    if (i === 9) await section.locator("[data-speed]").click();
    const before = await read();
    const lvl = before?.level ?? 0;
    levels.add(lvl);
    assert.equal(await section.locator("[data-pan]").count(), 3 + Number(before?.tools.includes(2) || false));
    const openAt = Date.now();
    if (i === 6) await page.keyboard.press("1");
    else await section.locator('[data-pan="0"]').tap();
    await page.waitForSelector("[data-mode=live]");
    if (i === 1) {
      await button("일시정지").click();
      await page.waitForTimeout(1150);
      await section.locator("[data-stage=front]").waitFor();
      await button("계속").click();
    }
    const data = await page.evaluate(
      async ({ i, chapters }) => {
        const answers = [
          ["리본", "목도리", "기념사진"],
          ["책갈피", "망원경", "연필"],
          ["핫팩", "테이프", "겨울 골목"],
          ["수건", "빈 상자", "큰 담요"],
        ];
        const game = document.querySelector("[data-game=bun]");
        const all = (s) => Array.from(game.querySelectorAll(s));
        let gifts = 0,
          flips = 0,
          loss = 0,
          sales = 0,
          paused = 0,
          spill = 0;
        const seen = new Set();
        const start = Date.now();
        while (game.dataset.mode === "live") {
          if (Date.now() - start > 125000) throw Error("시간 초과");
          const pause = game.querySelector("[data-pause]");
          if (pause.textContent === "계속") {
            pause.click();
            paused++;
          }
          const talk = game.querySelector("[data-guest]");
          const guest = Number(talk.dataset.guest),
            left = Number(talk.dataset.left);
          seen.add(guest);
          if (i === 7) {
            const order = talk.querySelector("b").textContent.split(" ")[0];
            const flavor = all("[data-menu]").find((b) => b.textContent.startsWith(order));
            if (flavor && flavor.getAttribute("aria-pressed") === "false") {
              flavor.click();
              await new Promise((r) => setTimeout(r, 40));
            }
          }
          const slots = all("[data-pan]");
          spill = Math.max(
            spill,
            document.documentElement.scrollWidth - innerWidth,
            game.scrollWidth - game.clientWidth,
          );
          let open = left - slots.filter((x) => x.dataset.stage !== "empty").length;
          for (const pan of slots) {
            if (i === 3 && !guest && pan.dataset.pan === "0" && !loss && pan.dataset.stage !== "burn")
              continue;
            if (
              pan.dataset.stage === "empty" &&
              (open-- > 0 || (i === 6 && !left && pan.dataset.pan === "0" && guest < 6))
            ) {
              pan.click();
            } else if (pan.dataset.stage === "burn") {
              pan.click();
              loss++;
            } else if (pan.dataset.stage === "flip") {
              pan.click();
              flips++;
            } else if (pan.dataset.stage === "ready" && left) {
              pan.click();
              sales++;
            }
          }
          const options = all("[data-gift]");
          const who = Number(talk.dataset.who);
          if (options.length && !(who === 1 && i >= 1 && i <= 4)) {
            const right = options.find((b) => b.dataset.gift === answers[who][chapters[who]]);
            if (!right) throw Error("선물 보기 확인 " + options.map((b) => b.innerText));
            (i === 5 ? options.find((b) => b !== right) : right).click();
            if (i !== 5) chapters[who]++;
            gifts++;
          }
          await new Promise((r) => setTimeout(r, 22));
        }
        return { guests: seen.size, gifts, flips, loss, sales, paused, spill };
      },
      { i, chapters: before?.memories || [0, 0, 0, 0] },
    );
    const took = (Date.now() - openAt) / 1000;
    const after = await read();
    assert.equal(data.spill, 0);
    assert.equal(data.guests, visitors);
    assert.ok(await section.locator("[data-verdict]").isVisible());
    assert.ok(data.sales > 0 && after.total > (before?.total || 0));
    assert.equal(after.day, i + 2);
    assert.equal(await section.locator("[data-ending]").count(), 1);
    if (i === 0) assert.ok(data.gifts && data.flips && after.memories.some(Boolean));
    if (i === 3) assert.ok(data.loss);
    if (i === 5) {
      assert.ok(data.gifts);
      assert.equal(after.memories[1], before.memories[1]);
    }
    if (i === 7) assert.ok(after.star);
    if (i === 3) {
      assert.equal(before.punches, 3);
      assert.equal(after.badges, 1);
    }
    if (before?.tools.includes(3)) assert.equal(data.flips, 0);
    const receipt = await section.locator("[data-ending] strong").innerText();
    await section.locator("[data-ending]").getByText("가게 키우기").click();
    for (const part of [
      "[data-expand]",
      '[data-upgrade="0"]',
      '[data-upgrade="2"]',
      '[data-upgrade="3"]',
      '[data-upgrade="1"]',
    ]) {
      const opt = section.locator(part + ":enabled");
      if (await opt.count()) await opt.click();
    }
    const upgraded = await read();
    for (const tool of upgraded.tools) pictures.add(tool);
    await button("가게로 돌아가기").click();
    assert.equal(await section.getAttribute("data-mode"), "setup");
    console.log(
      i + 1,
      angle,
      "·",
      lvl + 1 + "단계",
      data.guests + "팀",
      "도매 " + quote + "원 · 가격별 줄 " + cheap + "→" + expensive,
      receipt,
      "영업 " + took.toFixed(1) + "초",
      JSON.stringify(data),
      "→",
      upgraded.level + 1 + "단계",
      upgraded.tools.join(","),
      upgraded.memories.join(""),
    );
    assert.deepEqual(errors, []);
  }
  assert.equal(levels.size, 4);
  assert.equal(pictures.size, 4);
  assert.equal((await read()).stamp, true);
  assert.deepEqual((await read()).memories, [3, 3, 3, 3]);
  await section.locator('[data-pan="0"]').tap();
  assert.equal(await section.getAttribute("data-mode"), "live");
  assert.equal(await page.evaluate(() => localStorage.getItem("dgy:replay:v1:bungeoppang")), "-1");
} finally {
  await browser.close();
}

// A second engine with touch, reduced motion and a fresh profile.
const safari = await webkit.launch();
try {
  const page = await safari.newPage({
    hasTouch: true,
    viewport: { width: 375, height: 740 },
    reducedMotion: "reduce",
  });
  page.on("pageerror", (err) => errors.push(err.message));
  await page.route("**/*", (r) =>
    r
      .request()
      .url()
      .startsWith(root.origin + "/")
      ? r.continue()
      : r.abort(),
  );
  await page.goto(new URL("bungeoppang", root).href);
  for (const phase of ["empty", "flip", "ready"])
    await page.locator('[data-pan="0"][data-stage=' + phase + "]:enabled").tap();
  await page.locator('[data-guest="0"][data-left="1"]').waitFor();
  await page.locator("[data-pause]").tap();
  assert.deepEqual(errors, []);
  console.log("WebKit 터치로 첫 판매와 정지 통과");
} finally {
  await safari.close();
}
