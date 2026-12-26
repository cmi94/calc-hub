// One continuous shop. Default endpoint is the first winter fair, --story plays on for the night-market ending.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { session } from "./pace.mjs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const root = new URL(process.env.GAMES_BASE_URL || "http://127.0.0.1:4173/games/");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(root.hostname));
const story = process.argv.includes("--story");
const firstDayOnly = process.argv.includes("--first-day");
const fastWait = process.argv.includes("--fast-wait");
assert.ok(!(firstDayOnly && story), "첫날 검사와 야시장 완주는 따로 실행하세요.");
const timer = session("bun");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    locale: "ko-KR",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(4500);
  await page.route("**/*", (r) =>
    r
      .request()
      .url()
      .startsWith(root.origin + "/")
      ? r.continue()
      : r.abort(),
  );
  const game = page.locator("[data-game=bun]"),
    one = (s) => game.locator(s).first();
  const btn = (name) => game.getByRole("button", { name, exact: true });
  const tap = async (target) => {
    await timer.move();
    await target.tap();
  };
  const shot = (tag) =>
    page.screenshot({
      path: join(
        tmpdir(),
        "dgy-pace-" + root.port + "-bun-" + (firstDayOnly ? "single-" : "") + tag + ".png",
      ),
    });
  await page.goto(new URL("bungeoppang", root).href);
  // A fresh profile skips the walkthrough. The timer starts at the playable shop.
  const skipIntro = page.locator("[data-intro-skip]");
  await skipIntro.waitFor();
  const intro = await one("[data-intro]").innerText();
  for (const token of ["10억 원", "5,000원", "1,000원", "10%", "가격표"])
    assert.ok(intro.includes(token), "첫 장사 안내 누락 " + token);
  await shot("intro");
  await skipIntro.tap();
  await skipIntro.waitFor({ state: "hidden" });
  await one("[data-stock-open]").waitFor();
  // The controls render before Phaser paints the street. Capture the first playable frame.
  await one('canvas[height="94"]').waitFor();
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  );
  await shot("start");
  const hiddenOrders = async () => {
    assert.equal(
      await game.locator("[data-guest], [data-order-progress], [data-teams], [data-liked=true]").count(),
      0,
      "개점 전에 주문이 보임",
    );
  };
  // Read only the visible order, tray and pans. There is no precomputed visitor list.
  const counter = () =>
    game.evaluate((el) => {
      if (el.dataset.mode !== "live") return null;
      const talk = el.querySelector("[data-guest]");
      const status = el.querySelector("[data-counter-status]");
      const controls = (selector) => [...el.querySelectorAll(selector)];
      const available = (selector) => !!el.querySelector(selector + ":enabled");
      const flavor = talk?.dataset.flavor;
      const item =
        flavor &&
        controls("[data-menu]").find(
          (b) => b.dataset.flavor === flavor || b.textContent.trim().startsWith(flavor),
        );
      const taste = item && {
        id: item.dataset.menu,
        label: flavor,
        grams: Number(item.dataset.grams),
        active: item.getAttribute("aria-pressed") === "true",
        enabled: !item.disabled,
      };
      const pans = controls("[data-pan]").map((b) => ({
        phase: b.dataset.stage,
        active: !b.disabled,
        hot: b.dataset.hot === "true",
        filling: b.dataset.flavor,
      }));
      const shelf = controls("[data-shelf]");
      return {
        guest: talk?.dataset.guest ?? null,
        left: Number(talk?.dataset.left || 0),
        price: Number(talk?.dataset.price),
        sold: Number(status?.dataset.sold),
        batter: Number(el.querySelector("[data-batter]")?.dataset.batter),
        taste,
        pans,
        rate: Number(status?.dataset.rate),
        seconds: Number(status?.dataset.seconds),
        queue: Number(status?.dataset.queue),
        wait: talk?.querySelector("progress")?.value,
        free: shelf.filter((b) => b.dataset.fill === undefined).length,
        matches: shelf.filter((b) => taste && b.dataset.fill === taste.id).length,
        bulk: available("[data-bulk-decline]"),
        heat: Number(el.querySelector('[data-heat][aria-pressed="true"]')?.dataset.heat),
        canPack: available("[data-pack-guest]"),
        next: available("[data-next-guest]"),
        soldOut: available("[data-turn-away]"),
        endsOnShortage: el.querySelector("[data-turn-away]")?.textContent.includes("마감하기"),
        canHelp: available("[data-assist=oven]"),
        early: available("[data-close-early]"),
        canSpeed: available("[data-fast-wait]"),
        speeding: el.querySelector("[data-fast-wait]")?.getAttribute("aria-pressed") === "true",
        paused: el.querySelector("[data-pause]")?.getAttribute("aria-label") === "계속",
      };
    });
  // Live buttons can disappear if someone walks away while we reach for them.
  const attempt = async (target) => {
    try {
      await target.tap({ timeout: 380 });
      await timer.move();
      return true;
    } catch (error) {
      if (error.name !== "TimeoutError") throw error;
      return false;
    }
  };
  const touchPans = async (pans, stage, limit) => {
    const slots = pans.flatMap((pan, id) => (pan.active && pan.phase === stage ? [id] : [])).slice(0, limit);
    if (!slots.length) return false;
    const target = (i) => one('[data-pan="' + i + '"][data-stage="' + stage + '"]:enabled');
    const first = target(slots[0]);
    if (slots.length === 1 || stage === "burn") return (await attempt(first)) ? "tap" : false;
    const last = target(slots.at(-1));
    if (!(await first.count()) || !(await last.count())) return false;
    const area = await one("[data-pan]").locator("..").boundingBox();
    if (!area) return false;
    if (area.y < 0 || area.y + area.height > 844)
      await one("[data-pan]").locator("..").scrollIntoViewIfNeeded();
    const box = async (n) => n.boundingBox({ timeout: 250 }).catch(() => null);
    const [start, end] = await Promise.all([box(first), box(last)]);
    if (!start || !end) return false;
    await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
    await page.mouse.down();
    try {
      await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, { steps: 6 });
    } finally {
      await page.mouse.up();
    }
    await timer.move();
    return "drag";
  };

  const amount = (text) => {
    const match = text.match(/([−-]?[\d,]+)원/);
    assert.ok(match, "금액 누락 " + text);
    return Number(match[1].replaceAll(",", "").replace("−", "-"));
  };
  const readBudget = async () => {
    const status = one("[data-counter-status]");
    await status.waitFor();
    const result = await status.evaluate((el) => ({
      cash: Number(el.dataset.cash),
      available: Number(el.dataset.available),
    }));
    for (const n of Object.values(result)) assert.ok(Number.isSafeInteger(n) && n >= 0, "재료비 잔액 오류");
    return result;
  };
  const readCart = async (day) => {
    const cart = one("[data-cart][open]");
    await cart.waitFor();
    await hiddenOrders();
    const rows = await cart.locator("[data-pack]").evaluateAll((packs) =>
      packs.map((b) => ({
        pack: Number(b.dataset.pack),
        label: b.querySelector("b").innerText,
        text: b.querySelector("small").innerText,
        qty: Number(b.querySelector("[data-qty]").dataset.qty),
        portions: Number(b.querySelector("[data-servings]").dataset.servings),
      })),
    );
    const level = Number(await one("[data-level]").getAttribute("data-level"));
    const packs = [0, 1];
    if (day >= 2) packs.push(2);
    if (day >= 3 && level >= 2) packs.push(3);
    if (day >= 3 && level >= 3) packs.push(4);
    if (day >= 3) packs.push(5);
    rows.sort((a, b) => a.pack - b.pack);
    assert.deepEqual(
      rows.map((r) => r.pack),
      packs,
      "가게 단계별 장보기 품목 오류",
    );
    const invoice = Number(await one("[data-stock-buy]").getAttribute("data-invoice"));
    const budget = Number(await cart.getAttribute("data-available"));
    const prices = rows.map((r) => amount(r.text));
    assert.equal(
      invoice,
      rows.reduce((v, r, i) => v + prices[i] * r.qty, 0),
      "보관 재료를 포함해 중복 결제함",
    );
    return { budget, invoice, prices, rows };
  };
  // Only use labels, supply quantities and prices exposed to the player.
  // Grow in the morning, after allowing for supplies at today's wholesale prices.
  let heated = false;
  const grow = async (day, available, reserve) => {
    if (day === 1 || available <= reserve) return;
    await tap(btn("가게 키우기"));
    await timer.read((await one("h2").innerText()) + " " + (await one("strong").innerText()), 3);
    const bought = [];
    for (const key of ["expand", 0, 2, 3, 4, 1, 5, 6]) {
      const target = one((key === "expand" ? "[data-expand]" : '[data-upgrade="' + key + '"]') + ":enabled");
      if (!(await target.count())) continue;
      const cost = amount(await target.innerText());
      // The heated display is optional. Leave a little extra for the next location's fillings.
      const buffer = key === "expand" ? 1500 : key === 4 ? 3000 : 0;
      if (available - cost < reserve + buffer) continue;
      await timer.read(
        await target.evaluate((n) => (n.hasAttribute("data-upgrade") ? n.parentNode.innerText : n.innerText)),
        2,
      );
      await tap(target);
      available -= cost;
      bought.push(key);
      if (key === 4) heated = true;
      if (key === "expand") reserve += buffer;
    }
    await tap(btn("가게로 돌아가기"));
    assert.equal((await readBudget()).available, available, "투자 후 남은 재료비 불일치");
    console.log("SHOP", day, JSON.stringify({ reserve, bought, available }));
  };
  const openPanel = async (name) => {
    await tap(one('[data-open-panel="' + name + '"]'));
    await one("[data-panel-close]").waitFor();
  };
  const closePanel = async () => {
    const close = one("[data-panel-close]");
    if (await close.isVisible()) await tap(close);
    await close.waitFor({ state: "hidden" });
  };
  const planDay = async (day, lastCustomers) => {
    await one('[data-turn=prep][data-round="' + day + '"]').waitFor();
    await openPanel("goals");
    const mission = await one("[data-mission]").innerText();
    const forecast = await one("[data-environment]").innerText();
    await timer.read((day === 1 ? mission : mission.split("\n").slice(0, 3).join(" ")) + " " + forecast, 2);
    const festival = await one("[data-festival]").isVisible();
    if (festival) {
      await timer.read(await one("[data-festival]").innerText(), 2);
      if ((await one("[data-festival]").getAttribute("aria-pressed")) !== "true")
        await tap(one("[data-festival]"));
    }
    await closePanel();
    await openPanel("price");
    const market = one("[data-market]");
    const price = Number(await market.getAttribute("data-cost"));
    assert.ok(price > 0, "한 마리 재료비 누락");
    await timer.read(
      (await market.innerText()).split("붕어빵 판매가")[0] + " " + (await one("[data-sign]").innerText()),
    );
    if (day === 2) await tap(btn("판매가 올리기"));
    if (day === 3) await tap(btn("판매가 내리기"));
    if (festival && lastCustomers < 7 && (await btn("판매가 내리기").isEnabled()))
      await tap(btn("판매가 내리기"));
    const sign = amount(await one("[data-sign]").innerText());
    await closePanel();
    return { festival, price, sign };
  };
  const supply = async (day, lastCustomers, { festival, price }) => {
    if (await one("[data-work]:enabled").isVisible()) {
      await timer.read(await one("[data-work]").innerText(), 2);
      await tap(one("[data-work]"));
    }
    const start = await readBudget();
    if (day === 1) assert.deepEqual(start, { cash: 5000, available: 5000 }, "시작 자금 확인");
    const goal = Math.max(15, Math.min(39, 3 * (lastCustomers + 1)));
    await grow(day, start.available, Math.max(350, price) * goal + 500);
    const wallet = await readBudget();
    await timer.read(await one("[data-stock-open]").innerText());
    await tap(one("[data-stock-open]"));
    const draft = await readCart(day);
    assert.equal(draft.budget, wallet.available, "장보기 가능액 불일치");
    if (day === 1) {
      assert.deepEqual(
        draft.rows.map((r) => r.qty),
        [4, 4],
        "첫 장보기 기본 수량 오류",
      );
      assert.equal(draft.invoice, 3600, "첫 장보기 기본 금액 오류");
      await shot("stock");
      await timer.read(
        (await one("[data-cart] p").innerText()) + " " + (await one("[data-cart] footer small").innerText()),
      );
    }
    // The shop's starter basket accounts for sealed bags. Extend it with matching batter and fillings
    // only while both fit. During a festival, spread the safety stock over the unlocked flavors.
    const { prices, rows } = draft;
    const packs = rows.map((row) => row.pack);
    let spare = draft.budget - draft.invoice;
    assert.ok(spare >= 0, "기본 장바구니가 보유액을 초과함");
    const stock = rows.map((r) => r.portions);
    // On opening day, make the trial batch first and buy the last pair of bags afterwards.
    const target = day === 1 ? stock[0] : Math.min(48, Math.max(goal, stock[0] + (festival ? 6 : 3)));
    while (
      Math.min(
        stock[0],
        stock.slice(1).reduce((a, b) => a + b, 0),
      ) < target
    ) {
      const total = stock.slice(1).reduce((a, b) => a + b, 0);
      const flour = stock[0] <= total ? prices[0] : 0;
      const flavors = stock
        .map((_, i) => i)
        .slice(1)
        .filter((i) => stock[i] < 48 && prices[i] + flour <= spare)
        .sort((a, b) => stock[a] - stock[b] || prices[a] - prices[b]);
      const filling = total <= stock[0] ? flavors[0] : null;
      if (flour > spare || filling === undefined) break;
      const toAdd = [...(flour ? [0] : []), ...(filling ? [filling] : [])];
      for (const i of toAdd) {
        await tap(btn(rows[i].label + " 한 봉 담기"));
        spare -= prices[i];
        stock[i] += 3;
      }
    }
    const final = await readCart(day);
    assert.deepEqual(
      final.rows.map((r) => r.portions),
      stock,
      "보관 재료와 주문 수량의 합계 오류",
    );
    assert.equal(final.invoice, draft.budget - spare, "실제 장바구니 합계 불일치");
    const buy = one("[data-stock-buy]:enabled");
    await timer.read(await buy.innerText(), 2);
    await tap(buy);
    await buy.waitFor({ state: "hidden" });
    await hiddenOrders();
    const ready = await readBudget();
    assert.deepEqual(ready, { cash: wallet.cash, available: spare }, "장보기 예약액과 지갑 불일치");
    console.log(
      "STOCK",
      day,
      JSON.stringify({
        cash: wallet.cash,
        budget: draft.budget,
        invoice: final.invoice,
        spare,
        packs,
        stock,
      }),
    );
    return { ...ready, invoice: final.invoice, packs, stock };
  };
  const bakeAhead = async (day, purchase) => {
    await timer.read(await one("[data-bake-ahead]").innerText(), 2);
    await tap(one("[data-bake-ahead]"));
    await page.locator("[data-game=bun][data-preparing=true]").waitFor();
    await hiddenOrders();
    const trays = one("[data-tray]");
    const heatControls = game.locator("[data-heat]");
    assert.deepEqual(
      await heatControls.evaluateAll((controls) => controls.map((b) => Number(b.dataset.heat)).sort()),
      [1, 2, 3],
      "불 세기 3단계 누락",
    );
    const heat = (await counter()).heat;
    if (day === 1) assert.equal(heat, 2, "기본 불 세기는 중불");

    assert.equal(await trays.getAttribute("data-heated"), String(heated), "온열 매대 설치 상태 불일치");
    // Cart pack numbers are stable even while the menu has gaps. Pizza uses pack 5 and menu 4.
    const { stock, packs } = purchase;
    const menuIds = await game
      .locator("[data-menu]")
      .evaluateAll((nodes) => nodes.map((node) => Number(node.dataset.menu)).sort((a, b) => a - b));
    assert.deepEqual(
      menuIds,
      packs.slice(1).map((n) => n - 1),
      "재료와 메뉴 번호 불일치",
    );
    const pick = day === 1 ? packs.indexOf(1) : stock.indexOf(Math.max(...stock.slice(1)), 1);
    const fill = packs[pick] - 1;
    const batch = Math.min(stock[0], stock[pick], day === 1 ? 2 : heated ? 3 : 1);
    const flavors = new Set(packs.filter((id, i) => id && stock[i] > 0).map((id) => id - 1));
    const menu = one('[data-menu="' + fill + '"]');
    if ((await menu.getAttribute("aria-pressed")) !== "true") await tap(menu);
    const since = performance.now();
    const stages = new Set();
    let taps = 0,
      swipes = 0;
    while (Number(await trays.getAttribute("data-count")) < batch) {
      assert.ok(performance.now() - since < 15000, "미리 굽기 진행 불가");
      const ui = await counter();
      if (ui.paused) {
        await attempt(one("[data-pause]"));
        continue;
      }
      assert.equal(ui.guest, null, "개점 전 손님 등장");
      assert.ok(!ui.pans.some((p) => p.phase === "burn"), "개점 전 빵을 태웠어요");
      const filled =
        ui.pans.filter((p) => p.phase !== "empty").length + Number(await trays.getAttribute("data-count"));
      const stage =
        ["ready", "flip", "fill", "oiled"].find((s) => ui.pans.some((p) => p.phase === s)) ||
        (filled < batch ? "empty" : null);
      if (stage) {
        const result = await touchPans(ui.pans, stage, stage === "empty" ? batch - filled : batch);
        if (result && day === 1 && stage === "empty") {
          assert.equal((await counter()).batter, ui.batter, "기름칠 중 반죽 차감");
          await shot("oiled");
        }
        if (result) {
          taps++;
          stages.add(stage);
        }
        if (result === "drag") swipes++;
      } else await page.waitForTimeout(70);
    }
    for (const step of ["empty", "oiled", "fill", "ready"])
      assert.ok(stages.has(step), "미리 굽기 단계 누락 " + step);
    assert.equal(await one("[data-round-event]").count(), 0, "영업 전 사건 공개");
    const back = one("[data-prep-back]");
    await tap(back);
    await one("[data-stock-open]").waitFor();
    const reserved = await readBudget();
    assert.equal(reserved.available, purchase.available, "준비로 복귀하자 예약액이 달라짐");
    await hiddenOrders();
    // After baking, checkout must only charge new bags. Keep a small reserve of the most depleted filling.
    let extra = 0;
    if (day === 1 || (stock.length > 2 && purchase.available > 0)) {
      await tap(one("[data-stock-open]"));
      const top = await readCart(day);
      assert.equal(top.budget, purchase.available, "미리 구운 뒤 구매 한도에서 기존 재료비가 빠지지 않음");
      assert.equal(top.invoice, 0, "추가 구매가 이전 결제액까지 청구함");
      assert.equal(top.rows[0].portions, stock[0] - batch, "사용한 반죽 복원됨");
      assert.equal(top.rows[pick].portions, stock[pick] - batch, "사용한 속 복원됨");
      const low = top.rows
        .map((row, i) => ({ i, ...row }))
        .slice(1)
        .sort((a, b) => a.portions - b.portions)[0];
      const add =
        day === 1 && top.prices[0] + top.prices[pick] <= top.budget
          ? [0, pick]
          : low.portions < 6 && top.prices[low.i] <= top.budget
            ? [low.i]
            : [];
      if (add.length) {
        for (const i of add) {
          await tap(btn(top.rows[i].label + " 한 봉 담기"));
          extra += top.prices[i];
          if (i) flavors.add(packs[i] - 1);
        }
        assert.equal((await readCart(day)).invoice, extra, "추가 청구액 오류");
        await timer.read(await one("[data-stock-buy]").innerText(), 2);
        await tap(one("[data-stock-buy]:enabled"));
      } else await tap(btn("장보기 닫기"));
      await one("[data-cart][open]").waitFor({ state: "hidden" });
      const paid = await readBudget();
      assert.deepEqual(
        paid,
        { cash: purchase.cash, available: purchase.available - extra },
        "추가 장보기 후 총액 오류",
      );
    }
    if (day === 1) assert.equal(extra, 900, "첫날 반죽·팥 추가 구매 금액 오류");
    console.log(
      "PREP",
      day,
      JSON.stringify({
        batch,
        heat,
        fill,
        stages: [...stages],
        taps,
        swipes,
        extra,
        remaining: purchase.available - extra,
      }),
    );
    return { batch, extra, flavors, heat };
  };

  let lastCustomers = 0;
  let debt = 1_000_000_000;
  timer.start();
  for (let day = 1; day <= 12; day++) {
    await hiddenOrders();
    const ledger = one("[data-ledger-open]");
    assert.equal(Number(await ledger.getAttribute("data-debt")), debt, "개점 전 상환 장부 불일치");
    if (day === 1) await timer.read(await ledger.innerText());
    const plan = await planDay(day, lastCustomers);
    const stock = await supply(day, lastCustomers, plan);
    const pre = await bakeAhead(day, stock);
    if (day === 1) await timer.read(await one("[data-begin-day]").innerText());
    await tap(one("[data-begin-day]"));
    const cooking = performance.now();
    await one("[data-turn=play]").waitFor();
    const first = await counter();
    assert.equal(first?.guest, null, "첫 손님이 개점과 동시에 등장함");
    assert.ok(first.seconds >= 58 && first.seconds <= 60, "60초 영업 확인");
    assert.equal(first.rate, 0.9, "영업 시작 시 기본 재생 속도 불일치");
    console.log("OPEN", day, first.seconds, first.rate);
    assert.equal(Number(await one("[data-tray]").getAttribute("data-count")), pre.batch, "미리 구운 빵 누락");
    // The first batch is already on display. Wait for the incident, then bake to incoming orders.
    const incident = one("dialog[open] [data-round-event]");
    await incident.waitFor();
    const eventAt = performance.now();
    await timer.read(await incident.innerText(), 2);
    await tap(one("[data-continue]"));
    await incident.waitFor({ state: "hidden" });
    const eventSeconds = (performance.now() - eventAt) / 1000;
    const orders = [];
    const visitors = new Set(),
      served = new Set();
    let swipes = 0,
      presses = 0,
      oils = 0,
      pours = 0,
      fills = 0,
      switches = 0,
      help = 0,
      wait = 0,
      declined = 0,
      bulkSeconds = 0,
      packs = 0,
      shelfMoves = 0,
      turnedAway = 0,
      early = false,
      longestQueue = 0,
      boosts = 0,
      firstSeen;
    let sold = 0,
      lastTick = performance.now(),
      idle = false,
      prevSeconds = first.seconds;
    while (true) {
      const time = performance.now();
      // A 60-second shift runs at 0.9x. Incident reading and a paused panel do not advance it.
      assert.ok(time - cooking - (eventSeconds + bulkSeconds) * 1000 < 120000, "60초 영업이 끝나지 않음");
      const ui = await counter();
      if (idle) wait += time - lastTick;
      lastTick = time;
      if (!ui) break;
      if (ui.bulk) {
        const offerAt = performance.now();
        assert.ok(day >= 4 && ui.seconds <= 48, "단체 주문이 너무 일찍 발생함");
        await timer.read(await one("[data-bulk-offer]").innerText(), 2);
        await tap(one("[data-bulk-decline]"));
        await one("[data-bulk-offer]").waitFor({ state: "hidden" });
        bulkSeconds += (performance.now() - offerAt) / 1000;
        declined++;
        lastTick = performance.now();
        continue;
      }
      assert.equal(ui.heat, pre.heat, "선택하지 않은 불 세기로 바뀜");
      assert.ok(ui.seconds >= 0 && ui.seconds <= prevSeconds, "마감 시계가 되돌아감");
      prevSeconds = ui.seconds;
      if (!fastWait) assert.equal(ui.rate, 0.9, "기본 속도 변경됨");
      assert.ok(Number.isInteger(ui.sold) && ui.sold >= sold, "판매량 누락 또는 감소");
      sold = ui.sold;
      assert.ok(Number.isInteger(ui.queue) && ui.queue >= 0, "대기 인원 누락");
      longestQueue = Math.max(longestQueue, ui.queue);
      idle = ui.guest === null && ui.pans.every((p) => p.phase === "empty" || p.phase === "oiled");
      if (ui.paused) {
        await attempt(one("[data-pause]"));
        continue;
      }
      if (fastWait && idle && ui.canSpeed && !ui.speeding) {
        if (await attempt(one("[data-fast-wait][aria-pressed=false]:enabled"))) boosts++;
        continue;
      }
      if (ui.guest !== null && !visitors.has(ui.guest)) {
        assert.ok(ui.taste && ui.price >= plan.sign, "손님 주문 맛 또는 가격 누락");
        assert.ok(Number.isSafeInteger(ui.taste.grams) && ui.taste.grams >= 0, "메뉴 재고 누락");
        assert.ok(pre.flavors.has(Number(ui.taste.id)), "장보지 않은 맛을 주문함 " + ui.taste.label);
        if (day === 1 && !visitors.size)
          assert.deepEqual([ui.taste.label, ui.left], ["팥", 2], "첫 주문 불일치");
        orders.push(ui.taste.label + " " + ui.left);
        visitors.add(ui.guest);
        firstSeen ??= 60 - ui.seconds;
        await timer.move();
        continue;
      }
      const ready = ui.pans.some((p) => p.phase === "ready");
      const canServe = ui.canPack && ui.left > 0 && ui.matches > 0;
      if (canServe && (ui.matches >= ui.left || !ui.free || ui.wait < 0.24 || ui.seconds <= 2)) {
        if (await attempt(one("[data-pack-guest]:enabled"))) packs++;
        continue;
      }
      // The green pan only moves the cake to the shelf. Preserve hot cakes even on an empty street.
      const urgent = ui.pans.find(
        (p) => p.hot && ["ready", "flip"].includes(p.phase) && (p.phase !== "ready" || ui.free),
      );
      const stage =
        urgent?.phase ||
        ["ready", "flip", "burn"].find(
          (k) => ui.pans.some((p) => p.phase === k) && (k !== "ready" || ui.free),
        );
      if (stage) {
        const hit = await touchPans(ui.pans, stage, stage === "ready" ? ui.free : ui.pans.length);
        if (hit) {
          if (hit === "drag") swipes++;
          if (stage === "ready") shelfMoves++;
          presses++;
        }
        continue;
      }
      if (ui.guest !== null && !ui.left) {
        served.add(ui.guest);
        if (ui.next) {
          await attempt(one("[data-next-guest]:enabled"));
          continue;
        }
      }
      if (ui.soldOut) {
        if (await attempt(one("[data-turn-away]:enabled"))) {
          turnedAway++;
          early ||= ui.endsOnShortage;
        }
        continue;
      }
      if (ui.early) {
        early = await attempt(one("[data-close-early]:enabled"));
        continue;
      }
      // Clear an unrelated cake only when the rack is full and a different order is blocked.
      if (!ui.free && !canServe && (ui.left || ready)) {
        const freeSlot = one("[data-shelf][data-fill]:enabled");
        if (await freeSlot.count()) await attempt(freeSlot);
        else await attempt(one("[data-clear-mode]:enabled"));
        continue;
      }
      const filling = ui.pans.filter((p) => p.phase === "fill").length;
      if (filling && ui.taste && ui.left && !ui.taste.active && ui.taste.enabled) {
        if (await attempt(one('[data-menu="' + ui.taste.id + '"]:enabled'))) switches++;
        continue;
      }
      const underway = ui.pans.filter(
        (p) => ["front", "flip", "back", "ready"].includes(p.phase) && p.filling === ui.taste?.label,
      ).length;
      const missing = ui.left - ui.matches - underway - filling;
      if (
        ui.taste?.active &&
        missing > 0 &&
        ui.canHelp &&
        ui.taste.grams >= 15 * (filling + 1) &&
        (ui.left - ui.matches > ui.pans.length || ui.wait < 0.35 || ui.seconds < 5)
      ) {
        if (await attempt(one("[data-assist=oven]:enabled"))) help++;
        continue;
      }
      // Oil does not consume stock. Pour only into oiled pans and never start more than the available filling.
      const oiled = ui.pans.filter((p) => p.active && p.phase === "oiled").length;
      const empty = ui.pans.filter((p) => p.active && p.phase === "empty").length;
      const available = ui.taste?.enabled
        ? Math.min(missing, Math.floor(ui.batter / 50), Math.floor(ui.taste.grams / 15) - filling)
        : 0;
      if (canServe && missing > 0 && !underway && !filling && (available <= 0 || !(oiled || empty))) {
        if (await attempt(one("[data-pack-guest]:enabled"))) packs++;
        continue;
      }
      const action = filling
        ? "fill"
        : available > 0 && oiled
          ? "oiled"
          : available > 0 && empty
            ? "empty"
            : null;
      if (action) {
        const hit = await touchPans(ui.pans, action, filling || available);
        if (hit) {
          if (hit === "drag") swipes++;
          if (action === "empty") oils++;
          if (action === "oiled") pours++;
          if (action === "fill") fills++;
          presses++;
        }
        continue;
      }
      await page.waitForTimeout(85);
    }
    await one('[data-ending][data-turn=close][data-round="' + day + '"]').waitFor();
    const serviceSeconds = (performance.now() - cooking) / 1000;
    if (day === 1 || day === 4) await shot("summary" + day);
    const summary = await one("[data-ending] strong").innerText();
    const detailsButton = one("[data-receipt-details]");
    assert.equal(await detailsButton.getAttribute("aria-expanded"), "false");
    await timer.read(summary);
    await tap(detailsButton);
    await one("[data-tray-report]").waitFor();
    assert.equal(await detailsButton.getAttribute("aria-expanded"), "true");
    const title = await one("[data-ending] h2").innerText(),
      verdict = await one("[data-verdict]").innerText(),
      ending = await one("[data-ending]").innerText(),
      trayReport = await one("[data-tray-report]").innerText();
    const guests = Number(ending.match(/줄 선 손님\s*(\d+)팀/)?.[1] ?? visitors.size);
    const complete = Number(ending.match(/팁 합계\s*(\d+)팀/)?.[1] ?? served.size);
    const traySales = Number(trayReport.match(/매대 판매\s*(\d+)마리/)?.[1] ?? sold);
    assert.ok(traySales >= sold, "마감 후 판매량 감소");
    lastCustomers = guests;
    console.log(
      "SERVICE",
      day,
      JSON.stringify({
        title,
        verdict,
        seconds: serviceSeconds,
        clockRate: first.rate,
        sold: traySales,
        eventSeconds,
        firstSeen: firstSeen ?? null,
        longestQueue,
        boosts,
        early,
        guests,
        atCounter: visitors.size,
        orders,
        complete,
        presses,
        swipes,
        oils,
        pours,
        fills,
        switches,
        help,
        wait: wait / 1000,
        heat: pre.heat,
        declined,
        bulkSeconds,
        shelfMoves,
        packs,
        turnedAway,
        trayReport,
      }),
    );
    if (fills > 0 && guests > 1) assert.ok(shelfMoves > 0, "직접 속을 채운 빵을 매대에 옮기지 못함");
    if (day === 1) assert.ok(guests > 0 && packs > 0, "첫날 손님 포장 누락");
    if (day === 4 || day === 1) await shot("d" + day);
    // Do not subtract the reservation twice. Net income already includes purchased bags.
    const profit = await one("[data-ending]").evaluate((n) => Number(n.dataset.income));
    assert.ok(Number.isSafeInteger(profit), "영업 순이익 누락");
    assert.equal(amount(summary), profit, "요약 영수증 순이익 불일치");
    assert.equal(amount(await one("[data-ending] strong").innerText()), profit, "상세 영수증 순이익 불일치");
    const prize = ending.includes("겨울장 상금") ? amount(ending.split("겨울장 상금")[1]) : 0;
    const cost = stock.invoice;
    assert.equal(Math.abs(amount(ending.split("오늘 산 재료")[1])), cost + pre.extra, "영수증 재료비 불일치");
    const paid = Math.min(debt, Math.max(0, Math.floor(profit / 10)));
    const balance = stock.available + cost + profit + prize - paid;
    debt -= paid;
    assert.equal(
      Number(await one("[data-ending] [data-personal]").getAttribute("data-personal")),
      paid,
      "마감 상환액과 이익의 10% 불일치",
    );
    assert.equal(
      Number(await one("[data-ending] [data-debt]").getAttribute("data-debt")),
      debt,
      "마감 후 빚 불일치",
    );
    const expected = { debt, paid, profit, prize, cost: cost + pre.extra, balance };
    console.log("RECEIPT", day, JSON.stringify(expected));
    const finished = ending.includes("막차가 떠난 강변");
    const stop = firstDayOnly || (!story && day === 4) || finished || day === 12;
    if (stop) await shot("result");
    await timer.read(
      verdict +
        " " +
        (await one("[data-ending] strong").innerText()) +
        " " +
        (await one("[data-ending] [data-debt]").innerText()) +
        " " +
        (ending.split("♥ ")[1]?.split("\n")[0] || ""),
      stop ? 1 : 2,
    );
    await tap(one("[data-confirm-close]"));
    await one("[data-turn=prep]").waitFor();
    assert.equal(Number(await ledger.getAttribute("data-debt")), debt, "순이익 10% 상환액 불일치");
    assert.equal((await readBudget()).cash, Math.max(0, balance), "이월 보유금과 영수증 불일치");
    timer.lap(day + "일차 마감");
    if (stop) {
      timer.end(finished ? "겨울 이야기 완성" : verdict);
      if (story) assert.ok(finished, "12일 안에 겨울 이야기 결말에 도달하지 못했습니다");
      break;
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
