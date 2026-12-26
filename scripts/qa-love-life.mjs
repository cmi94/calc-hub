// Run with node scripts/qa-love-life.mjs [http://127.0.0.1:4173/games/] [love|life].
// Only the browser controls change the story. No player data or simulated events are sent.
import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const base = new URL(process.argv[2] || process.env.GAMES_BASE_URL || "http://127.0.0.1:4173/games/");
assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(base.hostname));
const games = process.argv[3] ? [process.argv[3]] : ["love", "life"];
assert.ok(games.every((g) => ["love", "life"].includes(g)));
const widths = [320, 360, 375, 390, 430, 768, 920, 320, 1280, 412];
// [scenario, zero-based button path, ending ID, ending title, intermediate evidence]
const scripts = {
  love: [
    ["윤슬과 린 감독의 영사", "01003330", 0, "우리만의 시사회", "린 감독과 빈 벽"],
    ["서운함이 남은 사진가", "02220021", 2, "한 걸음씩", "빨래방"],
    ["도하와 화해", "10200100", 6, "다음 계절의 연인", "밤샘 영사실"],
    ["파도 소리 복원", "11003330", 5, "우리만의 시사회", "상우 기사와 관객석"],
    ["도하의 친구로", "12021212", 8, "가장 좋은 관객", "자세히는 기억이 안 나요"],
    ["가온과 낭독회", "21003330", 10, "우리만의 시사회", "예원 작가에게"],
    ["빵집에서 작별", "22221113", 14, "엔딩 크레디트", "아침 빵집"],
    ["일방적인 고백", "00102110", 4, "엔딩 크레디트", "조금 멀어진 마음"],
    ["가온의 휴일", "21110200", 11, "다음 계절의 연인", "책방 문 앞"],
    ["도하와 다른 막차", "10202223", 9, "엔딩 크레디트", "불 꺼진 극장"],
  ],
  life: [
    ["수리소 후계자", "1012002212240", 0, "세대를 잇는 플랫폼", "골목 무료 수리의 날"],
    ["처음으로 남긴 작품", "0212022221022", 2, "손끝의 역사", "고향 시계탑 고치기"],
    ["마을 장터와 이웃", "0002012121132", 1, "마을의 불빛", "동업자 지호"],
    ["뒤늦은 공연장 개업", "0122220020012", 3, "느린 여행자", "마을 공연장 문 열기"],
    ["금전으로 후원", "2021100011032", 4, "골목의 후원자", "편집자 하연"],
    ["도시에서 보낸 편지", "2010011110101", 5, "나에게 부치는 편지", "기관사 정우"],
    ["작업실을 제자에게", "0112122112141", 0, "세대를 잇는 플랫폼", "다락방 작업실 개업"],
    ["학교에서 나루와 수업", "1210200012202", 5, "나에게 부치는 편지", "제자 나루"],
    ["동네 벽화와 장터", "0010102020022", 2, "손끝의 역사", "역사에 벽화 그리기"],
    ["공연장 물려주기", "2112222022140", 0, "세대를 잇는 플랫폼", "마을 공연장 개업"],
  ],
};

