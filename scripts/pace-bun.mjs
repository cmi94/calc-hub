// One continuous shop. Default endpoint is the first winter fair, --story plays on for the night-market ending.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { session } from "./pace.mjs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const root = new URL(process.env.GAMES_BASE_URL || "http://127.0.0.1:4173/games/");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(root.hostname));
const browser = await chromium.launch();
const story = process.argv.includes("--story");
const timer = session("bun");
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
  await one("[data-pan]:enabled, [data-stock-open]").waitFor();
  await shot("start");
  const dragRow = async (page, pans, stage, pressable) => {
    const idx = pans.indexOf(stage);
    const nodes = game.locator("[data-pan]");
    const last = pans.lastIndexOf(stage);
    if (pressable && idx >= 0 && last > idx) {
      await nodes.nth(idx).scrollIntoViewIfNeeded();
      const center = async (i) => {
        const b = await nodes.nth(i).boundingBox();
        return [b.x + b.width / 2, b.y + b.height / 2];
      };
      await page.mouse.move(...(await center(idx)));
      await page.mouse.down();
      await page.mouse.move(...(await center(last)), { steps: 10 });
      await page.mouse.up();
      return true;
    }
    await nodes.nth(idx).tap();
    return false;
  };
  const shopping = (await one("[data-stock-open]").count()) > 0;
  const newer = shopping || (await game.getByText(/틀을 누르거나 가로로/).count()) > 0;
  const hiddenOrders = async () => {
    assert.equal(
      await game.locator("[data-guest], [data-order-progress], [data-teams], [data-liked=true]").count(),
      0,
      "개점 전에 주문이 보임",
    );
  };
  let lastCustomers = 0;
  timer.start();
  for (let day = 1; day <= 12; day++) {
    if (shopping) await hiddenOrders();
    const mission = await one("[data-mission]").innerText(),
      market = await one("[data-market]").innerText();
    await timer.read(
      (day === 1 ? mission : mission.split("\n").slice(2, 4).join(" ")) +
        " " +
        market.split("붕어빵 판매가")[0] +
        (day === 1
          ? shopping
            ? await one("[data-environment]").innerText()
            : newer
              ? "틀을 누르거나 가로로 그어요 · 노랑 뒤집기 → 초록 팔기"
              : "틀을 눌러 시작 → 노란 틀 뒤집기 → 초록 틀 팔기"
          : ""),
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
    if (shopping) {
      const open = one("[data-stock-open]");
      const cheap = await btn("판매가 내리기").isDisabled();
      await timer.read(await open.innerText());
      await tap(open);
      const buy = one("[data-stock-buy]:enabled");
      await buy.waitFor();
      await hiddenOrders();
      if (day === 1) {
        await shot("stock");
        await timer.read(
          (await one("[data-cart] p").innerText()) +
            " " +
            (await one("[data-cart] footer small").innerText()),
        );
      }
      // Use yesterday's traffic and the posted sign, never the unopened queue.
      const larger = await btn("고구마 한 봉 담기").count();
      if (!larger && (await btn("슈크림 한 봉 담기").count())) {
        for (const name of ["반죽", "팥", "슈크림"]) await tap(btn(name + " 한 봉 담기"));
      }
      if (larger && (cheap || lastCustomers >= 7)) {
        await tap(btn("반죽 한 봉 담기"));
        await tap(btn("슈크림 한 봉 담기"));
        if (await btn("치즈 한 봉 담기").count()) await tap(btn("고구마 한 봉 담기"));
      }
      await timer.read(await buy.innerText(), 2);
      await tap(buy);
      await buy.waitFor({ state: "hidden" });
      await hiddenOrders();
      if (day === 1) await timer.read(await one("[data-begin-day]").innerText());
    }
    const turns = await one("[data-begin-day]").count();
    if (turns) await tap(one("[data-begin-day]"));
    if (shopping) await one("[data-guest]").waitFor();
    const cooking = performance.now();
    let swipes = 0,
      fills = 0,
      switches = 0,
      help = 0,
      presses = 0,
      wait = 0,
      guests = 0,
      servedAt = 0,
      lastTick = 0,
      complete = 0,
      gifts = 0,
      failed = 0,
      tapTime = 0;
    const pressed = new Set();
    if (shopping && day > 1) {
      await timer.move();
      const row = await game.locator("[data-pan]").evaluateAll((els) => els.map((b) => b.dataset.stage));
      if (await dragRow(page, row, "empty", true)) swipes++;
    } else await tap(one("[data-pan]"));
    if (shopping) await one('[data-pan="0"][data-stage="fill"]').waitFor();
    if (turns) {
      await timer.read(await one("[data-round-event]").innerText(), 2);
      await tap(one("[data-continue]"));
    }
    presses++;
    while (true) {
      assert.ok(performance.now() - cooking < 110000, "service timeout");
      const ui = await game.evaluate((el) => {
        if (el.dataset.mode !== "live") return;
        const talk = el.querySelector("[data-guest]");
        const pans = [...el.querySelectorAll("[data-pan]")].map((b) => b.dataset.stage);
        return {
          guest: Number(talk.dataset.guest),
          left: Number(talk.dataset.left),
          say: talk.querySelector("b").innerText,
          pans,
          gifts: [...el.querySelectorAll("[data-gift]")].map((b) => b.innerText),
          menu: el.querySelector("[data-menu][aria-pressed=true]")?.innerText,
          call: [...el.querySelectorAll("button")].some((b) =>
            /다음 손님 바로 부르기|막차 보내고 마감하기/.test(b.textContent),
          ),
        };
      });
      const time = performance.now();
      if (servedAt) wait += time - lastTick;
      lastTick = time;
      if (!ui) break;
      if (guests <= ui.guest) {
        guests = ui.guest + 1;
        servedAt = 0;
        if (guests > 1) {
          await timer.move();
          continue;
        }
      }
      const count = (stage) => ui.pans.filter((p) => p === stage).length;
      if (shopping && (await one("[data-turn-away]:enabled").count())) {
        await tap(one("[data-turn-away]:enabled"));
        continue;
      }
      if ((shopping || festival) && ui.left && ui.menu && !ui.menu.startsWith(ui.say.split(" ")[0])) {
        const target = game
          .locator("[data-menu]:enabled")
          .filter({ hasText: ui.say.split(" ")[0] })
          .first();
        if (await target.count()) {
          switches++;
          await target.tap();
          await page.waitForTimeout(185);
          continue;
        }
      }

      if (newer && ui.left > ui.pans.length && (await one("[data-assist=oven]:enabled").count())) {
        await tap(one("[data-assist=oven]:enabled"));
        help++;
        continue;
      }
      if (
        newer &&
        ui.left >= 3 &&
        guests > 1 &&
        count("empty") === ui.pans.length &&
        (await one("[data-assist=wrap]:enabled").count())
      ) {
        await tap(one("[data-assist=wrap]:enabled"));
        help++;
        continue;
      }
      if (!ui.left && !pressed.has(guests)) {
        complete++;
        pressed.add(guests);
        if (ui.gifts.length) {
          await page.waitForTimeout(780);
          // Match the words a player can see with a plausible gift.
          const gift = ui.gifts.find((x) =>
            /리본|목도리|기념사진|책갈피|망원경|연필|핫팩|테이프|겨울 골목|수건|빈 상자|큰 담요/.test(x),
          );
          const choice =
            ui.gifts.includes("책갈피") && ui.say.includes("그리려")
              ? "연필"
              : ui.gifts.includes("책갈피")
                ? "책갈피"
                : ui.gifts.includes("기념사진")
                  ? "기념사진"
                  : ui.gifts.includes("테이프")
                    ? "테이프"
                    : gift;
          if (choice)
            try {
              await game.locator('[data-guest="' + ui.guest + '"]').waitFor({ timeout: 100 });
              await btn(choice).tap({ timeout: 270 });
              gifts++;
            } catch {
              failed++;
            }
          continue;
        }
      }
      if (!ui.left && ui.call) {
        if (!servedAt) servedAt = time;
        if (time - servedAt > 550) {
          const call = game.getByRole("button", { name: /다음 손님 바로 부르기|막차 보내고 마감하기/ });
          try {
            await call.tap({ timeout: 220 });
          } catch {
            /* next guest already arrived */
          }
        }
      }
      const pour =
        ui.left > ui.pans.length - count("empty") && (await one('[data-stage="empty"]:enabled').count());
      const stage = ["burn", "ready", "flip", "fill", ...(pour ? ["empty"] : [])].find((a) => count(a) > 0);
      if (stage && time > tapTime) {
        if (await dragRow(page, ui.pans, stage, newer && stage !== "burn")) swipes++;
        if (stage === "fill") fills++;
        tapTime = performance.now() + 180;
        presses++;
      } else await page.waitForTimeout(75);
    }
    await one("[data-ending]").waitFor();
    lastCustomers = guests;
    const title = await one("[data-ending] h2").innerText(),
      verdict = await one("[data-verdict]").innerText(),
      ending = await one("[data-ending]").innerText();
    console.log(
      "SERVICE",
      day,
      JSON.stringify({
        title,
        verdict,
        seconds: (performance.now() - cooking) / 1000,
        guests,
        complete,
        presses,
        swipes,
        fills,
        switches,
        help,
        wait: wait / 1000,
        gifts,
        failed,
      }),
    );
    if (shopping) assert.ok(fills > 0, "속을 직접 채우지 못함");
    timer.lap(day + "일차 마감");
    if (day === 4 || day === 1) await shot("d" + day);
    if ((!story && day === 4) || ending.includes("막차가 떠난 강변") || day === 12) {
      const finished = ending.includes("막차가 떠난 강변");
      timer.end(finished ? "겨울 이야기 완성" : verdict);
      await shot("result");
      if (story) assert.ok(finished, "12일 안에 겨울 이야기 결말에 도달하지 못했습니다");
      break;
    }
    await timer.read(
      verdict +
        " " +
        (await one("[data-ending] strong").innerText()) +
        " " +
        (ending.split("♥ ")[1]?.split("\n")[0] || ""),
      2,
    );
    if (turns) await tap(one("[data-confirm-close]"));
    if (day < 6) {
      await tap(
        turns ? btn("가게 키우기") : game.locator("[data-ending] button").filter({ hasText: "가게 키우기" }),
      );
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
    } else if (!turns) await tap(btn("다음 날 장사"));
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
