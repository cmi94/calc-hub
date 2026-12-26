// Real-time campaign. Keep the preview server running throughout the ten nights.
import { chromium, webkit } from "@playwright/test";
import assert from "node:assert/strict";

const root = new URL(process.env.GAMES_BASE_URL || "http://127.0.0.1:4173/games/");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(root.hostname));
const key = "dgy:night-bus:v1";
const capital = 5000;
const principal = 1_000_000_000;
const firstScore = 70;
// Keep enough working cash to buy supplies after investing. A business
// with the first day's takings alone cannot afford a busy second shift.
const reserves = [12600, 9000, 17000, 13000, 13000, 21000, 13000, 15000, 15000, 15000];
const course = [
  ["첫 주문과 단골 추억", 320, 1],
  ["일시 정지 후 재개", 375, 2],
  ["단골 세 명 모으기", 900, 1],
  ["불 조절 실패 뒤 복귀", 360, 1],
  ["저가 대량 주문", 768, 0],
  ["높은 판매가와 단체 주문 거절", 420, 2],
  ["키보드로 반죽과 속 채우기", 1060, 1],
  ["자동화 후 야시장 도전", 390, 1],
  ["순이익 계산기 왕복", 1280, 0],
  ["느긋한 영업과 재도전", 375, 2],
];
const errors = [];
const defaults = [
  [5, 3, 1, 0, 0, 1],
  [7, 4, 3, 0, 0, 2],
  [9, 4, 3, 2, 0, 2],
  [11, 5, 3, 2, 2, 2],
];
const targetPacks = (day, level) => {
  if (day === 1) return [4, 4];
  if (day === 2) return level === 0 ? [5, 3, 2] : [7, 4, 3];
  return defaults[level];
};
async function skipIntro(page) {
  const skip = page.locator("[data-intro-skip]");
  await skip.tap();
  await skip.waitFor({ state: "hidden" });
}
async function openPanel(game, name) {
  await game.locator("[data-open-panel=" + name + "]").click();
  await game.locator("[data-panel-close]").waitFor();
}
async function closePanel(game) {
  const close = game.locator("[data-panel-close]");
  await close.click();
  await close.waitFor({ state: "hidden" });
}
async function checkService(scope, score) {
  const info = scope.locator("[data-satisfaction]");
  await info.waitFor();
  assert.equal(await info.getAttribute("data-satisfaction"), String(score), "만족도와 장부 대조");
  const stage = Math.floor(score / 10);
  assert.equal(await info.getAttribute("data-reputation"), String(stage), "가게 유명세 단계");
  const traffic = (stage - 7) * 10;
  assert.equal(await info.getAttribute("data-traffic"), String(traffic), "유명세에 따른 방문 확률 보정");
  return stage;
}
async function compact(game) {
  assert.equal(
    await game
      .locator(
        "[data-panel-close],[data-environment],[data-mission],[data-pledge-progress],[data-festival],[data-speed],[data-market],[data-sign]",
      )
      .count(),
    0,
    "접힌 정보가 영업대에 남아 있음",
  );
}
async function beforeOpening(game) {
  await game.locator("[data-turn=prep]").waitFor();
  assert.equal(
    await game
      .locator(
        "[data-guest],[data-teams],[data-order-progress],[data-liked=true],[data-round-event],[data-joined],[data-bulk-offer]",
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
const seeds = [53, 4, 7, 34, 6, 2, 7, 27, 6, 5];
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
  const balance = section.locator("[data-counter-status]");
  const money = async (locator, name) => {
    const raw = await locator.getAttribute("data-" + name);
    assert.match(raw, /^\d+$/, name + " 금액 누락");
    return Number(raw);
  };
  const shop = async (tier, first = false) => {
    const previous = await read();
    const budget = previous?.cash ?? capital;
    const level = previous?.level ?? 0;
    const target = targetPacks(previous?.day ?? 1, level);
    const ids = target.flatMap((amount, id) => (amount > 0 ? [id] : []));
    await beforeOpening(section);
    await compact(section);
    assert.equal(await money(balance, "cash"), budget);
    assert.equal(await money(balance, "available"), budget);
    if (first) {
      await button("가게 키우기").click();
      assert.ok(await section.locator("[data-expand]").isDisabled(), "첫 판매 전 이전 차단");
      await button("가게로 돌아가기").click();
    }
    await section.locator("[data-stock-open]").tap();
    const buy = section.locator("[data-stock-buy]");
    await section.locator("[data-stock-buy]:enabled").waitFor();
    const cart = section.locator("[data-cart]");
    await beforeOpening(section);
    assert.equal(await money(cart, "available"), budget);
    const servings = () =>
      cart.locator("[data-servings]").evaluateAll((list) => list.map((el) => Number(el.dataset.servings)));
    assert.deepEqual(
      await cart.locator("[data-pack]").evaluateAll((packs) => packs.map((p) => Number(p.dataset.pack))),
      ids,
    );
    const carried = ids.map((id) => (previous?.pantry?.[id] ?? 0) / (id ? 45 : 150));
    const prices = await cart.locator("[data-pack]").evaluateAll((packs) =>
      packs.map((p) =>
        Number(
          p
            .querySelector("small")
            .textContent.match(/([\d,]+)원/)[1]
            .replaceAll(",", ""),
        ),
      ),
    );
    const quantities = () =>
      cart.locator("[data-qty]").evaluateAll((list) => list.map((el) => Number(el.dataset.qty)));
    const value = (units) => units.reduce((cost, n, i) => cost + n * prices[i], 0);
    const standard = ids.map((id, i) => Math.max(0, target[id] - carried[i]));
    const actual = await quantities();
    assert.ok(value(actual) <= budget, "장보기 기본 수량은 예산 안에서만");
    if (value(standard) <= budget)
      assert.deepEqual(actual, standard, "예산이 충분하면 규모와 미개봉 재고에 맞춰 보충");
    assert.deepEqual(
      await servings(),
      actual.map((n, i) => (n + carried[i]) * 3),
    );
    assert.equal(await cart.locator("[data-short]").count(), 0);
    assert.doesNotMatch(await cart.innerText(), /주문했어요|\d+\s*\/\s*\d+마리분|추천 수량/);
    if (first) {
      assert.deepEqual(await quantities(), [4, 4]);
      assert.equal(await money(buy, "invoice"), 3600);
      await button("비우기").tap();
      assert.ok(await cart.locator("[data-stock-buy]").isDisabled());
      assert.deepEqual(await servings(), [0, 0]);
      await button("기본 수량").tap();
      await button("팥 한 봉 담기").tap();
      await cart.locator("[data-pack='1'] [data-qty='5']").waitFor();
      assert.deepEqual(await servings(), [12, 15]);
      await button("팥 한 봉 빼기").tap();
      assert.deepEqual(await quantities(), [4, 4]);
    }
    // Stock for a busy low-price day from experience, without consulting future orders.
    const topUp = async (index, n) => {
      const add = button(["반죽", "팥", "슈크림", "고구마", "치즈", "피자"][index] + " 한 봉 담기");
      for (let count = 0; count < n; count++) {
        if ((await money(buy, "invoice")) + prices[ids.indexOf(index)] > budget || (await add.isDisabled()))
          break;
        await add.tap();
      }
    };
    if (level >= 1) {
      await topUp(0, tier === 0 || level === 2 ? 2 : 1);
      if (level === 1 || tier === 0) await topUp(1, 1);
      await topUp(2, tier === 0 ? 2 : 1);
      if (level >= 2) await topUp(3, 1);
      // At +30% traffic the previous night-market run sold out of cheese.
      // Buy a buffer for a busy festival before opening, without seeing orders.
      if (level === 3 && (previous?.satisfaction ?? firstScore) >= 90 && previous?.stamp && !previous.star) {
        await topUp(0, 3);
        await topUp(3, 1);
        await topUp(4, 2);
        await topUp(5, 2);
      }
    } else if (!first) {
      // Check cream is available on day two, then try a beans-only shift.
      // The separate stand regression sells only cream and only pizza.
      await button("비우기").tap();
      const pairs = Math.min(7, Math.floor(budget / (prices[0] + prices[1])));
      await topUp(0, pairs);
      await topUp(1, pairs);
      assert.deepEqual(await quantities(), [pairs, pairs, 0]);
    }
    assert.ok(await cart.evaluate((el) => el.scrollWidth <= el.clientWidth), "장바구니 가로 넘침");
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      "장보기 가로 넘침",
    );
    const invoice = await money(buy, "invoice");
    assert.equal(invoice, value(await quantities()), "봉지별 도매가 합계");
    assert.equal(await money(cart.locator("[data-balance]"), "balance"), budget - invoice);
    assert.ok(invoice <= budget);
    await buy.tap();
    await buy.waitFor({ state: "hidden" });
    await section.locator("[data-begin-day]:enabled").waitFor();
    assert.equal(await money(balance, "cash"), budget, "재료비는 지갑에서 미리 빼지 않음");
    assert.equal(await money(balance, "available"), budget - invoice, "재료비 예약");
    if (first) {
      await button("가게 키우기").click();
      assert.ok(
        await section.locator('[data-upgrade="0"]').isDisabled(),
        "이미 확보한 재료비로 장비를 살 수 없음",
      );
      await button("가게로 돌아가기").click();
      assert.equal(await money(balance, "available"), budget - invoice);
    }
    await beforeOpening(section);
    return invoice;
  };
  const levels = new Set(),
    pictures = new Set();
  let score = firstScore;
  for (const [i, [angle, width, tier]] of course.entries()) {
    await page.setViewportSize({ width, height: width < 390 ? 680 : 875 });
    await page.goto(new URL("bungeoppang" + (i === 8 ? "?mode=profit" : ""), root).href);
    if (i === 0) await skipIntro(page);
    if (i === 8) {
      await section.getByText(/예상 순익 [0-9,]+원/).waitFor();
      await button("이 가격으로 장사하기").click();
      await openPanel(section, "menu");
      await button("순이익 계산기 열기").click();
      await section.getByText(/예상 순익 [0-9,]+원/).waitFor();
      await button("이 가격으로 장사하기").click();
    }
    // Wait for hydration to restore the actual day before reading its market.
    await page.locator('[data-turn=prep][data-round="' + (i + 1) + '"]').waitFor();
    assert.equal(await page.locator("[data-intro-skip]").count(), 0);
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
    await compact(section);
    await openPanel(section, "price");
    await setPrice(tier);
    const quote = await market.getAttribute("data-cost");
    await closePanel(section);
    await openPanel(section, "goals");
    await section.locator("[data-environment]").waitFor();
    const stage = await checkService(section, score);
    assert.ok(await section.locator("[data-mission]").isVisible());
    if (i === 7) {
      await section.locator("[data-festival]").click();
      await section.locator('[data-festival][aria-pressed="true"]').waitFor();
    }
    await closePanel(section);
    if (i === 9) {
      await openPanel(section, "menu");
      await section.locator("[data-speed]").click();
      await section.locator('[data-speed][aria-pressed="true"]').waitFor();
      await closePanel(section);
    }
    const before = await read();
    assert.equal(before?.satisfaction ?? firstScore, score, "새로고침 뒤 전날 만족도 복원");
    const lvl = before?.level ?? 0;
    levels.add(lvl);

    const invoice = await shop(tier, i === 0);
    await repeatableStreet(page, seeds[i]);
    await section.locator("[data-begin-day]").click();
    await page.locator("[data-turn=play]").waitFor();
    const hud = section.locator("[data-counter-status]");
    const seconds = async () => Number(await hud.getAttribute("data-seconds"));
    const flour = () => section.locator("[data-batter]").getAttribute("data-batter").then(Number);
    const stock = await flour();
    assert.equal(Number(await hud.getAttribute("data-rate")), i === 9 ? 0.585 : 0.9);
    assert.deepEqual(
      await section.locator("[data-menu]").evaluateAll((menus) => menus.map((b) => Number(b.dataset.menu))),
      targetPacks(i + 1, lvl).flatMap((amount, id) => (amount > 0 && id > 0 ? [id - 1] : [])),
    );
    await compact(section);
    assert.equal(await hud.getAttribute("data-sold"), "0");
    const capacity = 3 + [2, 5, 6].filter((tool) => before?.tools.includes(tool)).length;
    assert.equal(await section.locator("[data-pan]").count(), capacity);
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
    const heat = i === 3 ? 1 : i === 4 ? 3 : 2;
    await section.locator('[data-heat="' + heat + '"]').click();
    await section.locator('[data-heat="' + heat + '"][aria-pressed=true]').waitFor();
    if (i === 1) {
      await section.locator("[data-pause]").click();
      const stopped = await seconds();
      await page.waitForTimeout(1150);
      assert.equal(await seconds(), stopped);
      await section.locator("[data-pause]").click();
    }
    const first = section.locator("[data-guest]");
    // On a quiet street the phone can ring before anyone reaches the counter.
    const offer = section.locator("[data-bulk-offer]");
    await first.or(offer).first().waitFor({ timeout: 55000 });
    const firstOffer = await offer.isVisible();
    if (firstOffer) {
      assert.ok(i >= 3);
      assert.equal(await seconds(), 48);
      await section.locator("[data-bulk-decline]").click();
      await offer.waitFor({ state: "hidden" });
    }
    await first.waitFor({ timeout: 55000 });
    await first.locator('[data-order-progress="0"]').waitFor();
    if (i === 0) {
      assert.equal(invoice, 3600);
      assert.equal(await first.getAttribute("data-flavor"), "팥");
      assert.match(await first.innerText(), /팥\s*2/);
      assert.equal(Number(await hud.getAttribute("data-queue")), 0);
    }
    // Keep the first customer's agreed price while changing the sign. Don't
    // inspect a future queue or change the order used to stock the stand.
    const quoted = await money(first, "price");
    await openPanel(section, "price");
    const stopped = await seconds();
    await setPrice(tier + 1);
    if (i === 0) await page.waitForTimeout(1150);
    assert.equal(await seconds(), stopped, "가격표를 보는 동안 영업 시계 정지");
    assert.equal(await money(first, "price"), quoted);
    await setPrice(tier);
    await closePanel(section);
    await compact(section);
    if (i === 6) {
      const flavor = await first.getAttribute("data-flavor");
      await section.locator("[data-menu]").filter({ hasText: flavor }).click();
      await page.keyboard.press("1");
      await section.locator('[data-pan="0"][data-stage=oiled]').waitFor();
      assert.equal(await flour(), stock);
      await page.keyboard.press("1");
      await section.locator('[data-pan="0"][data-stage=fill]').waitFor();
      assert.equal(await flour(), stock - 50);
      await page.keyboard.press("1");
      await section.locator('[data-pan="0"]:is([data-stage=front],[data-stage=back])').waitFor();
    }
    const data = await page.evaluate(
      async ({ i, firstOffer }) => {
        const game = document.querySelector("[data-game=bun]");
        const all = (s) => Array.from(game.querySelectorAll(s));
        const one = (s) => game.querySelector(s);
        const frame = () => new Promise((r) => requestAnimationFrame(r));
        const seen = new Set();
        const reviews = new Map();
        // Count successful transitions per pan. A click when the phone opens
        // can be ignored. The keyboard trial reaches the first front already.
        const stages = new Map(i === 6 ? [["0", "front"]] : []);
        const start = Date.now();
        let bulkDeclined = Number(firstOffer),
          oiled = Number(i === 6),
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
          if (one("[data-gift]")) throw Error("완판 뒤 선물 선택 창이 남아 있음");
          const hud = one("[data-counter-status]");
          const now = Number(hud.dataset.seconds);
          if (!Number.isInteger(now) || now < 0 || now > lowest) throw Error("영업 시계 오류 " + now);
          lowest = now;
          if (one("[data-bulk-offer]")) {
            if (i < 3 || now > 48 || bulkDeclined) throw Error("단체 주문 시점 또는 중복 오류");
            if (!one("[data-bulk-accept]")) throw Error("단체 주문 수락 버튼 누락");
            await frame();
            if (Number(hud.dataset.seconds) !== now) throw Error("단체 주문 검토 중 시간 경과");
            one("[data-bulk-decline]").click();
            bulkDeclined++;
            await frame();
            continue;
          }
          peak = Math.max(peak, Number(hud.dataset.queue));
          spill = Math.max(
            spill,
            document.documentElement.scrollWidth - innerWidth,
            game.scrollWidth - game.clientWidth,
          );
          const buyer = one("[data-guest]");
          const pans = all("[data-pan]");
          for (const pan of pans) {
            const { pan: id, stage } = pan.dataset;
            const prev = stages.get(id) ?? "empty";
            if (stage === prev) continue;
            if (stage === "oiled") oiled++;
            if (stage === "fill" && prev !== "oiled") throw Error(id + "번 틀 기름칠 없이 반죽");
            if (stage === "front") {
              if (prev !== "fill") throw Error(id + "번 틀 반죽 없이 속 넣기");
              fills++;
            }
            stages.set(id, stage);
          }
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
            const bye = one("[data-next-guest]:enabled");
            if (bye) {
              bye.click();
              calls++;
            }
            await frame();
            continue;
          }
          const order = buyer.dataset.flavor;
          const flavor = all("[data-menu]").find((b) => b.textContent.startsWith(order));
          if (!flavor) throw Error("없는 맛 " + order);
          const match = all("[data-shelf][data-fill]").filter((b) => b.dataset.fill === flavor.dataset.menu);
          const pack = one("[data-pack-guest]:enabled");
          const active = pans.filter((p) => p.dataset.stage !== "empty").length;
          let portions = Math.floor(Number(flavor.dataset.grams) / 15);
          if (!Number.isFinite(portions)) throw Error("재고 누락 " + order);
          const batter = Number(one("[data-batter]").dataset.batter);
          if (match.length && (match.length >= left || (!active && (!portions || batter < 50)))) {
            if (!pack) throw Error("포장 버튼 비활성 " + order);
            const handed = Math.min(match.length, left);
            const tray = Number(one("[data-tray]").dataset.count);
            pack.click();
            await frame();
            sales += handed;
            if (game.dataset.mode === "live" && Number(one("[data-counter-status]").dataset.sold) !== sales)
              throw Error("판매 수량과 포장량 불일치");
            bags++;
            if (handed >= 2 && handed === left) bundled += handed;
            const after = one("[data-guest]");
            const response = one("[data-service-change]");
            if (response && after?.dataset.guest === current && !reviews.has(current)) {
              const delta = Number(response.dataset.serviceChange);
              if (!Number.isInteger(delta) || delta < -4 || delta > 3)
                throw Error("팀 만족도 변화 범위 초과 " + delta);
              reviews.set(current, delta);
            }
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
            if (stage === "empty" && open-- > 0) {
              pan.click();
            } else if (stage === "oiled") pan.click();
            else if (stage === "fill" && portions-- > 0) {
              pan.click();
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
          reviews: [...reviews.values()],
          bulkDeclined,
          oiled,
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
      { i, firstOffer },
    );
    await page.locator("[data-turn=close]").waitFor();
    const took = (Date.now() - openAt) / 1000;
    const after = await read();
    assert.equal(data.spill, 0);
    assert.equal(data.bulkDeclined, Number(i >= 3), "4일째부터 단체 주문을 한 번만 제시");
    assert.ok(data.calls > 0 && data.bags > 0 && data.stocked >= data.sales, JSON.stringify(data));
    assert.equal(data.sales, after.total - (before?.total || 0), "매대 포장량과 판매 장부 대조");
    assert.ok(data.fills >= data.stocked);
    assert.ok(data.oiled >= data.fills && data.oiled > 0, "기름칠 없이 반죽이 들어간 틀");
    assert.ok(data.lowest <= 1 || data.declined > 0, "품절 마감 외에는 60초 경과");
    assert.equal(after.day, i + 2);
    const ending = section.locator("[data-ending]");
    const income = Number(await ending.getAttribute("data-income"));
    const receipt = "영업 순이익 " + income.toLocaleString("ko-KR") + "원";
    assert.ok((await ending.innerText()).includes(income.toLocaleString("ko-KR")));
    assert.equal(await ending.locator("[data-portion-report]").isVisible(), false);
    await ending.locator("[data-receipt-details]").click();
    if (i >= 3) assert.match(await ending.locator("[data-bulk-result]").innerText(), /단체 주문.*거절/);
    await ending.locator("[data-verdict]").waitFor();
    assert.ok(Number.isInteger(after.satisfaction) && after.satisfaction >= 0 && after.satisfaction <= 100);
    assert.equal(
      after.satisfaction,
      score + data.reviews.reduce((n, change) => n + change, 0),
      "팀별 점수 합계",
    );
    if (i === 0) assert.ok(after.satisfaction > firstScore, "첫 영업에서 따뜻한 완판으로 만족도 상승");
    await checkService(ending, after.satisfaction);
    const bill = await ending.innerText();
    const prize = Number(bill.match(/겨울장 상금\s*\+?([\d,]+)원/)?.[1].replaceAll(",", "") ?? 0);
    const opening = before?.cash ?? capital;
    const debt = before?.debt ?? principal;
    const repaid = Math.min(debt, Math.floor(Math.max(0, income) / 10));
    const closing = opening + income + prize - repaid - (before?.due ?? 0);
    assert.equal(after.debt, debt - repaid, "순익에서 10%만 자동 상환");
    assert.equal(await money(section.locator("[data-ending] [data-personal]"), "personal"), repaid);
    assert.equal(await money(section.locator("[data-ending] [data-debt]"), "debt"), after.debt);
    assert.equal(after.cash, Math.max(0, closing), "재료비가 이미 반영된 순익에 상금을 더하고 상환액을 차감");
    assert.equal(after.due ?? 0, Math.max(0, -closing));
    assert.ok(bill.includes("−" + invoice.toLocaleString("ko-KR") + "원"), "장보기 청구액");
    assert.match(bill, /미개봉 \d+봉 보관/);
    assert.ok(await section.locator("[data-portion-report]").isVisible());
    assert.ok(
      (await section.locator("[data-tray-report]").innerText()).includes("매대 판매 " + data.sales + "마리"),
    );
    if (i === 0) {
      assert.ok(data.flips && after.memories[0] > 0, "첫 완판 뒤 나래와의 추억 자동 적립");
      assert.ok(data.idle && data.bags < data.sales);
      assert.ok(data.sales <= 12 && data.calls >= 3 && data.bundled >= 2);
      // A shorter wait between goodbyes can change the number of arrivals,
      // even with the same stream. Check the actual hot sales, bags and tips.
      assert.equal(
        income,
        data.sales * 1000 + data.bundled * 50 + data.calls * 200 - data.bags * 25 - 300 - invoice,
      );
      assert.equal(prize, 700);
    }
    if (i === 3) assert.ok(data.loss);
    assert.ok(after.memories.every((n, who) => n >= (before?.memories[who] ?? 0) && n <= 3));
    if (i === 7) assert.ok(after.star && data.switches > 0, JSON.stringify(data) + bill);
    if (i === 3) {
      assert.equal(before.punches, 3);
      assert.equal(after.badges, 1);
    }
    if (before?.tools.includes(3)) assert.equal(data.flips, 0);
    await page.locator("[data-turn=close]").waitFor();
    assert.equal(await section.locator("[data-stock-open],[data-pan],[data-round-event]").count(), 0);
    await section.locator("[data-confirm-close]").click();
    await page.locator('[data-turn=prep][data-round="' + (i + 2) + '"]').waitFor();
    await compact(section);
    await button("가게 키우기").click();
    // Spend two shifts at each location before moving again. Reserve
    // supplies first, buying tools only from the surplus after every move.
    for (const [part, price] of [
      ["[data-expand]", [4000, 12500, 24000][lvl]],
      ['[data-upgrade="0"]', 2200],
      ['[data-upgrade="2"]', 4800],
      ['[data-upgrade="3"]', 6200],
      ['[data-upgrade="1"]', 3300],
      ['[data-upgrade="5"]', 7200],
      ['[data-upgrade="6"]', 11000],
    ]) {
      if (!price || (part === "[data-expand]" && i + 1 < 2 * (lvl + 1))) continue;
      // Keep the 11,000 won for the move and opening stock. Buy pan six
      // out of the first flagship takings, in time for the night market.
      if (part === '[data-upgrade="6"]' && lvl < 3) continue;
      const cash = (await read()).cash;
      if (cash - price < reserves[i]) continue;
      const opt = section.locator(part + ":enabled");
      if (await opt.count()) {
        await opt.click();
        assert.equal((await read()).cash, cash - price, "이전·장비 구매 금액");
      }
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
      "상환 " + repaid + "원 · 마감 보유 " + after.cash + "원",
      "만족도 " + score + "점(" + stage + "단계) → " + after.satisfaction + "점",
      "게임 60초 · 자동 조작 " + took.toFixed(1) + "초",
      JSON.stringify(data),
      "→",
      upgraded.level + 1 + "단계",
      upgraded.tools.join(","),
      upgraded.memories.join(""),
    );
    assert.equal(upgraded.satisfaction, after.satisfaction, "장비·가게 이전 뒤 만족도 유지");
    score = after.satisfaction;
    assert.deepEqual(errors, []);
  }
  assert.equal(levels.size, 4);
  assert.deepEqual([...pictures].sort(), [0, 1, 2, 3, 5, 6], "장비와 여섯 번째 틀 구매 확인");
  assert.equal((await read()).stamp, true);
  assert.deepEqual((await read()).memories, [3, 3, 3, 3]);
  await openPanel(section, "price");
  const replayTier = await money(section.locator("[data-sign]"), "sign");
  await closePanel(section);
  await shop(replayTier);
  await section.locator("[data-bake-ahead]").click();
  await page.locator("[data-game=bun][data-preparing=true]").waitFor();
  await beforeOpening(section);
  await section.locator("[data-open-shop]").click();
  await page.locator("[data-turn=play]").waitFor();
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
  await skipIntro(page);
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
  for (const phase of ["oiled", "fill", "flip", "ready"]) {
    for (const pan of [0, 1]) {
      await page.locator('[data-pan="' + pan + '"][data-stage=' + phase + "]:enabled").tap();
    }
  }
  await page.locator('[data-tray][data-count="2"]').waitFor();
  await page.locator('[data-guest="0"][data-left="2"]').waitFor();
  await page.locator("[data-pause]").tap();
  await page.locator("[data-pause]").tap();
  await page.locator("[data-pack-guest]:enabled").tap();
  await page.locator('[data-tray][data-count="0"]').waitFor();
  await page.locator('[data-guest="0"][data-left="0"]').waitFor();
  if (await page.locator("[data-next-guest]:enabled").count())
    await page.locator("[data-next-guest]:enabled").tap();
  await page.locator("[data-close-early]:enabled,[data-turn-away]:enabled").first().tap();
  // Two 20 g fillings leave just 5 g. The pair earned a 100 won bundle tip.
  await page.locator('[data-ending][data-income="1075"]').waitFor();
  assert.match(await page.locator("[data-ending]").innerText(), /1,075원/);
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
  await skipIntro(landscape);
  const pan = (phase) => landscape.locator('[data-pan="0"][data-stage="' + phase + '"]:enabled');
  await landscape.locator("[data-turn=prep]").waitFor();
  await landscape.locator("[data-stock-open]").tap();
  await landscape.locator("[data-stock-buy]:enabled").tap();
  await beforeOpening(landscape.locator("[data-game=bun]"));
  await landscape.locator("[data-begin-day]").tap();
  await pan("empty").tap();
  await landscape.locator("[data-continue]").tap();
  await pan("oiled").tap();
  await pan("fill").tap();
  await pan("front").waitFor();
  assert.ok(await landscape.locator("[data-pause]").isEnabled());
  assert.equal(await landscape.locator("[data-fast-wait]").isDisabled(), true);
  assert.deepEqual(errors, []);
  console.log("WebKit 680×320 가로 화면에서 기름칠·반죽·속 넣기·앞면 굽기 통과");
} finally {
  await safari.close();
}
