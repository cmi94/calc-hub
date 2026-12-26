// Run after a fresh export with node scripts/preview-games.mjs in a second shell.
// Ten independent journeys per game. This is interaction QA, not player research.
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = new URL(process.env.GAMES_BASE_URL || "http://127.0.0.1:4173/games/");
if (!["localhost", "127.0.0.1", "[::1]"].includes(base.hostname)) {
  throw new Error("게임 기록과 운영 통계 보호를 위해 로컬 주소를 사용하세요.");
}
const widths = [320, 360, 390, 412, 768, 920, 1280, 320, 375, 920];
// [perspective, actions, ending fragment, score]. Digits select action buttons.
// Home A/B/C = first, second, third home; D = first home with 50% down.
// 8 adds a room, 9 visits the cat. No state is injected into the games.
const paths = {
  career: [
    ["첫 출근 · 발명 수첩", "0001211221", "사장님의 첫 출근", 673],
    ["고객 관계 · 단골 장부", "1001202201", "사장님의 첫 출근", 700],
    ["유연 근무 · 시차 출근", "2001201201", "사장님의 첫 출근", 671],
    ["휴식만 선택", "222222222222", "팀장", 487],
    ["첫 특별 업무", "201320121201", "임원", 584],
    ["협업 편중", "112201211202", "과장", 386],
    ["개발 편중", "202020202020", "과장", 332],
    ["직급별 프로젝트 네 번", "01033332", "사장님의 첫 출근", 671],
    ["과로 뒤 회복", "0001231332", "사장님의 첫 출근", 637],
    ["단기 경영 승계", "001333123", "사장님의 첫 출근", 692],
  ],
  home: [
    ["세 공간 완성 후 독서회 네 번", "A018485486465646", "드디어, 우리 동네", 474],
    ["공원 연립 매수", "110B100110100", "드디어, 우리 동네", 342],
    ["역 앞 복층 매수", "110100C010100", "드디어, 우리 동네", 323],
    ["월세 유지", "000000000000", "조금 더 살기로", 190],
    ["원금 추가 상환", "A110303010010", "드디어, 우리 동네", 347],
    ["자격증과 현금 50%", "222000D100000", "드디어, 우리 동네", 327],
    ["단추와 동거", "A909090909090000000", "단추의 이름표", 331],
    ["현금 소진 조기 종료", "A3", "생활비가 모자라", 59],
    ["계절마다 이웃 만남", "007007007007", "조금 더 살기로", 196],
    ["알바 과로", "A000000000011", "여유 2", 212],
  ],
};
const towns = { A: "언덕 주택", B: "공원 연립", C: "역 앞 복층", D: "언덕 주택" };

