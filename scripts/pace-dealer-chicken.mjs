// node scripts/pace-dealer-chicken.mjs [4173|4174] [dealer|chicken]
// Fresh profiles. Only visible labels, screen colours and normal mouse input inform decisions.
// No seeded season, storage access, accelerated clock or automatic replay.
import { chromium } from "@playwright/test";
import { session } from "./pace.mjs";
import assert from "node:assert/strict";

const port = Number(process.argv[2] || 4173);
assert.ok(Number.isInteger(port) && port >= 4173 && port <= 4299);
const base = "http://127.0.0.1:" + port;
const browser = await chromium.launch();
async function run(game) {
  const car = game === "dealer";
  const timer = session(game);
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: "ko-KR" });
  page.setDefaultTimeout(13000);
  await page.route("**/*", (r) => (new URL(r.request().url()).origin === base ? r.continue() : r.abort()));
  await page.goto(base + "/games/" + game);
  const root = page.locator("[data-game=" + game + "]");
  const action = (k) => root.locator('[data-action="' + k + '"]:enabled');
  const exists = async (el) => (await el.count()) > 0;
  const press = async (el) => {
    await el.scrollIntoViewIfNeeded();
    await timer.move(1);
    await el.click();
  };
  const board = root.locator("[data-ready=true] canvas");
  const center = async () => {
    await board.waitFor();
    await board.evaluate((c) => c.scrollIntoView({ block: "center", behavior: "instant" }));
  };
  const drag = async (x1, y1, x2, y2, h) => {
    const b = await board.boundingBox();
    const mouse = (x, y, steps = 1) =>
      page.mouse.move(b.x + (x * b.width) / 480, b.y + (y * b.height) / h, { steps });
    await mouse(x1, y1);
    await page.mouse.down();
    await mouse(x2, y2, 9);
    await page.mouse.up();
  };
  const lines = async () =>
    (await root.innerText())
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
  const lap = (d, name) => timer.lap(game + " " + (d + 1) + "일 " + name);
  async function drive() {
    await center();
    // Watch for the mint gate at the top of a lane, or the red parking strip at the bottom.
    let lane = 240;
    for (let k = 0; k < 16; k++) {
      const cue = await (
        await page.waitForFunction(
          (prev) => {
            const c = document.querySelector('[data-game="dealer"] canvas');
            if (!c || c.height !== 390) return "arrived";
            const ctx = c.getContext("2d");
            const pixel = (x, y) => ctx.getImageData(x, y, 1, 1).data;
            if (pixel(20, 347)[0] > 160) return "stop";
            for (const x of [120, 240, 360]) {
              const [r, g, b] = pixel(x - 15, 96);
              if (prev !== x && g > 180 && g - r > 65 && b > 110) return x;
            }
          },
          k === 0 ? 0 : lane,
        )
      ).jsonValue();
      if (cue === "arrived") break;
      await timer.move(1);
      if (cue === "stop") {
        await board.press("Space");
        break;
      }
      await drag(lane, 268, cue, 268, 390);
      lane = cue;
    }
  }
  async function detailCar(day) {
    await press(action("detail"));
    for (let j = 0; j < 3; j++) {
      const bay = root.locator("[data-service]");
      if (!(await exists(bay))) break;
      const prompt = bay.locator("strong").first();
      await center();
      const task = await prompt.innerText();
      await timer.read(task);
      if (task.includes("유리")) {
        for (const y of [125, 213]) {
          await timer.move(1);
          await drag(52, y, 429, y, 344);
        }
      } else if (task.includes("바람")) {
        await timer.move(1);
        const b = await board.boundingBox();
        const target = await board.evaluate((c) => {
          const ctx = c.getContext("2d"),
            band = [];
          for (let i = 205; i < 450; i++) {
            const [r, g] = ctx.getImageData(i, 122, 1, 1).data;
            if (g - r > 55) band.push(i);
          }
          return Math.round((band[0] + band.at(-1)) / 2);
        });
        assert.ok(Number.isFinite(target));
        await page.mouse.move(b.x + b.width / 2, b.y + (b.height * 255) / 344);
        await page.mouse.down();
        await page.waitForFunction(
          (goal) => {
            const c = document.querySelector("[data-game=dealer] canvas");
            if (!c || c.height !== 344) return true;
            return Array.from(c.getContext("2d").getImageData(goal - 8, 97, 16, 1).data).some(
              (v, i) => i % 4 === 0 && v === 255,
            );
          },
          target,
          { timeout: 3500 },
        );
        await page.mouse.up();
      } else {
        const xs = [90, 240, 390];
        const matches = await board.evaluate((c, slots) => {
          const ctx = c.getContext("2d");
          const colour = (x, y) => ctx.getImageData(x - 19, y, 1, 1).data.join(",");
          return slots.map((x) => slots.find((z) => colour(z, 235) === colour(x, 97)));
        }, xs);
        for (let k = 0; k < 3; k++) {
          assert.ok(matches[k]);
          await timer.move(1);
          await drag(xs[k], 100, matches[k], 236, 344);
        }
      }
      await root.getByText(task, { exact: true }).first().waitFor({ state: "detached" });
    }
    lap(day, "손질");
  }
  async function sell(day) {
    await timer.read(await root.locator("[data-environment]").innerText(), 2);
    await press(action("open").nth(day % 2));
    const offered = action("call");
    const highlighted = offered.locator("..").filter({ hasText: "인기" }).locator('[data-action="call"]');
    await press((await exists(highlighted)) ? highlighted.first() : offered.first());
    await timer.read(await root.locator("[data-round-event]").innerText());
    const lots = root.locator("article").filter({ has: page.locator('[data-action="buy"]:enabled') });
    const cards = await lots.allTextContents();
    if (!cards.length) {
      await press(action("work"));
      return;
    }
    const popular = cards.findIndex((t) => t.includes("인기"));
    const pick = lots.nth(popular >= 0 ? popular : cards.length - 1);
    await timer.read((await pick.innerText()).split("\n").slice(0, 4).join(" "), cards.length);
    const inspect = pick.locator('[data-action="inspect"]:enabled');
    if (await exists(inspect)) await press(inspect);
    await press(pick.locator('[data-action="buy"]'));
    await center();
    if (day === 0) await timer.read("차를 좌우로 끌거나 방향키로 민트색 문에 맞춰요.");
    lap(day, "매입");
    await drive();
    lap(day, "시운전");
    const checks = action("check");
    await checks.first().waitFor();
    const story = (await lines()).find((t) => t.includes("“")) || "시승 점검";
    await timer.read(story, 3);
    const spot = /뒤|후진|번호판/.test(story) ? "트렁크" : /워셔|앞유리|와이퍼/.test(story) ? "보닛" : "실내";
    await press(checks.filter({ hasText: spot }).first());
    if (await exists(action("repair"))) await press(action("repair"));
    if (await exists(action("detail"))) {
      lap(day, "점검");
      await detailCar(day);
    }
    await press(action("price").filter({ hasText: "+20만" }).first());
    const offers = action("sell");
    await timer.read((await offers.first().innerText()).replaceAll("\n", " "), await offers.count());
    const special = offers.filter({ hasText: day >= 5 ? "수집가" : "배송팀" });
    await press((await exists(special)) ? special.first() : offers.first());
    lap(day, "판매");
  }
  async function kitchen(day) {
    const available = root.locator('[aria-label="오늘의 메뉴"] button:enabled');
    const choice = available.last();
    const aid = await exists(action("relief"));
    const menu = aid ? "후라이드" : (await choice.innerText()).split("\n")[0];
    const station = (await lines())[0].includes("역전");
    await timer.read(await root.locator("[data-environment]").innerText(), await available.count());
    if (!aid && (await choice.getAttribute("aria-pressed")) !== "true") await press(choice);
    if (!aid && day % 3 === 1) await press(root.getByRole("button", { name: "최대", exact: true }));
    await press(action(aid ? "relief" : "open"));
    await center();
    if (day === 0) await timer.read("노란 칸에서 민트색 칸으로 끌어요. 흰 눈금이 초록 구간일 때 집어요.");
    lap(day, "발주");
    await timer.move(1);
    await drag(83, 358, 240, 358, 490);
    await timer.read(await root.locator("[data-round-event]").innerText(), await action("cook").count());
    await press(action("cook").first());
    await center();
    await page.waitForFunction(() => {
      const g = document.querySelector('[data-game="chicken"] canvas').getContext("2d");
      return Array.from(g.getImageData(216, 227, 34, 1).data).some((v, i) => i % 4 === 0 && v === 255);
    });
    await drag(240, 347, 397, 358, 490);
    if (!menu.includes("후라이드")) {
      await timer.move(1);
      await drag(83, 236, 397, 358, 490);
    }
    if (station) {
      await timer.move(1);
      await drag(397, 236, 397, 358, 490);
    }
    const guest = await board.evaluate((c) => {
      const g = c.getContext("2d");
      return [83, 240, 397].find((x) => {
        const [r, gc, b] = g.getImageData(x - 27, 66, 1, 1).data;
        return r < 44 && gc > 82 && gc < 120 && b > 60;
      });
    });
    assert.ok(guest);
    await timer.move(1);
    await drag(397, 351, guest, 112, 490);
    if (aid) {
      await action("next").waitFor();
      lap(day, "옆집 돕기");
      return;
    }
    const choices = action("serve");
    await choices.first().waitFor();
    lap(day, "조리");
    const offer = (await lines()).find((l) => l.includes("마리 요청")) || "단체 또는 매장 주문";
    await timer.read(offer, await choices.count());
    const delivery = choices.filter({ hasText: "야식 배달" });
    const take = day % 3 === 1 ? 1 : day % 3 === 2 && (await exists(delivery)) ? 2 : 0;
    if (!take && (await exists(action("counter")))) {
      await timer.read("매장 소스 주문", 2);
      await press(action("counter"));
      await center();
      for (let k = 0; k < 6; k++) {
        const person = root.locator("[data-counter] strong").first();
        if (!(await exists(person))) break;
        const prompt = await person.innerText();
        const guest = ["빨간", "초록", "파란"].findIndex((s) => prompt.includes(s));
        const taste = ["꿀", "매콤", "치즈"].findIndex((s) => prompt.includes(s));
        assert.ok(guest >= 0 && taste >= 0);
        await timer.read(prompt, 3);
        await timer.move(1);
        await drag(80 + taste * 160, 288, 80 + guest * 160, 124, 370);
        await root.getByText(prompt, { exact: true }).first().waitFor({ state: "hidden" });
      }
      lap(day, "주문 응대");
      return;
    }
    await press(choices.nth(take));
    if (take) {
      await center();
      const ticket = root.locator("[data-pack] strong").first();
      await timer.read(await ticket.innerText());
      const list = (await ticket.innerText())
        .split("→")
        .map((t) => t.trim())
        .filter((t) => !t.includes("✓"));
      for (const side of list) {
        const index = ["치킨무", "탄산", "소스"].indexOf(side);
        assert.ok(index >= 0);
        await timer.move(1);
        await drag(80 + 160 * index, 295, 240, 134, 378);
      }
    }
    lap(day, take ? "추가 포장" : "매장 전달");
  }
  const days = car ? 8 : 10;
  await action(car ? "open" : "quick")
    .first()
    .waitFor();
  timer.start();
  await timer.read((await lines()).slice(0, 4).join(" "));
  for (let d = 0; d < days; d++) {
    await root.locator("fieldset:enabled").waitFor();
    if (car) await sell(d);
    else await kitchen(d);
    await action("next").waitFor();
    const news = (await lines()).find((l) => l.includes("오늘의") || l.includes("판매")) || "오늘의 장부";
    await timer.read(news, d < 4 ? 3 : 0);
    if (d < 4) {
      const which = (car ? ["진단기", "리프트", "코치", "간판"] : ["쌍둥이", "배달함", "직거래", "보조"])[d];
      const upgrade = action("upgrade").filter({ hasText: which });
      if (await exists(upgrade)) await press(upgrade.first());
    }
    await press(action("next"));
    lap(d, "마감");
  }
  await action("replay").waitFor();
  const ending = (await lines()).find((t) => /인수 성공|경매 마감|계약 성사|영업 마감/.test(t)) || "완주";
  timer.end(ending);
  await page.close();
}
try {
  const selected = process.argv[3] ? [process.argv[3]] : ["dealer", "chicken"];
  assert.ok(selected.every((g) => ["dealer", "chicken"].includes(g)));
  await Promise.all(selected.map(run));
} finally {
  await browser.close();
}
