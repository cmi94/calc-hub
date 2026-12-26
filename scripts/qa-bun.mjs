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
  ["키보드로 반죽과 속 채우기", 1060, 1],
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
  const shop = async (first = false) => {
    await section.locator("[data-stock-open]").tap();
    const buy = section.locator("[data-stock-buy]:enabled");
    await buy.waitFor();
    const cart = section.locator("[data-cart]");
    if (first) {
      assert.equal(await cart.locator("[data-qty='4']").count(), 2);
      await button("비우기").tap();
      assert.ok(await cart.locator("[data-stock-buy]").isDisabled());
      await button("추천 수량").tap();
      await button("팥 한 봉 담기").tap();
      await cart.locator("[data-pack='1'] [data-qty='5']").waitFor();
      await button("팥 한 봉 빼기").tap();
      assert.equal(await cart.locator("[data-qty='4']").count(), 2);
    }
    assert.equal(await cart.locator("[data-short=true]").count(), 0);
    assert.ok(await cart.evaluate((el) => el.scrollWidth <= el.clientWidth), "장바구니 가로 넘침");
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      "장보기 가로 넘침",
    );
    const invoice = Number((await buy.innerText()).replace(/\D/g, ""));
    await buy.tap();
    await buy.waitFor({ state: "hidden" });
    await section.locator("[data-begin-day]:enabled").waitFor();
    return invoice;
  };
  const levels = new Set(),
    pictures = new Set();
  for (const [i, [angle, width, tier]] of course.entries()) {
    await page.setViewportSize({ width, height: width < 390 ? 680 : 875 });
    await page.goto(new URL("bungeoppang" + (i === 8 ? "?mode=profit" : ""), root).href);
    if (i === 8) {
      await section.getByText(/예상 순익 [0-9,]+원/).waitFor();
      await button("이 가격으로 장사하기").click();
    }
    await section.locator("[data-turn=prep]").waitFor();
    assert.equal(await section.locator("[data-round-event],[data-pan],[data-ending]").count(), 0);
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

    const invoice = await shop(i === 0);
    if (i === 0) assert.deepEqual([visitors, invoice], [4, 3600]);
    await section.locator("[data-begin-day]").click();
    await section.locator("[data-turn=play]").waitFor();
    assert.equal(await section.locator("[data-pan]").count(), 3 + Number(before?.tools.includes(2) || false));
    const flour = () => section.locator("[data-batter]").getAttribute("data-batter").then(Number);
    const stock = await flour();
    const openAt = Date.now();
    if (i === 6) await page.keyboard.press("1");
    else await section.locator('[data-pan="0"]').tap();
    await page.waitForSelector("[data-mode=live]");
    const batter = section.locator('[data-pan="0"][data-stage="fill"]');
    await section.locator("dialog[open] [data-round-event]").waitFor();
    await section.locator("[data-continue]").click();
    await batter.waitFor();
    assert.equal(await flour(), stock - 50);
    if (i === 6) await page.keyboard.press("1");
    else await batter.tap();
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
          fills = 1,
          switches = 0,
          calls = 0,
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
          if (left && all("[data-menu]").length) {
            const order = talk.querySelector("b").textContent.split(" ")[0];
            const flavor = all("[data-menu]").find((b) => b.textContent.startsWith(order));
            if (!flavor) throw Error("주문한 맛 없음 " + order);
            if (flavor.getAttribute("aria-pressed") === "false") {
              flavor.click();
              switches++;
              await new Promise((r) => setTimeout(r, 40));
              continue;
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
            if (pan.dataset.stage === "empty" && open-- > 0) {
              pan.click();
            } else if (pan.dataset.stage === "fill" && left) {
              pan.click();
              fills++;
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
          } else if (!left && slots.every((pan) => pan.dataset.stage === "empty")) {
            const next = all("button:enabled").find((b) =>
              /다음 손님 바로 부르기|막차 보내고 마감하기/.test(b.textContent),
            );
            if (next) {
              next.click();
              calls++;
            }
          }
          await new Promise((r) => setTimeout(r, 22));
        }
        return { guests: seen.size, gifts, fills, switches, flips, loss, sales, calls, paused, spill };
      },
      { i, chapters: before?.memories || [0, 0, 0, 0] },
    );
    const took = (Date.now() - openAt) / 1000;
    const after = await read();
    assert.equal(data.spill, 0);
    assert.equal(data.guests, visitors);
    assert.ok(data.calls > 0);
    assert.ok(data.fills >= data.sales);
    assert.ok(await section.locator("[data-verdict]").isVisible());
    assert.ok(data.sales > 0 && after.total > (before?.total || 0));
    assert.equal(after.day, i + 2);
    assert.equal(await section.locator("[data-ending]").count(), 1);
    const bill = await section.locator("[data-ending]").innerText();
    assert.ok(bill.includes("−" + invoice.toLocaleString("ko-KR") + "원"), "장보기 청구액");
    assert.match(bill, /미개봉 \d+봉 보관/);
    assert.ok(await section.locator("[data-portion-report]").isVisible());
    if (i === 0) {
      assert.ok(data.gifts && data.flips && after.memories.some(Boolean));
      assert.equal(data.sales, 11);
      // Four bags for four parties, though the pans delivered eleven pastries.
      const net = data.sales * 1000 + visitors * 200 - invoice - 300 - visitors * 25;
      assert.ok(bill.includes("영업 순이익 " + net.toLocaleString("ko-KR") + "원"));
      assert.equal(after.cash, net + 700);
    }
    if (i === 3) assert.ok(data.loss);
    if (i === 5) {
      assert.ok(data.gifts);
      assert.equal(after.memories[1], before.memories[1]);
    }
    if (i === 7) assert.ok(after.star && data.switches > 0);
    if (i === 3) {
      assert.equal(before.punches, 3);
      assert.equal(after.badges, 1);
    }
    if (before?.tools.includes(3)) assert.equal(data.flips, 0);
    const receipt = await section.locator("[data-ending] strong").innerText();
    await section.locator("[data-turn=close]").waitFor();
    assert.equal(await section.locator("[data-stock-open],[data-pan],[data-round-event]").count(), 0);
    await section.locator("[data-confirm-close]").click();
    await section.locator("[data-environment]").waitFor();
    await button("가게 키우기").click();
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
      "재료 " + invoice + "원",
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
  await shop();
  await section.locator("[data-begin-day]").click();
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
  // Preparation has only shopping. The grill becomes available after committing stock.
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.locator("[data-stock-open]").tap();
  await button("비우기").tap();
  await button("반죽 한 봉 담기").tap();
  await button("팥 한 봉 담기").tap();
  assert.equal(await page.locator("[data-cart] [data-short=true]").count(), 2);
  await page.locator("[data-stock-buy]:enabled").tap();
  await page.locator("[data-begin-day]").tap();
  await page.locator('[data-portion="20"]').tap();
  for (const phase of ["empty", "fill", "flip", "ready"]) {
    for (const pan of [0, 1]) {
      await page.locator('[data-pan="' + pan + '"][data-stage=' + phase + "]:enabled").tap();
      if (pan === 0 && phase === "empty") await page.locator("[data-continue]").tap();
      if (pan === 0 && phase === "ready") {
        await page.locator('[data-guest="0"][data-left="1"]').waitFor();
        await button("일시정지").tap();
        await button("계속").tap();
      }
    }
  }
  await button("다음 손님 바로 부르기").tap();
  await page.locator("[data-turn-away]").tap();
  // One 45 g pack minus two 20 g portions leaves too little to serve another customer.
  assert.match(await page.locator("[data-ending]").innerText(), /영업 순이익 975원/);
  assert.deepEqual(errors, []);
  console.log("WebKit 터치로 장보기·20g 조리·정지와 재개·팥 품절 마감 통과");
  await page.close();

  const landscape = await safari.newPage({
    hasTouch: true,
    viewport: { width: 680, height: 320 },
    reducedMotion: "reduce",
  });
  landscape.on("pageerror", (err) => errors.push(err.message));
  await landscape.route("**/*", (r) =>
    r
      .request()
      .url()
      .startsWith(root.origin + "/")
      ? r.continue()
      : r.abort(),
  );
  landscape.setDefaultTimeout(5000);
  await landscape.goto(new URL("bungeoppang", root).href);
  const pan = (phase) => landscape.locator('[data-pan="0"][data-stage="' + phase + '"]:enabled');
  await landscape.locator("[data-turn=prep]").waitFor();
  await landscape.locator("[data-stock-open]").tap();
  await landscape.locator("[data-stock-buy]:enabled").tap();
  await landscape.locator("[data-begin-day]").tap();
  await pan("empty").tap();
  await landscape.locator("[data-continue]").tap();
  await pan("fill").tap();
  await pan("front").waitFor();
  assert.equal(await landscape.locator("[data-pause]").textContent(), "일시정지");
  assert.deepEqual(errors, []);
  console.log("WebKit 680×320 가로 화면에서 반죽·속 넣기·앞면 굽기 통과");
} finally {
  await safari.close();
}