async function scenario(browser, name, index) {
  const width = widths[index];
  const [idea, path, ending, score] = paths[name][index];
  const context = await browser.newContext({
    viewport: { width, height: width < 400 ? 700 : 900 },
    hasTouch: width < 500,
    reducedMotion: index % 2 ? "reduce" : "no-preference",
  });
  try {
    const page = await context.newPage();
    const failures = [];
    page.on("pageerror", (err) => failures.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") failures.push(msg.text());
    });
    page.on("response", (res) => {
      if (res.url().startsWith(base.origin + "/") && res.status() >= 400)
        failures.push(res.status() + " " + res.url());
    });
    // No calls to analytics or third-party CDNs during scripted QA.
    await page.route("**/*", (route) =>
      route
        .request()
        .url()
        .startsWith(base.origin + "/")
        ? route.continue()
        : route.fulfill({
            status: 200,
            body: "",
            contentType:
              route.request().resourceType() === "stylesheet" ? "text/css" : "application/javascript",
          }),
    );
    page.setDefaultTimeout(12000);
    await page.goto(new URL(name, base).href, { waitUntil: "domcontentloaded" });
    const game = page.locator('[data-game="' + name + '"]');
    const click = (button) => (width < 500 ? button.tap() : button.click());
    const action = (code) => game.locator('[data-action="' + code + '"]');
    const layout = async () => {
      const ok = await game.evaluate(
        (el) =>
          el.scrollWidth <= el.clientWidth + 1 &&
          el.getBoundingClientRect().right <= innerWidth + 1 &&
          [...el.querySelectorAll("button")].every((b) => b.scrollWidth <= b.clientWidth + 1),
      );
      assert.ok(ok, name + " " + width + "px 가로 넘침");
    };
    const stage = game.locator('[data-ready="true"] canvas');
    const work = game.locator("[data-work]");
    const attr = async (name) => await work.getAttribute("data-" + name);
    const point = async (x, y, w, h) => {
      const b = await stage.boundingBox();
      return { x: (x * b.width) / w, y: (y * b.height) / h };
    };
    const interact = async (position) => (width < 500 ? stage.tap({ position }) : stage.click({ position }));
    const turn = (step) => game.locator("[data-turn=" + step + "]");
    const event = game.locator("[data-round-event]");
    const setup = game.locator("[data-prepare='0']:enabled");
    const close = game.locator("[data-confirm]");
    let previousEnvironment = "";
    let completed = 0;
    let lastAction = "";
    let roomLevel = 0;
    const seen = new Set();
    async function operate(again = false) {
      await setup.waitFor();
      assert.equal(await stage.count(), 0, "준비 중 운영 불가");
      await turn("prep").waitFor();
      const environment = await game.locator("[data-environment]").innerText();
      assert.ok(environment.includes("게임마스터") && environment !== previousEnvironment, "환경 교체");
      previousEnvironment = environment;
      assert.equal(await event.count(), 0, "준비 중 사건 비공개");
      await click(again ? game.locator("[data-prepare='1']") : setup);
      await turn("play").waitFor();
      await stage.waitFor();
      assert.equal(await event.count(), 0, "첫 조작 전 사건 비공개");
      if (again) {
        if (name === "career") assert.equal(await attr("help"), "5", "완주 후 신입 조달 해금");
        else assert.ok((await attr("tray")).split(",").includes("7"), "완주 후 그림판 해금");
      }
      if (name === "home" && roomLevel > 0)
        assert.ok(await action(roomLevel + 3).isVisible(), "새 공간의 활동 누락");
      assert.ok(await action(0).isDisabled(), "버튼만으로 진행하면 안 됨");
      await stage.evaluate((c) => c.scrollIntoView({ block: "center", behavior: "instant" }));
      await stage.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
      if (name === "career") {
        if (index === 6 || index === 8) await stage.press("Enter");
        else await interact(await point(250, 278, 500, 400));
        await event.waitFor();
        if (index === 6 || index === 8) {
          await stage.focus();
          await page.keyboard.press("ArrowUp");
          await game.locator('[data-cell="2"]').waitFor();
        }
        for (let steps = 0; steps < 8 && (await attr("work")) === "work"; steps++) {
          const helper = await attr("help");
          const special = again ? await attr("event-cell") : null;
          const cell = Number(special ?? (index % 2 === 1 && helper !== null ? helper : await attr("next")));
          const before = await attr("step");
          await interact(await point((cell % 5) * 100 + 50, 140 + 104 * Math.floor(cell / 5), 500, 400));
          await game.locator('[data-step]:not([data-step="' + before + '"])').waitFor();
        }
      } else {
        for (let turn = 0; turn < 2 && (await attr("work")) === "work"; turn++) {
          const leak = Number(await attr("leak"));
          const goals = (await attr("goal")).split(",").map(Number);
          const board = (await attr("room")).split(",").map(Number);
          const tray = (await attr("tray")).split(",").map(Number);
          let cell = leak >= 0 ? leak : index === 7 ? board.indexOf(-1) : goals[index % goals.length];
          const asked = await work.locator("b").innerText();
          const names = ["소파", "스탠드", "화분", "공구", "재봉틀", "감귤나무", "책장", "그림판"];
          const pick =
            leak >= 0 ? 0 : index === 7 ? 1 : tray.findIndex((item) => asked.includes(names[item]));
          assert.ok(pick >= 0, "요청 가구 없음");
          const p = await point(((pick + 0.5) * 480) / tray.length, 466, 480, 520);
          if (again && leak < 0) {
            await interact(p);
            await event.waitFor();
            cell = Number((await attr("event-seats")).split(",")[0]);
          }
          const q = await point((cell % 4) * 120 + 60, 115 + 86 * Math.floor(cell / 4), 480, 520);
          if (again && leak < 0) await interact(q);
          else if (index === 2 || index === 5) {
            await stage.focus();
            await page.keyboard.press(String(pick + 1));
            await page.keyboard.press("Enter");
          } else if (width >= 600) {
            const b = await stage.boundingBox();
            await page.mouse.move(b.x + p.x, b.y + p.y);
            await page.mouse.down();
            await page.mouse.move(b.x + q.x, b.y + q.y, { steps: 8 });
            await page.mouse.up();
          } else {
            await interact(p);
            await interact(q);
          }
          await event.waitFor();
          if (leak >= 0) await game.locator('[data-leak="-1"]').waitFor();
          else await game.locator('[data-work="ready"]').waitFor();
        }
      }
      await game.locator('[data-work="ready"]').waitFor();
      const id = await event.getAttribute("data-round-event");
      assert.ok(id && !seen.has(id), "사건 중복 " + id);
      seen.add(id);
      if (again) assert.equal(await attr("event-result"), name === "career" ? "special" : "invited");
      if (name === "home" && lastAction === "6")
        assert.ok(await action(6).isDisabled(), "독서회 연속 개최 방지");
      if (completed === 1 && (index === 1 || index === 8)) {
        await page.reload({ waitUntil: "domcontentloaded" });
        await stage.waitFor();
        assert.equal(await event.getAttribute("data-round-event"), id, "운영 복귀");
        await game.locator('[data-work="ready"]').waitFor();
      }
    }
    async function finish(code) {
      await click(action(code));
      await turn("close").waitFor();
      await close.waitFor();
      assert.equal(await stage.count(), 0, "마감에서 현장 조작 차단");
      assert.equal(await event.count(), 0, "마감 중 다음 사건 비공개");
      await layout();
      if (completed === 1 && (index === 0 || index === 7)) {
        const report = await game.locator("[data-report]").innerText();
        await page.reload({ waitUntil: "domcontentloaded" });
        await close.waitFor();
        assert.equal(await game.locator("[data-report]").innerText(), report, "마감표 복귀");
      }
      await click(close);
      await game.locator("[data-prepare='0']:enabled,[data-ending]").waitFor();
      completed++;
      lastAction = code;
    }
    await setup.waitFor();
    await layout();
    const visited = new Set();
    for (let i = 0; i < path.length; i++) {
      const code = path[i];
      if (code in towns) {
        await click(
          game
            .getByRole("group", { name: "동네 선택" })
            .getByRole("button", { name: new RegExp(towns[code]) }),
        );
        if (code === "D") await click(game.getByRole("button", { name: "50%", exact: true }));
        await click(game.locator("[data-buy]"));
        assert.ok((await game.locator("h3").first().innerText()).includes(towns[code]));
      } else if (code === "8") {
        await click(game.locator("[data-upgrade]"));
        roomLevel++;
      } else if (code === "9") {
        await click(game.locator("[data-cat]"));
        assert.ok(await game.locator("[data-cat]").isDisabled());
      } else {
        await operate();
        if (index === 7 && name === "home" && code === "3")
          assert.match(await action(code).innerText(), /현금 소진/);
        if (index === 8 && name === "career" && i === 3) assert.ok(await action(0).isDisabled(), "체력 제한");
        await finish(code);
      }
      const copy = await game.innerText();
      if (name === "career") {
        const office = copy.match(/(골목 사무실|직영 매장|잉크 개발실|제본 공장|해외 지사|모눈 본사) · /);
        if (office) visited.add(office[1]);
      }
      if (i === 3 && (index === 3 || index === 9)) {
        await page.reload({ waitUntil: "domcontentloaded" });
        await setup.waitFor();
        assert.equal(await game.innerText(), copy, "중간 저장 복원");
      }
      if (i % 3 === 0) await layout();
    }
    if (name === "career" && ending.startsWith("사장")) {
      assert.equal(visited.size, 6, "발령지 개수");
      await click(game.locator("[data-speech]").nth(index % 2));
      assert.ok(await game.locator("[data-ceremony] p").isVisible());
    }
    const end = game.locator("[data-ending]");
    assert.ok((await end.innerText()).includes(ending), "결말 사유");
    const actual = (await end.innerText()).match(/점수\s+(\d+)점/);
    assert.ok(actual);
    assert.equal(Number(actual[1]), score, "같은 조작 경로의 결산 점수");
    await layout();
    const replay = index % 2 ? "new" : "same";
    await click(game.locator('[data-replay="' + replay + '"]'));
    assert.equal(await end.count(), 0);
    seen.clear();
    previousEnvironment = "";
    lastAction = "";
    roomLevel = 0;
    await operate(true);
    await finish(name === "home" ? "22" : "0");
    await layout();
    assert.deepEqual(failures, []);
    return (
      name +
      " #" +
      (index + 1) +
      " · " +
      width +
      "px · " +
      idea +
      " → " +
      ending +
      " · " +
      actual[1] +
      "점 · 재도전 PASS"
    );
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch();
try {
  for (const index of widths.keys()) {
    if (process.env.RUNS && !process.env.RUNS.split(",").includes(String(index + 1))) continue;
    const results = await Promise.allSettled(
      Object.keys(paths)
        .filter((name) => !process.env.GAME || process.env.GAME === name)
        .map((name) => scenario(browser, name, index)),
    );
    for (const [i, result] of results.entries()) {
      if (result.status === "fulfilled") console.log(result.value);
      else {
        process.exitCode = 1;
        console.error(
          (process.env.GAME || Object.keys(paths)[i]) + " #" + (index + 1) + " FAIL",
          result.reason,
        );
      }
    }
  }
} finally {
  await browser.close();
}
