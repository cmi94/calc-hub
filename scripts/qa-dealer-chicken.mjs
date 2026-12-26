// Local production preview only. Run: node scripts/qa-dealer-chicken.mjs [http://127.0.0.1:4173/games/] [dealer|chicken]
// These are synthetic interaction checks, never measurements of player interest or retention.
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const origin = new URL(process.argv[2] || process.env.GAMES_BASE_URL || "http://127.0.0.1:4173/games/");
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
    "첫 접촉 후 회복",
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
    "고온 조리와 막차 봉인",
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
    p.setDefaultTimeout(16000);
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
    const card = root.locator("[data-round-event]");
    const turn = async (step) => {
      await root.locator('[data-turn="' + step + '"]').waitFor();
      assert.equal(await root.locator("[data-turn]").count(), 1);
      assert.equal(await root.locator("[data-environment]").count(), Number(step === "prep"));
      if (step !== "play") assert.equal(await card.count(), 0);
    };
    let incident;
    async function reveal(day) {
      await card.waitFor();
      incident = await card.getAttribute("data-round-event");
      assert.ok(incident.startsWith(game + "-"));
      await turn("play");
      if (day === 2 && i === 6) {
        const saved = await read(),
          text = await card.innerText();
        await p.reload({ waitUntil: "domcontentloaded" });
        await card.waitFor();
        assert.equal(await card.innerText(), text);
        assert.deepEqual(await read(), saved);
      }
    }
    async function playCanvas(day) {
      const canvas = root.locator('[data-ready="true"] canvas[data-step]');
      await canvas.waitFor();
      await canvas.evaluate((c) => c.scrollIntoView({ block: "center", behavior: "instant" }));
      await canvas.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
      assert.equal(await has(car ? "sell" : "serve"), false);
      let bounds = await canvas.boundingBox();
      const position = (x, y) => [
        bounds.x + (x * bounds.width) / 480,
        bounds.y + (y * bounds.height) / (car ? 390 : 490),
      ];
      const pointer = i === 8 ? "keys" : [0, 4, 9].includes(i) ? "touch" : "mouse";
      const cdp = pointer === "touch" ? await context.newCDPSession(p) : null;
      async function drag(from, to) {
        const [x, y] = from;
        if (cdp) {
          await cdp.send("Input.dispatchTouchEvent", {
            type: "touchStart",
            touchPoints: [{ x, y }],
          });
          for (const t of [0.25, 0.6, 1])
            await cdp.send("Input.dispatchTouchEvent", {
              type: "touchMove",
              touchPoints: [{ x: x + t * (to[0] - x), y: y + t * (to[1] - y) }],
            });
          await cdp.send("Input.dispatchTouchEvent", {
            type: "touchEnd",
            touchPoints: [],
          });
        } else {
          await p.mouse.move(x, y);
          await p.mouse.down();
          await p.mouse.move(...to, { steps: 3 });
          await p.mouse.up();
        }
      }
      async function nextStep(step) {
        await p.waitForFunction(
          (old) => document.querySelector("canvas[data-step]")?.dataset.step !== old,
          step,
        );
      }
      if (car) {
        let lane = 1;
        for (let turn = 0; turn < 8; turn++) {
          const data = await p.evaluate(() => ({
            ...document.querySelector("canvas[data-step]")?.dataset,
          }));
          if (!data.step) break;
          if (data.step === "done") break;
          const goal = Number(data.lane);
          if (day === 0 && i === 7 && turn === 0) {
            await p.mouse.click(...position(240, 240));
            await p.waitForTimeout(1800);
          }
          if (pointer === "keys") {
            for (let k = 0; k < Math.abs(lane - goal); k++)
              await canvas.press(goal < lane ? "ArrowLeft" : "ArrowRight");
          } else await drag(position(120 + 120 * lane, 272), position(120 + 120 * goal, 270));
          lane = goal;
          if (data.park === "true") {
            await root.locator('canvas[data-park="ready"]').waitFor();
            if (pointer === "keys") await canvas.press("Space");
            else if (cdp) await p.touchscreen.tap(...position(240, 361));
            else await p.mouse.click(...position(240, 361));
            seen.add("park");
          }
          await nextStep(data.step);
        }
        await root.locator("[data-action=price]").first().waitFor();
        const mistakes = (await read()).state.mistakes;
        assert.ok(mistakes >= 0);
        if (i === 7 && day === 0) assert.ok(mistakes > 0);
        if (i === 0 || i === 3 || i === 5) {
          await press(sel("price").first());
          const cheap = +(await root.locator("[data-count]").getAttribute("data-count"));
          await press(sel("price").last());
          const pricey = +(await root.locator("[data-count]").getAttribute("data-count"));
          assert.ok(cheap >= pricey);
          if (i === 0 || !pricey) await press(sel("price").nth(2));
          seen.add("price");
        }
      } else {
        const slot = (n) => position([83, 240, 397][n % 3], [112, 236, 358][Math.floor(n / 3)]);
        for (let move = 0; move < 7; move++) {
          const data = await p.evaluate(() => ({
            ...document.querySelector("canvas[data-step]")?.dataset,
          }));
          if (!data.step) break;
          if (data.step === "done") break;
          const from = +data.from,
            to = +data.goal;
          if (data.step === "fry" && [4, 9].includes(i))
            await root.locator('canvas[data-color="gold"]').waitFor();
          if (data.step === "serve" && i === 7 && day === 0) await drag(slot(from), slot((to + 1) % 3));
          if (pointer === "keys") {
            await canvas.press("Space");
            const dx = (to % 3) - (from % 3),
              dy = Math.floor(to / 3) - Math.floor(from / 3);
            for (let x = 0; x < Math.abs(dx); x++) await canvas.press(dx > 0 ? "ArrowRight" : "ArrowLeft");
            for (let y = 0; y < Math.abs(dy); y++) await canvas.press(dy > 0 ? "ArrowDown" : "ArrowUp");
            await canvas.press("Space");
          } else await drag(slot(from), slot(to));
          seen.add(data.step);
          await nextStep(data.step);
          if (data.step === "raw") {
            await reveal(day);
            await press(i === 3 ? sel("cook").last() : sel("cook").first());
            await canvas.waitFor();
            await canvas.evaluate((c) => c.scrollIntoView({ block: "center", behavior: "instant" }));
            bounds = await canvas.boundingBox();
          }
        }
        await root.locator("[data-action=serve],[data-turn=close]").first().waitFor();
        const hand = (await read()).state;
        if (hand.phase === "receipt") {
          if (cdp) await cdp.detach();
          return;
        }
        assert.ok(hand.handoff);
        if (i === 7 && day === 0) assert.equal(hand.handoff.errors, 1);
        if ([4, 9].includes(i)) assert.equal(hand.crisp, "gold");
      }
      if (cdp) await cdp.detach();
    }
    async function packOrder(day, route) {
      const work = root.locator('[data-pack="' + route + '"]');
      const canvas = work.locator("[data-ready=true] canvas[data-item]");
      await canvas.waitFor();
      assert.equal(await has("serve"), false);
      if (day === 0 && i === 1) {
        await tap("cancel-pack");
        await press(sel("serve").nth(1));
        await canvas.waitFor();
      }
      const initial = (await read()).state;
      assert.equal(initial.pack.step, Number(initial.gear.includes(3)));
      const cdp = i === 9 ? await context.newCDPSession(p) : null;
      const defects = i === 1 && day === 0 ? 2 : i === 1 && day === 1 ? 1 : 0;
      for (let step = 0; step < 7; step++) {
        const state = (await read()).state;
        if (!state.pack) break;
        const id = state.pack.step + "-" + state.pack.errors;
        await work.locator('canvas[data-step="' + id + '"]').waitFor();
        const required = Number(await canvas.getAttribute("data-item"));
        const item = step < defects ? (required + 1) % 3 : required;
        if (i === 8) {
          await canvas.press(String(item + 1));
          await canvas.press("Enter");
        } else {
          await canvas.evaluate((c) => c.scrollIntoView({ behavior: "instant", block: "center" }));
          const b = await canvas.boundingBox();
          const pos = (x, y) => ({
            x: b.x + (b.width * x) / 480,
            y: b.y + (b.height * y) / 378,
          });
          const src = pos(80 + 160 * item, 293),
            dst = pos(240, 134);
          if (cdp) {
            await cdp.send("Input.dispatchTouchEvent", {
              type: "touchStart",
              touchPoints: [src],
            });
            await cdp.send("Input.dispatchTouchEvent", {
              type: "touchMove",
              touchPoints: [dst],
            });
            await cdp.send("Input.dispatchTouchEvent", {
              type: "touchEnd",
              touchPoints: [],
            });
          } else {
            await p.mouse.move(src.x, src.y);
            await p.mouse.down();
            await p.mouse.move(dst.x, dst.y, { steps: 4 });
            await p.mouse.up();
          }
        }
        await p.waitForFunction(
          ({ key, id }) => {
            const current = JSON.parse(localStorage.getItem(key)).state.pack;
            return !current || current.step + "-" + current.errors !== id;
          },
          { key, id },
        );
        if (i === 1 && day === 0 && step === 2) {
          assert.equal(await has("cancel-pack"), false);
          const saved = await read();
          await p.reload({ waitUntil: "domcontentloaded" });
          await canvas.waitFor();
          assert.deepEqual(await read(), saved);
        }
      }
      if (cdp) await cdp.detach();
      const log = (await read()).state.log.at(-1);
      assert.equal(log.packing.errors, defects);
      assert.equal(log.packing.extra, log.extra * (1 - defects));
      seen.add("packing");
    }
    async function workshop() {
      await tap("detail");
      for (let step = 0; step < 3; step++) {
        const shop = root.locator("[data-service]");
        if (!(await shop.count())) break;
        const task = await shop.locator("strong").first().innerText();
        const c = shop.locator("[data-ready=true] canvas");
        await c.waitFor();
        await c.focus();
        if (task.includes("유리")) for (const k of ["1", "2", "3", "4", "5", "6"]) await c.press(k);
        else if (task.includes("바람")) {
          await p.keyboard.down("Space");
          await p.waitForTimeout(1000);
          await p.keyboard.up("Space");
        } else {
          const matching = await c.evaluate((el) => {
            const g = el.getContext("2d"),
              xs = [90, 240, 390];
            const rgb = (x, y) => g.getImageData(x - 18, y, 1, 1).data.join(",");
            return xs.map((x) => xs.findIndex((k) => rgb(x, 97) === rgb(k, 234)));
          });
          for (let k = 0; k < 3; k++) {
            await c.press(String(k + 1));
            await c.press(String(matching[k] + 4));
          }
        }
        await root.locator('[data-service="' + step + '"]').waitFor({ state: "detached" });
      }
      assert.ok((await read()).state.service.hits >= 1);
    }
    async function customSauce() {
      await tap("counter");
      const board = root.locator("[data-counter]");
      for (let move = 0; move < 6; move++) {
        if (!(await board.count())) break;
        const step = await board.getAttribute("data-counter");
        const order = await board.locator("strong").innerText();
        const guest = ["빨간", "초록", "파란"].findIndex((x) => order.includes(x));
        const sauce = ["꿀", "매콤", "치즈"].findIndex((x) => order.includes(x));
        const c = board.locator('[data-ready=true] canvas[data-step="' + step + '"]');
        await c.press(String(1 + ((sauce + Number(i === 3 && move === 0)) % 3)));
        await c.press(String(4 + guest));
        await root.locator('[data-counter="' + step + '"]').waitFor({ state: "detached" });
      }
      const ticket = (await read()).state.log.at(-1).counterSales;
      assert.equal(ticket.hits, ticket.total - Number(i === 3));
    }
    for (let day = 0; day < days; day++) {
      await inspect("market");
      await turn("prep");
      incident = undefined;
      const before = (await read()).state;
      let dealt = false;
      if (car) {
        await press(sel("open").nth(i % 2));
        await inspect("auction");
        await turn("play");
        assert.equal(await card.count(), 0);
        await press([1, 3, 9].includes(i) ? sel("call").last() : sel("call").first());
        await reveal(day);
        if (i === 1 && (await has("inspect"))) await tap("inspect");
        if (!(await has("buy"))) {
          await tap("work");
        } else {
          const buy = sel("buy");
          await press([1, 3, 9].includes(i) ? buy.last() : buy.first());
          dealt = true;
        }
      } else if (await has("relief")) {
        await tap("relief");
        await turn("play");
        await playCanvas(day);
      } else {
        if ([8, 9].includes(i)) await press(root.locator('[aria-label="오늘의 메뉴"] button:enabled').last());
        if (i === 2 || i === 5) await press(root.locator('[aria-label="판매가"] button').last());
        if (i === 3) await press(root.locator('[aria-label="판매가"] button').first());
        if (i === 5 || i === 9) await press(root.getByRole("button", { name: "최대", exact: true }));
        if (i === 7) await press(root.getByRole("button", { name: "주문 한 마리 빼기" }));
        await tap(i === 0 ? "quick" : "open");
        await turn("play");
        assert.equal(await card.count(), 0);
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
        await playCanvas(day);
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
          if ([4, 9].includes(i) && day === 6) await workshop();
          const sell = sel("sell");
          const bid = sell.filter({ hasText: "협상" });
          if (i === 5 && (await bid.count())) {
            await press(bid.first());
            seen.add("bid");
          } else if (i === 2) await press(sell.filter({ hasText: "즉시 인수" }));
          else if (i === 9 && day >= 2) {
            const option = sell.filter({
              hasText: day >= 5 ? "수집가" : "배송팀",
            });
            if (await option.count()) {
              await press(option.first());
              seen.add(day >= 5 ? "collector" : "fleet");
            } else await tap("sell");
          } else await tap("sell");
        } else {
          if (i === 5 && (await sel("serve").filter({ hasText: "야식 배달" }).count())) {
            await press(sel("serve").filter({ hasText: "야식 배달" }));
            seen.add("delivery");
            await packOrder(day, "delivery");
          } else if (i === 1 || (i === 8 && day === 2) || (i === 9 && day === 9)) {
            await press(sel("serve").nth(1));
            await packOrder(day, "club");
          } else if ([3, 9].includes(i) && day === 7 && (await has("counter"))) await customSauce();
          else await tap("serve");
        }
      }
      await inspect("receipt");
      await turn("close");
      const after = (await read()).state,
        entry = after.log.at(-1);
      assert.equal(after.log.length, day + 1);
      assert.equal(entry.incident?.id, incident);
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
      }
      if (day === 3 && i === 6) {
        const saved = await read();
        await p.reload({ waitUntil: "domcontentloaded" });
        await inspect("receipt");
        assert.deepEqual(await read(), saved);
      }
      await tap("next");
    }
    await inspect("end");
    const finished = await read();
    assert.equal(finished.best, finished.state.cash);
    if (i === 9) {
      if (car) {
        assert.ok(seen.has("fleet"));
        assert.ok(seen.has("collector"));
      } else assert.ok(finished.state.log.some((e) => e.recipe === "마늘 바삭"));
    }
    if (car) assert.ok(seen.has("park"));
    if (!car && [1, 5, 8, 9].includes(i)) assert.ok(seen.has("packing"));
    if (!car && i === 9) assert.ok(seen.has("stamp") && seen.has("garlic"));
    if (i === 6) assert.ok(seen.has("resumed"));
    if (i === 5) assert.ok(seen.has(car ? "bid" : "delivery"));
    await tap(i === 7 ? "reshuffle" : "replay");
    await inspect("market");
    const fresh = await read();
    assert.equal(fresh.previous, finished.state.cash);
    assert.equal(fresh.state.tours, 1);
    assert.equal(fresh.state.medals, finished.state.log.filter((e) => e.stamp).length);
    assert.equal(+(await root.locator("[data-stamps]").getAttribute("data-stamps")), fresh.state.medals);
    assert.equal(fresh.state.seed === seed, i !== 7);
    assert.equal(fresh.state.log.length, 0);
    assert.equal(fresh.active, false);
    await tap("open");
    if (car) {
      await tap("call");
      await tap("buy");
    }
    await inspect("sale");
    assert.equal((await read()).active, true);
    assert.deepEqual(errors, []);
    console.log(
      `PASS ${game} #${i + 1} ${width}px · ${stories[game][i]} · Phaser ${i === 8 ? "키보드" : [0, 4, 9].includes(i) ? "터치" : "마우스"} · ${days}일 정산 · 재도전 · 런타임 오류 0`,
    );
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch();
let failed = 0;
try {
  const jobs = games
    .flatMap((game) => Array.from({ length: 10 }, (_, i) => ({ game, i })))
    .filter(({ i }) => !process.env.QA_ROUNDS || process.env.QA_ROUNDS.split(",").includes(String(i + 1)));
  await Promise.all(
    Array.from({ length: Number(process.env.QA_WORKERS || 5) }, async () => {
      while (jobs.length) {
        const { game, i } = jobs.shift();
        try {
          await trial(browser, game, i);
        } catch (error) {
          failed++;
          console.error("FAIL", game, i + 1, error);
        }
      }
    }),
  );
} finally {
  await browser.close();
}
if (failed) process.exitCode = 1;