async function scenario(browser, slug, index) {
  const [label, code, id, title, evidence] = scripts[slug][index];
  const width = widths[index],
    quiet = [0, 4, 7, 8].includes(index);
  const key = "dagyesan." + slug + ".v1";
  const context = await browser.newContext({
    viewport: { width, height: width < 400 ? 680 : 880 },
    locale: "ko-KR",
    hasTouch: width < 500,
    reducedMotion: index === 2 || index === 7 ? "no-preference" : "reduce",
  });
  try {
    const page = await context.newPage();
    const issues = [];
    page.on("pageerror", (e) => issues.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") issues.push(m.text());
    });
    page.on("response", (r) => {
      if (r.status() >= 400) issues.push(r.url() + " " + r.status());
    });
    await page.route("**/*", (r) =>
      new URL(r.request().url()).origin === base.origin
        ? r.continue()
        : r.fulfill({
            status: 200,
            body: "",
            contentType: r.request().resourceType() === "stylesheet" ? "text/css" : "application/javascript",
          }),
    );
    page.setDefaultTimeout(6500);
    const game = page.locator('section[data-game="' + slug + '"]');
    const read = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
    const press = (el) => (index === 8 ? el.press("Enter") : width < 500 ? el.tap() : el.click());
    const choice = (digit) => game.locator('[data-choice="' + digit + '"]');
    async function layout() {
      const defects = await game.evaluate((root) =>
        [root, ...root.querySelectorAll("button,summary,h3,p")]
          .filter((el) => {
            const box = el.getBoundingClientRect();
            return (
              el.clientWidth &&
              (box.left < -1 || box.right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 2)
            );
          })
          .map((el) => el.tagName + " " + el.className),
      );
      assert.deepEqual(defects, [], "가로 넘침 " + defects.join(", "));
    }
    const canvas = game.locator("[data-stage][data-ready=true] canvas");
    async function ready() {
      await game.locator("[data-kit]:enabled").first().waitFor();
      if (quiet) await press(game.locator("[data-story-mode]"));
    }
    async function prepare(i) {
      await game.locator("[data-turn=prep]").waitFor();
      assert.equal(await game.locator("[data-round-event]").count(), 0);
      assert.ok((await game.locator("[data-environment]").innerText()).length > 10);
      assert.equal(await canvas.count(), 0);
      await layout();
      const kit = slug === "love" ? i % 2 : Number(index === 0 && [4, 9].includes(i));
      await press(game.locator('[data-kit="' + kit + '"]'));
      await game.locator("[data-turn=play]").waitFor();
      await canvas.waitFor();
      assert.equal(await game.locator("[data-round-event]").count(), 0);
      assert.equal((await read()).round.kit, kit);
    }
    async function close(i) {
      await game.locator("[data-turn=close]").waitFor();
      assert.equal(await game.locator("[data-round-event]").count(), 0);
      assert.equal(await canvas.count(), 0);
      assert.equal((await read()).history.length, i);
      await layout();
      if (index === 0 && i === 2) {
        const pending = await read();
        await page.reload({ waitUntil: "domcontentloaded" });
        await game.locator("[data-turn=close]").waitFor();
        assert.deepEqual(await read(), pending);
        if (quiet) await press(game.locator("[data-story-mode]"));
      }
      await press(game.locator("[data-close-turn]"));
    }
    async function play(i, digit, replay = false) {
      await canvas.waitFor();
      await canvas.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
      let box = await canvas.boundingBox();
      assert.ok(box);
      const x = (v) => box.x + (v * box.width) / 480,
        y = (v) => box.y + (v * box.height) / (slug === "love" ? 300 : 360);
      assert.equal(await game.locator("[data-choice]:enabled").count(), 0, "장면을 넘기는 선택 차단");
      if (index === 0 && [0, 3, 6, 8].includes(i) && !replay)
        await canvas.screenshot({ path: join(tmpdir(), "dgy-" + slug + "-" + i + ".png") });
      if (slug === "love") {
        const route = Number(code[0]);
        const face = i ? ((i + route) % 2 === 0 ? 160 : 320) : 85 + Number(digit) * 155;
        const develop = [3, 5, 7].includes(i);
        if (index === 8) await canvas.press("Space");
        else await page.mouse.click(x(240), y(146));
        await game.locator("[data-round-event]").waitFor();
        if (index % 2 === 0) {
          await canvas.press("f");
          await game.locator('[data-event-response]:not([data-event-response="ready"])').waitFor();
        }
        box = await canvas.boundingBox();
        if ([2, 4, 6, 7].includes(i)) {
          await page.mouse.move(x(480 - face), y(185));
          await page.mouse.down();
          await game.locator("[data-phase=eyes]").waitFor();
          await page.mouse.up();
        }
        const photo = game.locator(develop ? "[data-phase=print]" : "[data-phase=done]");
        if (index === 8 && i === 0 && !replay) {
          await canvas.focus();
          for (let k = 0; k < 6; k++) await page.keyboard.press("ArrowUp");
          for (let k = 0; k < 10 * Math.abs(Number(digit) - 1); k++)
            await page.keyboard.press(Number(digit) === 0 ? "ArrowLeft" : "ArrowRight");
          await page.keyboard.down("Space");
          await photo.waitFor();
          await page.keyboard.up("Space");
        } else {
          await page.mouse.move(x(face), y(144));
          await page.mouse.down();
          await photo.waitFor();
          await page.mouse.up();
        }
        if (develop) {
          const start = index % 2 || (index === 0 && i === 5) ? 448 : 32;
          await page.mouse.move(x(start), y(154));
          await page.mouse.down();
          await page.mouse.move(x(480 - start), y(158), { steps: 6 });
          await page.mouse.up();
          await game.locator("[data-phase=done]").waitFor();
        }
        if ([2, 4, 6].includes(i)) {
          await game.locator("[data-stage=love-cut][data-ready=true] canvas").waitFor();
          assert.equal(await game.locator("[data-choice]:enabled").count(), 0);
          await canvas.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
          box = await canvas.boundingBox();
          if (index === 0 && i === 2) await canvas.screenshot({ path: join(tmpdir(), "dgy-love-edit.png") });
          const instruction = await game.locator("[data-edit]").innerText();
          assert.match(instruction, /1 소장본.*2 극장 기록.*3 초대장/);
          assert.equal(instruction.includes("두 컷을 끌거나"), i === 2);
          const last = index % 2 ? index % 3 : (index + i / 2) % 3;
          for (const [j, frame] of [(last + 2) % 3, last].entries()) {
            if (index === 8) await canvas.press(String(frame + 1));
            else {
              await page.mouse.move(x(84 + frame * 156), y(224));
              await page.mouse.down();
              await page.mouse.move(x(149 + j * 182), y(100), { steps: 6 });
              await page.mouse.up();
            }
          }
          await game.locator("[data-edit]:not([data-edit='0'])").waitFor();
        }
      } else {
        if ([3, 6, 8, 10].includes(i)) {
          const toMarket = (index === 0 && i < 8) || index === 9;
          await game.locator("[data-switch]").waitFor();
          const instruction = await game.locator("[data-switch]").innerText();
          assert.equal(instruction.includes("노란 신호를 누른 뒤"), i === 3);
          assert.equal(instruction.includes("신호 우선권"), i >= 8);
          if (index === 8) {
            await canvas.press("ArrowUp");
            if (i >= 8) await canvas.press("ArrowUp");
            await canvas.press("ArrowLeft");
          } else {
            for (const [X, Y] of [
              ...(i < 8
                ? [[240, 184]]
                : [
                    [320, 222],
                    [240, 170],
                  ]),
              [toMarket ? 388 : 92, 95],
            ]) {
              if (width < 500) await page.touchscreen.tap(x(X), y(Y));
              else await page.mouse.click(x(X), y(Y));
            }
          }
          await game.locator("[data-stage=life][data-ready=true] canvas").waitFor();
          await canvas.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
          box = await canvas.boundingBox();
        }
        const seed = replay && index % 2 === 0 ? 1 : 0;
        const bridge = 1 + (((i + seed * 3 + (i ? Number(code[0]) : 0) + Number(replay)) * 3 + 1) % 7);
        const n = await game.locator("[data-choice]").count();
        const door = 4 + (((Number(digit) + Number(replay)) % n) - (n - 1) / 2) * (n === 3 ? 3 : 2);
        const nav = game.locator("[data-gate]");
        const tap = async (col, row) => {
          const X = x(48 + 48 * col),
            Y = y(108 + 44 * row);
          if (width < 500) await page.touchscreen.tap(X, Y);
          else await page.mouse.click(X, Y);
        };
        if (i >= 3 && i < 12) {
          await tap(bridge <= 4 ? 7 : 1, 5);
          await game.locator("[data-carrying=true]").waitFor();
        }
        if (index === 8 && !i && !replay) {
          await canvas.focus();
          for (const key of ["ArrowLeft", "ArrowLeft", "ArrowUp", "ArrowUp"]) {
            await page.keyboard.press(key);
            await page.waitForTimeout(130);
          }
        } else await tap(bridge, 3);
        await nav.filter({ hasText: /분홍 편지|체크 깃발/ }).waitFor();
        if (i >= 6 && i < 12) {
          await tap(bridge < 5 ? 7 : 1, 2);
          await game.locator("[data-given=true]").waitFor();
        }
        if ((i < 3 || (index === 0 && [4, 9].includes(i))) && index % 2 === 0 && !replay) {
          await tap(index === 0 && [4, 9].includes(i) ? bridge : bridge <= 4 ? 0 : 8, 1);
          await game.locator("[data-letter=true]").waitFor();
        }
        await tap(door, 0);
        await game.locator('[data-gate="' + digit + '"]').waitFor();
      }
    }
    await page.goto(new URL(slug, base).href, { waitUntil: "domcontentloaded" });
    await ready();
    const story = [];
    const started = Date.now();
    let actionMs = 0;
    for (const [i, digit] of Array.from(code).entries()) {
      await prepare(i);
      await canvas.waitFor();
      await layout();
      const screen = await game.innerText();
      story.push(screen);
      if (quiet) assert.doesNotMatch(screen, /신뢰 [0-9]|설렘 [0-9]|여윳돈 [+-]?[0-9]|활력 [+-]?[0-9]/);
      if (slug === "love" && i === 2 && code[1] !== "2") {
        await press(game.locator("summary").filter({ hasText: "숨은 쪽지" }));
        assert.ok((await game.locator("details[open] p").innerText()).length > 10);
      }
      if (slug === "life" && [1, 5, 10].includes(i)) {
        await press(game.locator("[data-companion]"));
        assert.match(await game.innerText(), /“[^”]{10,}”/);
        if (i === 10 && code[9] === "2") assert.match(await game.innerText(), /제자 나루/);
      }
      if (i === 4 && slug === "love" && index === 1) assert.equal(await choice(3).count(), 0);
      const target = choice(digit);
      if ((slug === "love" && digit === "3" && i < 7) || (slug === "life" && i === 11 && digit !== "0"))
        assert.equal(await target.getAttribute("data-unlocked"), "true");
      const startAction = Date.now();
      await play(i, digit);
      await game.locator("[data-round-event]").waitFor();
      actionMs += Date.now() - startAction;
      assert.ok(await target.isEnabled(), "선택 잠김 " + i + "/" + digit);
      await press(target);
      await close(i);
      const progress = await read();
      assert.deepEqual(progress.history, Array.from(code.slice(0, i + 1), Number));
      if ([1, 4, 9].includes(index) && i === Math.floor(code.length / 2)) {
        await game.locator("[data-turn=prep]").waitFor();
        await page.reload({ waitUntil: "domcontentloaded" });
        await ready();
        assert.equal(await game.locator("[data-choice]:enabled").count(), 0);
        assert.deepEqual(await read(), progress);
      }
    }
    assert.ok(
      story.some((screen) => screen.includes(evidence)),
      "진행 증거 누락 " + evidence,
    );
    const ending = game.locator('[data-ending="' + id + '"]');
    assert.equal(await ending.locator("h3").innerText(), title);
    assert.equal(/최고 [0-9]+점/.test(await ending.innerText()), !quiet);
    const elapsed = Date.now() - started;
    if (index === 0)
      assert.match(await ending.innerText(), slug === "life" ? /세 시절의 소인/ : /낮과 밤을 모두 담은/);
    const complete = await read();
    assert.equal(complete.runs, 1);
    if (slug === "love") {
      assert.equal(complete.cuts.filter(Boolean).length, 3);
      assert.equal((await ending.innerText()).includes("여름에 다시 만나요"), index % 2 === 0);
      if (index % 2 !== 0)
        assert.match(await ending.innerText(), index % 3 === 1 ? /극장 자료실/ : /서랍에 그날의 영화/);
    } else {
      assert.equal(complete.sidings.filter(Boolean).length, 4);
      const deliveries = index === 9 ? 4 : index === 0 ? 2 : 0;
      assert.equal(complete.sidings.filter((x) => x === 2).length, deliveries);
      assert.match(
        await ending.innerText(),
        deliveries === 4 ? /화물역에서 함께/ : deliveries === 2 ? /첫차의 길잡이/ : /급행역 승차권/,
      );
    }
    assert.ok(complete.best > 0 && complete.best <= 100);
    assert.deepEqual(complete.album, [id]);
    await press(game.locator("summary").filter({ hasText: "완주" }));
    assert.ok((await game.locator("details[open]").innerText()).includes("✓ " + title));
    await layout();
    if ([2, 7].includes(index)) {
      await page.reload({ waitUntil: "domcontentloaded" });
      await ending.waitFor();
      assert.deepEqual(await read(), complete);
    }
    const newEvents = index % 2 === 0;
    await press(
      slug === "life" && !newEvents
        ? game.getByRole("button", { name: "같은 사건에서 다시 선택하기" })
        : game.locator("[data-replay]"),
    );
    const replay = await read();
    assert.deepEqual(replay.history, []);
    assert.deepEqual(replay.album, [id]);
    assert.equal(replay.best, complete.best);
    if (slug === "life") assert.equal(replay.seed, newEvents ? 1 : 0);
    const first = (Number(code[0]) + 1) % 3;
    await prepare(0);
    await play(0, first, true);
    await press(choice(first));
    await close(0);
    assert.equal((await read()).history.length, 1);
    assert.deepEqual(issues, []);
    const marks = slug === "love" ? complete.prints : complete.mail;
    assert.equal(marks.length, code.length);
    if (slug === "life") {
      // Later five-door routes may also pass directly over a letter. Verify the
      // three intentional detours separately from these legitimate pickups.
      assert.equal(marks.slice(0, 3).filter((n) => n % 2).length, index % 2 ? 0 : 3);
      assert.ok(
        marks.slice(6, 12).every((n) => n >= 2),
        "친구에게 소포를 전달한 기록",
      );
    } else {
      assert.ok(marks.every((n) => n >= 1));
      for (const k of [3, 5, 7]) assert.equal(marks[k] % 4, index % 2 || (index === 0 && k === 5) ? 3 : 2);
    }
    return [
      "PASS",
      slug,
      "#" + (index + 1),
      width + "px",
      label,
      "자동 조작 " + (actionMs / 1000).toFixed(1) + "초 / 결말 " + (elapsed / 1000).toFixed(1) + "초",
      "→",
      title,
      quiet ? "· 점수 숨김" : "· 점수 표시",
      "· " +
        (slug === "love" ? "촬영·인화" : "이동·배달") +
        " " +
        marks.length +
        "회 · 재도전 · 런타임 오류 0",
    ].join(" ");
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch();
try {
  const scenarios = widths
    .flatMap((_, index) => games.map((slug) => ({ slug, index })))
    .filter(({ index }) => !process.env.QA_INDEX || process.env.QA_INDEX.split(",").includes(String(index)));
  let cursor = 0;
  await Promise.all(
    Array.from({ length: Math.min(4, scenarios.length) }, async () => {
      while (cursor < scenarios.length) {
        const { slug, index } = scenarios[cursor++];
        const [result] = await Promise.allSettled([scenario(browser, slug, index)]);
        if (result.status === "fulfilled") console.log(result.value);
        else {
          process.exitCode = 1;
          console.error("FAIL", slug, "#" + (index + 1), result.reason);
        }
      }
    }),
  );
} finally {
  await browser.close();
}
