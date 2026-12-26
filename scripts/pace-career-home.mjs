/* Real browser, empty profile. No game module imports, saved states, accelerated
 * clock or scripted answers. Touch destinations are found in painted canvas pixels. */
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { session } from "./pace.mjs";

const base = new URL(process.env.GAMES_BASE_URL || "http://127.0.0.1:4173/games/");
assert.ok(["localhost", "127.0.0.1"].includes(base.hostname));
const browser = await chromium.launch();
const clean = (text) => text.replace(/\s+/g, " ").trim();
async function play(name) {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: "ko-KR" });
  await p.route("**/*", (r) =>
    r
      .request()
      .url()
      .startsWith(base.origin + "/")
      ? r.continue()
      : r.abort(),
  );
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const timer = session(name);
  const g = p.locator('[data-game="' + name + '"]');
  const board = g.locator("[data-ready=true] canvas");
  const heading = g.locator("[data-work] > b");
  const end = g.locator("[data-ending]");
  const act = g.locator("button[data-action]");
  const view = async (el) => el.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
  const read = async (el, n = 0) => {
    await view(el);
    const str = clean(await el.innerText());
    await timer.read(str, n);
    return str;
  };
  const press = async (el) => {
    await timer.move(1);
    await el.tap();
  };
  const point = async (x, y, w, h) => {
    await timer.move(1);
    const b = await board.boundingBox();
    await board.tap({ position: { x: (b.width * x) / w, y: (b.height * y) / h } });
  };
  // Count pixels of the distinct illustrated objects, goals, and highlighted desks.
  const paint = async (regions, color) =>
    board.evaluate(
      (canvas, { regions, color }) => {
        const { width, height } = canvas,
          data = canvas.getContext("2d").getImageData(0, 0, width, height).data;
        const rgb = [color >> 16, (color >> 8) & 255, color & 255];
        return regions.map(([x, y, w, h]) => {
          let count = 0;
          for (let i = x; i < x + w; i++)
            for (let j = y; j < y + h; j++) {
              const a = (j * width + i) * 4;
              if (
                Math.abs(data[a] - rgb[0]) + Math.abs(data[a + 1] - rgb[1]) + Math.abs(data[a + 2] - rgb[2]) <
                12
              )
                count++;
            }
          return count;
        });
      },
      { regions, color },
    );
  const strongest = (counts) => {
    assert.ok(Math.max(...counts) > 8, "화면에 대응하는 물건이 보이지 않음 " + counts);
    return counts.indexOf(Math.max(...counts));
  };
  const choose = async (fn) => {
    const rows = act.locator("b").first();
    await view(rows);
    const list = await act.all();
    const titles = await Promise.all(list.map((b) => b.locator("b").first().innerText()));
    const enabled = await Promise.all(list.map((b) => b.isEnabled()));
    const which = fn(titles, enabled);
    assert.ok(enabled[which], name + " 선택 가능한 행동이 없음 " + titles.join(","));
    await timer.read(titles.join(" · "), enabled.filter(Boolean).length);
    console.log(name, "선택", titles[which]);
    await press(list[which]);
  };
  const setup = g.locator('[data-prepare="0"]:enabled');
  const event = g.locator("[data-round-event]");
  const prepareBoard = async () => {
    await read(g.locator("[data-environment]"));
    const plans = g.locator("button[data-prepare]");
    const [first, second] = await Promise.all([read(plans.nth(0)), read(plans.nth(1), 2)]);
    const cart = name === "career" && (await g.locator("[data-environment]").innerText()).includes("칸 안에");
    console.log(name, "준비", cart ? second : first);
    await press(cart ? plans.nth(1) : setup);
    await board.waitFor();
    await heading.waitFor();
    assert.equal(await event.count(), 0);
  };
  const confirmRound = async () => {
    const button = g.locator("[data-confirm]");
    await button.waitFor();
    await read(g.locator("[data-report]"));
    await press(button);
    await g.locator("[data-prepare='0']:enabled,[data-ending]").waitFor();
  };
  try {
    await p.goto(new URL(name, base).href);
    await setup.waitFor();
    timer.start();
    if (name === "career") {
      const stations = Array.from({ length: 15 }, (_, i) => [
        (i % 5) * 100 + 3,
        88 + Math.floor(i / 5) * 104 + 3,
        94,
        96,
      ]);
      let previousRole = "";
      for (let year = 1; year <= 12; year++) {
        await prepareBoard();
        if (year === 1) await read(g.locator("[data-work] p"));
        await view(board);
        await point(250, 278, 500, 400);
        await read(event);
        const levels = await g.locator("progress").evaluateAll((nodes) => nodes.map((x) => [x.value, x.max]));
        const story = g.locator("h3").first();
        const role = await g.locator("strong").first().innerText();
        if (role !== previousRole) {
          await read(g.locator("p").filter({ hasText: "승진 · 실력" }).first());
          previousRole = role;
        }
        const mission = g.locator("p").filter({ hasText: "추가 주문 ·" }).first();
        const extra = await read(mission);
        await read(heading);
        await view(board);
        for (let step = 0; step < 8 && !(await heading.innerText()).includes("납품 완료"); step++) {
          const last = await heading.innerText();
          const direct = await paint(stations, 0xffe692);
          const delegate = await paint(stations, 0xc4f0d6);
          const helper = Math.max(...delegate) > 200;
          const ask = helper && (!extra.includes("직접 종이") || last.includes("인쇄"));
          const cell = strongest(ask ? delegate : direct);
          await point((cell % 5) * 100 + 50, 140 + 104 * Math.floor(cell / 5), 500, 400);
          await p.waitForFunction(
            (last) => document.querySelector("[data-work] > b")?.innerText !== last,
            last,
            { timeout: 4500 },
          );
        }
        await read(g.locator("[data-work] p"));
        const plate = g.locator("[data-print]");
        if (await plate.isVisible()) {
          if (year === 2) await read(plate.locator("p").first(), 2);
          const order = await read(plate.locator("strong"));
          await view(board);
          for (const n of order.match(/\d/g).map(Number))
            await point(231 + ((n - 1) % 3) * 100, 118 + Math.floor((n - 1) / 3) * 101, 500, 400);
          const result = plate.locator('[role="status"]');
          await result.waitFor({ timeout: 4000 });
          console.log(name, "별책", await read(result));
        }
        await press(g.getByRole("button", { name: /올해의 결정/ }));
        await read(story.locator(".."));
        await choose((titles, enabled) => {
          const [skill, trust, energy] = levels;
          if (year === 1) return titles.findIndex((t) => t.includes("시차"));
          if (enabled[3]) return 3;
          const needSkill = skill[1] - skill[0],
            needTrust = trust[1] - trust[0];
          if (energy[0] < 3) return 2;
          if (needSkill >= needTrust && enabled[0]) return 0;
          return enabled[1] ? 1 : 2;
        });
        await confirmRound();
        timer.lap(year + "년차 " + role);
        if (await end.isVisible()) break;
      }
    } else {
      const slots = Array.from({ length: 16 }, (_, i) => [
        (i % 4) * 120 + 3,
        74 + Math.floor(i / 4) * 86,
        114,
        82,
      ]);
      const tray = [0, 1, 2].map((i) => [i * 160 + 28, 425, 104, 62]);
      const colors = {
        소파: 0xffab77,
        스탠드: 0xffb83d,
        화분: 0xf69c70,
        재봉틀: 0x42817d,
        감귤나무: 0x6bb267,
        책장: 0x9c5837,
      };
      await read(g.getByText(/3년 뒤 내 집/).first());
      const purchase = g.locator("[data-buy]");
      await read(g.getByRole("group", { name: "동네 선택" }), 3);
      await read(purchase.locator("..").locator("div[aria-live]").first());
      if (await purchase.isEnabled()) await press(purchase);
      for (let q = 1; q <= 12; q++) {
        const up = g.locator("[data-upgrade]");
        if ((await up.isVisible()) && (await up.isEnabled())) {
          await read(up.locator("..").locator("p").last());
          await read(up, 2);
          await press(up);
        }
        const cat = g.locator("[data-cat]");
        if ((await cat.isEnabled()) && [1, 3, 5, 7, 9, 11].includes(q)) {
          await read(cat);
          await press(cat);
        }
        await prepareBoard();
        if (q === 1) await read(g.locator("[data-work] p").first());
        let text = await read(heading);
        await view(board);
        if (/누수|수리/.test(text)) {
          const leak = strongest(await paint(slots, 0x97c9d8));
          await point(240, 461, 480, 520);
          await point((leak % 4) * 120 + 60, 115 + Math.floor(leak / 4) * 86, 480, 520);
          await p.waitForFunction((old) => document.querySelector("[data-work] > b").innerText !== old, text);
          text = await read(heading);
        }
        const task = await read(g.locator("[data-work] p").last(), 3);
        await view(board);
        const kind = Object.keys(colors).find((label) => text.includes(label));
        assert.ok(kind, text);
        const furniture = strongest(await paint(tray, colors[kind]));
        const marks = await paint(slots, 0x427963);
        const preferred = marks.map((count, i) => ({ count, i })).filter(({ count }) => count > 30);
        const target =
          preferred.find(({ i }) => task.includes("맨 왼쪽") && [0, 3].includes(i % 4)) ?? preferred[0];
        assert.ok(target, JSON.stringify(marks));
        await point(80 + 160 * furniture, 455, 480, 520);
        await read(event);
        await view(board);
        await point((target.i % 4) * 120 + 60, 115 + Math.floor(target.i / 4) * 86, 480, 520);
        await g.locator('[data-work="ready"]').waitFor({ timeout: 4000 });
        await read(g.locator("[data-work] p").first());
        const water = g.locator("[data-garden]");
        if (await water.isVisible()) {
          await read(water, 2);
          await press(water);
          const instruction = g.locator("[data-irrigation]");
          await instruction.waitFor();
          if (q === 3) await read(instruction);
          await view(board);
          const pipes = Array.from({ length: 9 }, (_, i) => [
            64 + (i % 3) * 120,
            80 + Math.floor(i / 3) * 120,
            112,
            112,
          ]);
          for (let trial = 0; trial < 27 && (await instruction.isVisible()); trial++) {
            await board.evaluate(
              () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
            );
            const i = strongest(await paint(pipes, 0xf77155));
            await point(120 + 120 * (i % 3), 136 + 120 * Math.floor(i / 3), 480, 520);
          }
          assert.ok(!(await instruction.isVisible()), "수로 미완성");
          const thanks = await read(water.locator("..").locator('[role="status"]'));
          assert.equal((await g.innerText()).split(thanks).length, 2, "완료 문장은 화면에 한 번만 표시");
          console.log(name, "관수 완료", q, thanks);
        }
        await press(g.getByRole("button", { name: /이번 계절 마치기/ }));
        const news = g
          .locator("h4")
          .filter({ hasNotText: /거주|이번 분기/ })
          .first();
        await read(news);
        await choose((titles, enabled) => {
          const candidates =
            q < 3
              ? ["주말 알바", "동네 산책"]
              : ["심야 독서회", "텃밭 나눔", "주문 제작", "주말 알바", "동네 산책"];
          for (const label of candidates) {
            const index = titles.findIndex((t) => t.includes(label));
            if (enabled[index]) return index;
          }
          return 0;
        });
        await confirmRound();
        timer.lap(q + "번째 계절");
        if (await end.isVisible()) break;
      }
    }
    const title = await end.locator("h3").innerText();
    timer.end(title);
    assert.deepEqual(errors, []);
  } finally {
    await p.close();
  }
}
try {
  const results = await Promise.allSettled(
    (process.env.GAME ? [process.env.GAME] : ["career", "home"]).map(play),
  );
  for (const result of results)
    if (result.status === "rejected") {
      console.error(result.reason);
      process.exitCode = 1;
    }
} finally {
  await browser.close();
}
