// Local production preview only. Run: node scripts/qa-dealer-chicken.mjs [http://127.0.0.1:4173/games/] [dealer|chicken]
// These are synthetic interaction checks, never measurements of player interest or retention.
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const origin = new URL(process.argv[2] || "http://127.0.0.1:4173/games/");
assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname), "Local preview required");
const games = process.argv[3] ? [process.argv[3]] : ["dealer", "chicken"];
assert.ok(games.every((g) => ["dealer", "chicken"].includes(g)));
const widths = [320, 375, 412, 768, 360, 924, 390, 320, 1024, 430];
const stories = {
  dealer: [
    "작은 화면 첫 매입",
    "진단 후 수리",
    "현금 도매",
    "큰 매물 우선",
    "시승 점검",
    "협상과 불발",
    "영업 중 새로고침",
    "알바 후 재진입",
    "키보드 판매",
    "수집가와 배송팀",
  ],
  chicken: [
    "작은 화면 첫 주문",
    "단체 주문 수락",
    "고가 메뉴",
    "수요 증가와 품절",
    "튀김 색 맞추기",
    "보온함 야식 배달",
    "영업 중 새로고침",
    "남는 닭 줄이기",
    "키보드 메뉴 변경",
    "불 조절과 최고 단계 메뉴",
  ],
};

// Preload only an empty season for repeatable shop conditions. All actions after
// load go through the actual controls and all ledger checks use saved outcomes.
function emptySeason(game, seed) {
  const common = { seed, phase: "market", log: [] };
  const state =
    game === "dealer"
      ? {
          ...common,
          cash: 920,
          trust: 0,
          inspected: [],
          owned: [],
          chosen: null,
          touched: null,
          repaired: false,
        }
      : { ...common, cash: 360, gear: [], fans: 0, ticket: null, crisp: null };
  return { state, active: false, best: null, previous: null };
}

