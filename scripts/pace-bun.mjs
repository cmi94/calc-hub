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
    page.screenshot({ path: join(tmpdir(), "dgy-pace-" + root.port + "-bun-" + tag + ".png") });
  await page.goto(new URL("bungeoppang", root).href);
  await one("[data-stock-open]").waitFor();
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
      const menu = controls("[data-menu]").map((b) => ({
        id: b.dataset.menu,
        label: b.firstChild.textContent.trim(),
        active: b.getAttribute("aria-pressed") === "true",
        enabled: !b.disabled,
      }));
      const say = talk?.querySelector("b")?.innerText || "";
      const taste = menu.find((m) => say.startsWith(m.label));
      const pans = controls("[data-pan]").map((b) => ({
        phase: b.dataset.stage,
        active: !b.disabled,
        hot: b.dataset.hot === "true",
        filling: b.querySelector("small")?.innerText?.split(/\s/)[0],
      }));
      const shelf = controls("[data-shelf]");
      return {
        guest: talk?.dataset.guest ?? null,
        left: Number(talk?.dataset.left || 0),
        say,
        taste,
        pans,
        seconds: Number(status?.dataset.seconds),
        queue: Number(status?.dataset.queue),
        wait: talk?.querySelector("progress")?.value,
        free: shelf.filter((b) => b.dataset.fill === undefined).length,
        matches: shelf.filter((b) => taste && b.dataset.fill === taste.id).length,
        gifts: controls("[data-gift]").map((b) => b.innerText),
        canPack: available("[data-pack-guest]"),
        next: available("[data-next-guest]"),
        soldOut: available("[data-turn-away]"),
        canHelp: available("[data-assist=oven]"),
        early: available("[data-close-early]"),
        canSpeed: available("[data-fast-wait]"),
        speeding: el.querySelector("[data-fast-wait]")?.getAttribute("aria-pressed") === "true",
        paused: el.querySelector("[data-pause]")?.innerText === "계속",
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

  let lastCustomers = 0;
  timer.start();
  for (let day = 1; day <= 12; day++) {
    await hiddenOrders();
    const mission = await one("[data-mission]").innerText();
    const market = await one("[data-market]").innerText();
    await timer.read(
      (day === 1 ? mission : mission.split("\n").slice(2, 4).join(" ")) +
        " " +
        market.split("붕어빵 판매가")[0] +
        " " +
        (await one("[data-environment]").innerText()),
      2,
    );
    if (day === 2) await tap(btn("판매가 올리기"));
    if (day === 3) await tap(btn("판매가 내리기"));
    const festival = await one("[data-festival]").isVisible();
    if (festival) {
      await timer.read(await one("[data-festival]").innerText(), 2);
      await tap(one("[data-festival]"));
      if (lastCustomers < 7 && (await btn("판매가 내리기").isEnabled())) await tap(btn("판매가 내리기"));
    }
    const cheap = await btn("판매가 내리기").isDisabled();
    await timer.read(await one("[data-stock-open]").innerText());
    await tap(one("[data-stock-open]"));
    const buy = one("[data-stock-buy]:enabled");
    await buy.waitFor();
    await hiddenOrders();
    if (day === 1) {
      await shot("stock");
      await timer.read(
        (await one("[data-cart] p").innerText()) + " " + (await one("[data-cart] footer small").innerText()),
      );
    }
    // Stock a reserve based on the stand size and yesterday's traffic.
    const topUp = async (name) => {
      const add = btn(name + " 한 봉 담기");
      if ((await add.isVisible()) && (await add.isEnabled())) await tap(add);
    };
    const larger = await btn("고구마 한 봉 담기").isVisible();
    if (!larger || cheap || lastCustomers >= 7) {
      await topUp("반죽");
      if (!larger) await topUp("팥");
      await topUp("슈크림");
      if (await btn("치즈 한 봉 담기").isVisible()) await topUp("고구마");
    }
    if (story && festival) {
      for (const name of ["반죽", "고구마", "치즈", "피자"]) await topUp(name);
    }
    await timer.read(await buy.innerText(), 2);
    await tap(buy);
    await buy.waitFor({ state: "hidden" });
    await hiddenOrders();
    if (day === 1) await timer.read(await one("[data-begin-day]").innerText());
    await tap(one("[data-begin-day]"));
    const cooking = performance.now();
    await one("[data-turn=play]").waitFor();
    const first = await counter();
    assert.equal(first?.guest, null, "첫 손님이 개점과 동시에 등장함");
    assert.ok(first.seconds >= 58 && first.seconds <= 60, "60초 영업 확인");
    console.log("OPEN", day, first.seconds);
    // A first-time player tries filling the display. Later story runs avoid cold stock by awaiting a flavor.
    // Without a pan tap, the game master still interrupts before the first guest arrives.
    const incident = one("dialog[open] [data-round-event]");
    const startedBaking =
      (!story || (await game.locator("[data-menu]").count()) <= 1) &&
      !(await incident.isVisible()) &&
      (await attempt(one('[data-pan][data-stage="empty"]:enabled')));
    await incident.waitFor();
    const eventAt = performance.now();
    await timer.read(await incident.innerText(), 2);
    await tap(one("[data-continue]"));
    await incident.waitFor({ state: "hidden" });
    const eventSeconds = (performance.now() - eventAt) / 1000;
    const visitors = new Set(),
      served = new Set();
    let swipes = 0,
      presses = Number(startedBaking),
      fills = 0,
      switches = 0,
      help = 0,
      wait = 0,
      gifts = 0,
      failed = 0,
      packs = 0,
      shelfMoves = 0,
      turnedAway = 0,
      early = false,
      longestQueue = 0,
      boosts = 0,
      firstSeen;
    let lastTick = performance.now(),
      idle = false,
      prevSeconds = first.seconds;
    while (true) {
      const time = performance.now();
      assert.ok(time - cooking < 120000, "60초 영업이 끝나지 않음");
      const ui = await counter();
      if (idle) wait += time - lastTick;
      lastTick = time;
      if (!ui) break;
      assert.ok(ui.seconds >= 0 && ui.seconds <= prevSeconds, "마감 시계가 되돌아감");
      prevSeconds = ui.seconds;
      assert.ok(Number.isInteger(ui.queue) && ui.queue >= 0, "대기 인원 누락");
      longestQueue = Math.max(longestQueue, ui.queue);
      idle = ui.guest === null && ui.pans.every((p) => p.phase === "empty");
      if (ui.paused) {
        await attempt(one("[data-pause]"));
        continue;
      }
      if (fastWait && idle && ui.canSpeed && !ui.speeding) {
        if (await attempt(one("[data-fast-wait][aria-pressed=false]:enabled"))) boosts++;
        continue;
      }
      if (ui.guest !== null && !visitors.has(ui.guest)) {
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
        if (!served.has(ui.guest)) {
          served.add(ui.guest);
          if (ui.gifts.length) {
            await page.waitForTimeout(530);
            const gift = ui.gifts.find((x) =>
              /리본|목도리|기념사진|책갈피|망원경|연필|핫팩|테이프|겨울 골목|수건|빈 상자|큰 담요/.test(x),
            );
            const choice =
              ui.gifts.includes("책갈피") && ui.gifts.includes("연필")
                ? "연필"
                : ["책갈피", "기념사진", "테이프"].find((x) => ui.gifts.includes(x)) || gift;
            if (choice && (await one('[data-guest="' + ui.guest + '"]').isVisible())) {
              if (await attempt(btn(choice))) gifts++;
              else failed++;
            }
            continue;
          }
        }
        if (ui.next) {
          await attempt(one("[data-next-guest]:enabled"));
          continue;
        }
      }
      if (ui.soldOut) {
        if (await attempt(one("[data-turn-away]:enabled"))) turnedAway++;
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
      if (ui.taste && ui.left && !ui.taste.active && ui.taste.enabled) {
        if (await attempt(one('[data-menu="' + ui.taste.id + '"]:enabled'))) switches++;
        continue;
      }
      const filling = ui.pans.filter((p) => p.phase === "fill").length;
      const underway = ui.pans.filter(
        (p) => !["burn", "empty", "fill"].includes(p.phase) && p.filling === ui.taste?.label,
      ).length;
      const missing = ui.left - ui.matches - underway - filling;
      if (
        ui.taste?.active &&
        missing > 0 &&
        ui.canHelp &&
        (ui.left - ui.matches > ui.pans.length || ui.wait < 0.35 || ui.seconds < 5)
      ) {
        if (await attempt(one("[data-assist=oven]:enabled"))) help++;
        continue;
      }
      const hasEmptyPan = ui.pans.some((p) => p.phase === "empty" && p.active);
      if (canServe && missing > 0 && (!ui.taste?.enabled || (!hasEmptyPan && !underway && !filling))) {
        if (await attempt(one("[data-pack-guest]:enabled"))) packs++;
        continue;
      }
      const pour = ui.taste?.active && ui.taste.enabled && missing > 0 && hasEmptyPan;
      if (filling || pour) {
        const hit = await touchPans(ui.pans, filling ? "fill" : "empty", filling || missing);
        if (hit) {
          if (hit === "drag") swipes++;
          if (filling) fills++;
          presses++;
        }
        continue;
      }
      await page.waitForTimeout(85);
    }
    await one("[data-ending]").waitFor();
    const title = await one("[data-ending] h2").innerText(),
      verdict = await one("[data-verdict]").innerText(),
      ending = await one("[data-ending]").innerText(),
      trayReport = await one("[data-tray-report]").innerText();
    const guests = Number(ending.match(/줄 선 손님\s*(\d+)팀/)?.[1] ?? visitors.size);
    const complete = Number(ending.match(/팁 합계\s*(\d+)팀/)?.[1] ?? served.size);
    lastCustomers = guests;
    console.log(
      "SERVICE",
      day,
      JSON.stringify({
        title,
        verdict,
        seconds: (performance.now() - cooking) / 1000,
        eventSeconds,
        firstSeen: firstSeen ?? null,
        longestQueue,
        boosts,
        early,
        guests,
        atCounter: visitors.size,
        complete,
        presses,
        swipes,
        fills,
        switches,
        help,
        wait: wait / 1000,
        gifts,
        failed,
        shelfMoves,
        packs,
        turnedAway,
        trayReport,
      }),
    );
    if (startedBaking || guests) assert.ok(fills > 0 && shelfMoves > 0, "직접 속을 채워 매대에 옮기지 못함");
    if (day === 1) assert.ok(guests > 0 && packs > 0, "첫날 손님 포장 누락");
    if (day === 4 || day === 1) await shot("d" + day);
    const finished = ending.includes("막차가 떠난 강변");
    const stop = firstDayOnly || (!story && day === 4) || finished || day === 12;
    if (stop) await shot("result");
    await timer.read(
      verdict +
        " " +
        (await one("[data-ending] strong").innerText()) +
        " " +
        (ending.split("♥ ")[1]?.split("\n")[0] || ""),
      stop ? 1 : 2,
    );
    await tap(one("[data-confirm-close]"));
    await one("[data-turn=prep]").waitFor();
    timer.lap(day + "일차 마감");
    if (stop) {
      timer.end(finished ? "겨울 이야기 완성" : verdict);
      if (story) assert.ok(finished, "12일 안에 겨울 이야기 결말에 도달하지 못했습니다");
      break;
    }
    if (day < 6 || (story && !festival)) {
      await tap(btn("가게 키우기"));
      await timer.read((await one("h2").innerText()) + " " + (await one("strong").innerText()), 3);
      for (const selector of [
        "[data-expand]",
        '[data-upgrade="0"]',
        '[data-upgrade="2"]',
        '[data-upgrade="3"]',
        '[data-upgrade="1"]',
      ]) {
        const target = one(selector + ":enabled");
        if (await target.count()) {
          await timer.read(
            await target.evaluate((n) =>
              n.parentNode.className.includes("upgrade") ? n.parentNode.innerText : n.innerText,
            ),
            2,
          );
          await tap(target);
        }
      }
      await tap(btn("가게로 돌아가기"));
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
