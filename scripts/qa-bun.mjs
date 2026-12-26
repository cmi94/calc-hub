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
const defaults = [
  [4, 4],
  [7, 5, 4],
  [9, 5, 3, 3],
  [11, 5, 3, 2, 2, 2],
];
async function beforeOpening(game) {
  await game.locator("[data-turn=prep]").waitFor();
  assert.equal(
    await game
      .locator(
        "[data-guest],[data-teams],[data-order-progress],[data-liked=true],[data-round-event],[data-joined]",
      )
      .count(),
    0,
    "개점 전 주문·대기열·사건 노출",
  );
  assert.doesNotMatch(
    await game.innerText(),
    /(?:예상 손님|오늘 줄 선|지나갈 손님)\s*\d+팀|\d+팀 대기|\d+마리 (?:주세요|부탁해요|포장이요|달라냥)/,
  );
}
// The game samples the street during service. Give each test opening a
// repeatable random stream, captured by startServing during this click only.
// Do not patch the shop, schedule future orders or inspect upcoming customers.
const seeds = [53, 3, 2, 2, 6, 5, 7, 27, 6, 5];
async function repeatableStreet(page, seed) {
  await page.evaluate((start) => {
    const capture = (event) => {
      if (!event.target.closest("[data-begin-day],[data-open-shop]")) return;
      document.removeEventListener("click", capture, true);
      const original = Math.random;
      let state = start;
      Math.random = () => {
        state = (Math.imul(1664525, state) + 1013904223) >>> 0;
        return state / 4294967296;
      };
      setTimeout(() => {
        Math.random = original;
      }, 0);
    };
    document.addEventListener("click", capture, true);
  }, seed);
}
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ hasTouch: true });
  page.setDefaultTimeout(8000);
  if (process.argv.includes("--accelerate")) {
    // Shorten local regression runs only. Inputs still go through the same UI.
    await page.addInitScript(() => {
      const frame = window.requestAnimationFrame.bind(window),
        base = performance.now();
      window.requestAnimationFrame = (callback) => frame((now) => callback(base + (now - base) * 5));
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
    const previous = await read();
    const level = previous?.level ?? 0;
    const target = defaults[level];
    const tier = Number(await section.locator("[data-sign]").getAttribute("data-sign"));
    await beforeOpening(section);
    await section.locator("[data-stock-open]").tap();
    const buy = section.locator("[data-stock-buy]:enabled");
    await buy.waitFor();
    const cart = section.locator("[data-cart]");
    await beforeOpening(section);
    const servings = () =>
      cart.locator("[data-servings]").evaluateAll((list) => list.map((el) => Number(el.dataset.servings)));
    const carried = target.map((_, i) => (previous?.pantry?.[i] ?? 0) / (i ? 45 : 150));
    assert.deepEqual(
      await cart.locator("[data-qty]").evaluateAll((list) => list.map((el) => Number(el.dataset.qty))),
      target.map((n, i) => Math.max(0, n - carried[i])),
      "기본 발주는 가게 규모와 미개봉 재고만 반영",
    );
    assert.deepEqual(
      await servings(),
      target.map((n, i) => Math.max(n, carried[i]) * 3),
    );
    assert.equal(await cart.locator("[data-short]").count(), 0);
    assert.doesNotMatch(await cart.innerText(), /주문했어요|\d+\s*\/\s*\d+마리분|추천 수량/);
    if (first) {
      assert.equal(await cart.locator("[data-qty='4']").count(), 2);
      await button("비우기").tap();
      assert.ok(await cart.locator("[data-stock-buy]").isDisabled());
      assert.deepEqual(await servings(), [0, 0]);
      await button("기본 수량").tap();
      await button("팥 한 봉 담기").tap();
      await cart.locator("[data-pack='1'] [data-qty='5']").waitFor();
      assert.deepEqual(await servings(), [12, 15]);
      await button("팥 한 봉 빼기").tap();
      assert.equal(await cart.locator("[data-qty='4']").count(), 2);
    }
    // Stock for a busy low-price day from experience, without consulting future orders.
    if (level >= 1) {
      const topUp = async (name, n) => {
        for (let i = 0; i < n; i++) await button(name + " 한 봉 담기").tap();
      };
      await topUp("반죽", tier === 0 || level === 2 ? 2 : 1);
      if (level === 1 || tier === 0) await topUp("팥", 1);
      await topUp("슈크림", tier === 0 ? 2 : 1);
      if (level >= 2) await topUp("고구마", 1);
    }
    assert.ok(await cart.evaluate((el) => el.scrollWidth <= el.clientWidth), "장바구니 가로 넘침");
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      "장보기 가로 넘침",
    );
    const invoice = Number((await buy.innerText()).replace(/\D/g, ""));
    await buy.tap();
    await buy.waitFor({ state: "hidden" });
    await section.locator("[data-begin-day]:enabled").waitFor();
    await beforeOpening(section);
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
    // Wait for hydration to restore the actual day before reading its market.
    await section.locator('[data-turn=prep][data-round="' + (i + 1) + '"]').waitFor();
    assert.equal(await section.locator("[data-round-event],[data-pan],[data-ending]").count(), 0);
    await beforeOpening(section);
    const sign = section.locator("[data-sign]"),
      market = section.locator("[data-market]");
    const setPrice = async (target) => {
      for (let j = 0; j < 5; j++) {
        const current = Number(await sign.getAttribute("data-sign"));
        if (current === target) return;
        await button(current > target ? "판매가 내리기" : "판매가 올리기").click();
      }
      throw Error("price sign");
    };
    await setPrice(tier);
    const quote = await market.getAttribute("data-cost");
    assert.ok(await section.locator("[data-mission]").isVisible());
    if (i === 7) await section.locator("[data-festival]").click();
    if (i === 9) await section.locator("[data-speed]").click();
    const before = await read();
    const lvl = before?.level ?? 0;
    levels.add(lvl);

    const invoice = await shop(i === 0);
    await repeatableStreet(page, seeds[i]);
    await section.locator("[data-begin-day]").click();
    await section.locator("[data-turn=play]").waitFor();
    const hud = section.locator("[data-counter-status]");
    const seconds = async () => Number(await hud.getAttribute("data-seconds"));
    const flour = () => section.locator("[data-batter]").getAttribute("data-batter").then(Number);
    const stock = await flour();
    assert.equal(await section.locator("[data-pan]").count(), 3 + Number(before?.tools.includes(2) || false));
    assert.equal(await section.locator("[data-shelf]").count(), 10 + 2 * lvl);
    assert.equal(await section.locator("[data-teams]").count(), 0);
    const openAt = Date.now();
    // In an empty street the timer alone opens the card. Delay the pour:
    // batter can burn before the first guest arrives.
    await section.locator("dialog[open] [data-round-event]").waitFor();
    const startsAt = await seconds();
    assert.ok(startsAt >= 58 && startsAt <= 60, "60초로 영업 시작");
    assert.equal(await section.locator("[data-guest],[data-order-progress]").count(), 0);
    assert.equal(Number(await hud.getAttribute("data-queue")), 0);
    await section.locator("[data-continue]").click();
    if (i === 1) {
      await button("일시정지").click();
      const stopped = await seconds();
      await page.waitForTimeout(1150);
      assert.equal(await seconds(), stopped);
      await button("계속").click();
    }
    const first = section.locator("[data-guest]");
    await first.waitFor({ timeout: 55000 });
    await first.locator('[data-order-progress="0"]').waitFor();
    if (i === 0) {
      assert.equal(invoice, 3600);
      assert.match(await first.innerText(), /팥\s*2마리/);
      assert.equal(Number(await hud.getAttribute("data-queue")), 0);
    }
    // Keep the first customer's agreed price while changing the sign. Don't
    // inspect a future queue or change the order used to stock the stand.
    const quoted = await first.locator("small").innerText();
    await setPrice(tier + 1);
    assert.equal(await first.locator("small").innerText(), quoted);
    await setPrice(tier);
    if (i === 6) {
      const flavor = (await first.locator("b").innerText()).split(" ")[0];
      await section.locator("[data-menu]").filter({ hasText: flavor }).click();
      await page.keyboard.press("1");
      await section.locator('[data-pan="0"][data-stage=fill]').waitFor();
      assert.equal(await flour(), stock - 50);
      await page.keyboard.press("1");
      await section.locator('[data-pan="0"]:is([data-stage=front],[data-stage=back])').waitFor();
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
        const one = (s) => game.querySelector(s);
        const frame = () => new Promise((r) => requestAnimationFrame(r));
        const seen = new Set();
        const start = Date.now();
        let gifts = 0,
          fills = Number(i === 6),
          switches = 0,
          calls = 0,
          flips = 0,
          loss = 0,
          sales = 0,
          spill = 0;
        let stocked = 0,
          bags = 0,
          bundled = 0,
          declined = 0,
          idle = false,
          peak = 0,
          lowest = 60;
        while (game.dataset.mode === "live") {
          if (Date.now() - start > 140000) throw Error("시간 초과");
          if (one("[data-teams]")) throw Error("하루 전체 손님을 미리 노출");
          const hud = one("[data-counter-status]");
          const now = Number(hud.dataset.seconds);
          if (!Number.isInteger(now) || now < 0 || now > lowest) throw Error("영업 시계 오류 " + now);
          lowest = now;
          peak = Math.max(peak, Number(hud.dataset.queue));
          spill = Math.max(
            spill,
            document.documentElement.scrollWidth - innerWidth,
            game.scrollWidth - game.clientWidth,
          );
          const buyer = one("[data-guest]");
          const pans = all("[data-pan]");
          const current = buyer?.dataset.guest;
          if (!buyer) {
            idle = true;
            if (one("[data-order-progress],[data-liked=true]")) throw Error("빈 골목의 주문 노출");
            await frame();
            continue;
          }
          seen.add(current);
          const left = Number(buyer.dataset.left);
          const soldOut = one("[data-turn-away]:enabled");
          if (soldOut) {
            soldOut.click();
            declined++;
            await frame();
            continue;
          }
          if (!left) {
            const options = all("[data-gift]");
            const who = Number(buyer.dataset.who);
            if (options.length && !(who === 1 && i >= 1 && i <= 4)) {
              const right = options.find((b) => b.dataset.gift === answers[who][chapters[who]]);
              if (!right) throw Error("선물 보기 확인 " + options.map((b) => b.innerText));
              (i === 5 ? options.find((b) => b !== right) : right).click();
              if (i !== 5) chapters[who]++;
              gifts++;
            } else {
              const bye = one("[data-next-guest]:enabled");
              if (bye) {
                bye.click();
                calls++;
              }
            }
            await frame();
            continue;
          }
          const order = buyer.querySelector("b").textContent.split(" ")[0];
          const flavor = all("[data-menu]").find((b) => b.textContent.startsWith(order));
          if (!flavor) throw Error("없는 맛 " + order);
          const match = all("[data-shelf][data-fill]").filter((b) => b.dataset.fill === flavor.dataset.menu);
          const pack = one("[data-pack-guest]:enabled");
          const active = pans.filter((p) => p.dataset.stage !== "empty").length;
          let portions = Math.floor((parseInt(flavor.querySelector("small").textContent) || 0) / 15);
          const batter = Number(one("[data-batter]").dataset.batter);
          if (match.length && (match.length >= left || (!active && (!portions || batter < 50)))) {
            if (!pack) throw Error("포장 버튼 비활성 " + order);
            const handed = Math.min(match.length, left);
            const tray = Number(one("[data-tray]").dataset.count);
            pack.click();
            await frame();
            sales += handed;
            bags++;
            if (handed >= 2 && handed === left) bundled += handed;
            const after = one("[data-guest]");
            if (after?.dataset.guest === current && Number(after.dataset.left) !== left - handed)
              throw Error("포장 뒤 남은 주문 수");
            if (game.dataset.mode === "live" && Number(one("[data-tray]").dataset.count) !== tray - handed)
              throw Error("포장한 수량과 매대 불일치");
            continue;
          }
          if (!flavor.disabled && flavor.getAttribute("aria-pressed") === "false") {
            flavor.click();
            switches++;
            await frame();
            continue;
          }
          let open = Math.min(
            left - match.length - active,
            portions - pans.filter((p) => p.dataset.stage === "fill").length,
            Math.floor(batter / 50),
          );
          for (const pan of pans) {
            const stage = pan.dataset.stage;
            if (i === 3 && !loss && pan.dataset.pan === "0" && stage === "flip") continue;
            if (pan.disabled) continue;
            if (stage === "empty" && open-- > 0) pan.click();
            else if (stage === "fill" && portions-- > 0) {
              pan.click();
              fills++;
            } else if (stage === "burn") {
              pan.click();
              loss++;
            } else if (stage === "flip") {
              pan.click();
              flips++;
            } else if (stage === "ready") {
              pan.click();
              stocked++;
            }
          }
          await frame();
        }
        return {
          guests: seen.size,
          gifts,
          fills,
          switches,
          flips,
          loss,
          stocked,
          sales,
          bags,
          bundled,
          calls,
          declined,
          idle,
          peak,
          lowest,
          spill,
        };
      },
      { i, chapters: before?.memories || [0, 0, 0, 0] },
    );
    await section.locator("[data-turn=close]").waitFor();
    const took = (Date.now() - openAt) / 1000;
    const after = await read();
    assert.equal(data.spill, 0);
    assert.ok(data.calls > 0 && data.bags > 0 && data.stocked >= data.sales, JSON.stringify(data));
    assert.equal(data.sales, after.total - (before?.total || 0), "매대 포장량과 판매 장부 대조");
    assert.ok(data.fills >= data.stocked);
    assert.ok(data.lowest <= 1 || data.declined > 0, "품절 마감 외에는 60초 경과");
    assert.ok(await section.locator("[data-verdict]").isVisible());
    assert.equal(after.day, i + 2);
    const bill = await section.locator("[data-ending]").innerText();
    assert.ok(bill.includes("−" + invoice.toLocaleString("ko-KR") + "원"), "장보기 청구액");
    assert.match(bill, /미개봉 \d+봉 보관/);
    assert.ok(await section.locator("[data-portion-report]").isVisible());
    assert.ok(
      (await section.locator("[data-tray-report]").innerText()).includes("매대 판매 " + data.sales + "마리"),
    );
    if (i === 0) {
      assert.ok(data.gifts && data.flips && after.memories.some(Boolean));
      assert.ok(data.idle && data.bags < data.sales);
      assert.ok(data.sales <= 12 && data.calls >= 3 && data.bundled >= 2);
      const income = Number((await section.locator("[data-ending] strong").innerText()).replace(/\D/g, ""));
      // A shorter wait between goodbyes can change the number of arrivals,
      // even with the same stream. Check the actual hot sales, bags and tips.
      assert.equal(
        income,
        data.sales * 1000 + data.bundled * 50 + data.calls * 200 - data.bags * 25 - 300 - invoice,
      );
      assert.equal(after.cash, income + 700);
    }
    if (i === 3) assert.ok(data.loss);
    if (i === 5) {
      assert.ok(data.gifts);
      assert.equal(after.memories[1], before.memories[1]);
    }
    if (i === 7) assert.ok(after.star && data.switches > 0, JSON.stringify(data) + bill);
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
      "도매 " + quote + "원 · 난수 시드 " + seeds[i],
      "재료 " + invoice + "원",
      receipt,
      "게임 60초 · 자동 조작 " + took.toFixed(1) + "초",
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
  await section.locator("[data-bake-ahead]").click();
  await page.locator("[data-game=bun][data-preparing=true]").waitFor();
  await beforeOpening(section);
  await section.locator("[data-open-shop]").click();
  await section.locator("[data-turn=play]").waitFor();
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
  await beforeOpening(page.locator("[data-game=bun]"));
  await page.locator("[data-stock-open]").tap();
  await button("비우기").tap();
  await button("반죽 한 봉 담기").tap();
  await button("팥 한 봉 담기").tap();
  assert.equal(await page.locator('[data-cart] [data-servings="3"]').count(), 2);
  await page.locator("[data-stock-buy]:enabled").tap();
  await beforeOpening(page.locator("[data-game=bun]"));
  await page.locator("[data-begin-day]").tap();
  await page.locator('[data-portion="20"]').tap();
  await page.locator('[data-pan="0"][data-stage=empty]').tap();
  await page.locator("[data-continue]").tap();
  await page.locator('[data-pan="1"][data-stage=empty]').tap();
  for (const phase of ["fill", "flip", "ready"]) {
    for (const pan of [0, 1]) {
      await page.locator('[data-pan="' + pan + '"][data-stage=' + phase + "]:enabled").tap();
    }
  }
  await page.locator('[data-tray][data-count="2"]').waitFor();
  await page.locator('[data-guest="0"][data-left="2"]').waitFor();
  await button("일시정지").tap();
  await button("계속").tap();
  await page.locator("[data-pack-guest]:enabled").tap();
  await page.locator('[data-tray][data-count="0"]').waitFor();
  await page.locator('[data-guest="0"][data-left="0"]').waitFor();
  if (await page.locator("[data-next-guest]:enabled").count())
    await page.locator("[data-next-guest]:enabled").tap();
  await page.locator("[data-close-early]:enabled,[data-turn-away]:enabled").first().tap();
  // Two 20 g fillings leave just 5 g. The pair earned a 100 won bundle tip.
  assert.match(await page.locator("[data-ending]").innerText(), /영업 순이익 1,075원/);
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
  await beforeOpening(landscape.locator("[data-game=bun]"));
  await landscape.locator("[data-begin-day]").tap();
  await pan("empty").tap();
  await landscape.locator("[data-continue]").tap();
  await pan("fill").tap();
  await pan("front").waitFor();
  assert.equal(await landscape.locator("[data-pause]").textContent(), "일시정지");
  assert.equal(await landscape.locator("[data-fast-wait]").isDisabled(), true);
  assert.deepEqual(errors, []);
  console.log("WebKit 680×320 가로 화면에서 반죽·속 넣기·앞면 굽기 통과");
} finally {
  await safari.close();
}