async function trial(browser, game, i) {
  const car = game === "dealer",
    days = car ? 8 : 10,
    width = widths[i];
  const context = await browser.newContext({
    viewport: { width, height: 850 },
    hasTouch: i !== 8,
    reducedMotion: i === 4 ? "no-preference" : "reduce",
    locale: "ko-KR",
  });
  try {
    // Prevent outbound tracking and avoid external network timing in this test.
    await context.route("**/*", (r) =>
      new URL(r.request().url()).origin === origin.origin ? r.continue() : r.abort(),
    );
    const key = "dagyesan." + game + ".v1",
      seed = i === 9 ? 0 : 37 + i;
    await context.addInitScript(
      ({ key, initial }) => {
        if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(initial));
      },
      { key, initial: emptySeason(game, seed) },
    );
    const p = await context.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.url().startsWith(origin.origin) && r.status() >= 400) errors.push(r.status() + " " + r.url());
    });
    p.on("console", (m) => {
      if (m.type() === "error" && !m.text().includes("net::ERR_FAILED")) errors.push(m.text());
    });
    p.setDefaultTimeout(8000);
    const url = new URL(game, origin);
    await p.goto(url.href, { waitUntil: "domcontentloaded" });
    const root = p.locator('section[data-game="' + game + '"]');
    const sel = (k) => root.locator('[data-action="' + k + '"]:enabled');
    const has = async (k) => (await sel(k).count()) > 0;
    const press = async (el) => (i === 8 ? el.press("Enter") : el.tap());
    const tap = async (k) => press(sel(k).first());
    const read = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
    async function inspect(phase) {
      await p
        .locator('section[data-game="' + game + '"][data-phase="' + phase + '"] fieldset:enabled')
        .waitFor();
      const bad = await root.evaluate((el) =>
        [el, ...el.querySelectorAll("button,article,fieldset")]
          .filter((node) => node.clientWidth > 0 && node.scrollWidth - node.clientWidth > 3)
          .map((node) => node.tagName + " " + node.className),
      );
      assert.deepEqual(bad, [], "Horizontal overflow in " + phase + " " + bad.join(", "));
      assert.equal((await read()).state.phase, phase);
    }
    const seen = new Set();
    for (let day = 0; day < days; day++) {
      await inspect("market");
      const before = (await read()).state;
      let dealt = false;
      if (car) {
        if (i === 1 && (await has("inspect"))) await tap("inspect");
        if (!(await has("buy")) || (i === 7 && day === 0)) {
          await tap("work");
        } else {
          const buy = sel("buy");
          await press([1, 3, 9].includes(i) ? buy.last() : buy.first());
          dealt = true;
        }
      } else if (await has("relief")) {
        await tap("relief");
      } else {
        if ([8, 9].includes(i)) await press(root.locator('[aria-label="오늘의 메뉴"] button:enabled').last());
        if (i === 2 || i === 5) await press(root.locator('[aria-label="판매가"] button').last());
        if (i === 3) await press(root.locator('[aria-label="판매가"] button').first());
        if (i === 5 || i === 9) await press(root.getByRole("button", { name: "최대", exact: true }));
        if (i === 7) await press(root.getByRole("button", { name: "주문 한 마리 빼기" }));
        await tap("open");
        dealt = true;
      }
      if (dealt) {
        await inspect("sale");
        if (i === 6 && day === 1) {
          const saved = await read();
          await p.reload({ waitUntil: "domcontentloaded" });
          await inspect("sale");
          assert.deepEqual(await read(), saved);
          seen.add("resumed");
        }
        if (car) {
          if ([4, 5, 9].includes(i)) {
            const area = (await read()).state;
            await press(sel("check").nth([0, 1, 2, 0, 1, 2][(area.seed + day * 5) % 6]));
            await root.getByText(/문제 해결!/).waitFor();
            seen.add("test-drive");
          }
          if ([1, 3, 4, 5, 9].includes(i) && (await has("repair"))) {
            await tap("repair");
            assert.equal((await read()).state.repaired, true);
          }
          const sell = sel("sell");
          const bid = sell.filter({ hasText: "협상" });
          if (i === 5 && (await bid.count())) {
            await press(bid.first());
            seen.add("bid");
          } else if (i === 2) await press(sell.filter({ hasText: "즉시 인수" }));
          else if (i === 9 && day >= 2) {
            const option = sell.filter({ hasText: day >= 5 ? "수집가" : "배송팀" });
            if (await option.count()) {
              await press(option.first());
              seen.add(day >= 5 ? "collector" : "fleet");
            } else await tap("sell");
          } else await tap("sell");
        } else {
          if (i === 4 || i === 9) {
            await tap("heat");
            if (i === 9) {
              const adjust = root.getByRole("button", { name: "불 조절" });
              await press(adjust);
              await press(adjust);
            } else {
              // Poll on the next painted frame. Locator retries can start late in a short timing window.
              await p.waitForFunction(() =>
                document.querySelector('[data-game="chicken"]')?.textContent?.includes("노릇해요! 지금!"),
              );
            }
            await tap("scoop");
            assert.equal((await read()).state.crisp, "gold");
            seen.add("gold");
          }
          if (i === 5 && (await sel("serve").filter({ hasText: "야식 배달" }).count())) {
            await press(sel("serve").filter({ hasText: "야식 배달" }));
            seen.add("delivery");
          } else if (i === 1) await press(sel("serve").nth(1));
          else await tap("serve");
        }
      }
      await inspect(day + 1 === days ? "end" : "receipt");
      const after = (await read()).state,
        entry = after.log.at(-1);
      assert.equal(after.log.length, day + 1);
      const delta = car
        ? entry.gross - entry.acquisition - entry.overhaul - entry.check - 18
        : entry.revenue - entry.rent - entry.cost;
      assert.equal(after.cash, before.cash + delta);
      assert.equal(car ? entry.margin : entry.net, delta);
      if (day + 1 < days) {
        if ((await has("upgrade")) && [1, 3, 5, 6, 9].includes(i)) {
          await tap("upgrade");
          assert.ok((await read()).state.cash < after.cash);
        }
        await tap("next");
      }
    }
    const finished = await read();
    assert.equal(finished.best, finished.state.cash);
    if (i === 9) {
      if (car) {
        assert.ok(seen.has("fleet"));
        assert.ok(seen.has("collector"));
      } else assert.ok(finished.state.log.some((e) => e.recipe === "마늘 바삭"));
    }
    if (i === 6) assert.ok(seen.has("resumed"));
    if (i === 5) assert.ok(seen.has(car ? "bid" : "delivery"));
    await tap(i === 7 ? "reshuffle" : "replay");
    await inspect("market");
    const fresh = await read();
    assert.equal(fresh.previous, finished.state.cash);
    assert.equal(fresh.state.seed === seed, i !== 7);
    assert.equal(fresh.state.log.length, 0);
    assert.equal(fresh.active, false);
    await tap(car ? "buy" : "open");
    await inspect("sale");
    assert.equal((await read()).active, true);
    assert.deepEqual(errors, []);
    console.log(
      `PASS ${game} #${i + 1} ${width}px · ${stories[game][i]} · ${days}일 정산 · 재도전 · 런타임 오류 0`,
    );
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch();
let failed = 0;
try {
  for (const game of games) {
    for (let i = 0; i < 10; i += 2) {
      const results = await Promise.allSettled([trial(browser, game, i), trial(browser, game, i + 1)]);
      for (const [index, r] of results.entries())
        if (r.status === "rejected") {
          failed++;
          console.error("FAIL", game, i + index + 1, r.reason);
        }
    }
  }
} finally {
  await browser.close();
}
if (failed) process.exitCode = 1;
