// Run with node scripts/qa-love-life.mjs [http://127.0.0.1:4173/games/] [love|life].
// Only the browser controls change the story. No player data or simulated events are sent.
import assert from "node:assert/strict";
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
    reducedMotion: index % 2 ? "reduce" : "no-preference",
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
    async function ready() {
      await game.locator("[data-choice]:enabled").first().waitFor();
      if (quiet) await press(game.locator("[data-story-mode]"));
    }
    await page.goto(new URL(slug, base).href, { waitUntil: "domcontentloaded" });
    await ready();
    const story = [];
    for (const [i, digit] of Array.from(code).entries()) {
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
      assert.ok(await target.isEnabled(), "선택 잠김 " + i + "/" + digit);
      await press(target);
      const progress = await read();
      assert.deepEqual(progress.history, Array.from(code.slice(0, i + 1), Number));
      if ([1, 4, 9].includes(index) && i === Math.floor(code.length / 2)) {
        const before = await game.innerText();
        await page.reload({ waitUntil: "domcontentloaded" });
        await ready();
        assert.equal(await game.innerText(), before);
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
    const complete = await read();
    assert.equal(complete.runs, 1);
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
    await press(choice((Number(code[0]) + 1) % 3));
    assert.equal((await read()).history.length, 1);
    assert.deepEqual(issues, []);
    return [
      "PASS",
      slug,
      "#" + (index + 1),
      width + "px",
      label,
      "→",
      title,
      quiet ? "· 점수 숨김" : "· 점수 표시",
      "· 재도전 · 런타임 오류 0",
    ].join(" ");
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch();
try {
  for (const index of widths.keys()) {
    const results = await Promise.allSettled(games.map((slug) => scenario(browser, slug, index)));
    for (const [i, result] of results.entries()) {
      if (result.status === "fulfilled") console.log(result.value);
      else {
        process.exitCode = 1;
        console.error("FAIL", games[i], "#" + (index + 1), result.reason);
      }
    }
  }
} finally {
  await browser.close();
}
