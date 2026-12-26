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
    ["첫 출근 · 발명 수첩", "0001211221", "사장님의 첫 출근", 606],
    ["고객 관계 · 단골 장부", "1001202201", "사장님의 첫 출근", 607],
    ["유연 근무 · 시차 출근", "2001201201", "사장님의 첫 출근", 602],
    ["휴식만 선택", "222222222222", "팀장", 385],
    ["첫 특별 업무", "201320121201", "임원", 511],
    ["협업 편중", "112201211202", "과장", 281],
    ["개발 편중", "202020202020", "과장", 272],
    ["직급별 프로젝트 네 번", "01033332", "사장님의 첫 출근", 596],
    ["과로 뒤 회복", "0001231332", "사장님의 첫 출근", 603],
    ["단기 경영 승계", "001333123", "사장님의 첫 출근", 606],
  ],
  home: [
    ["세 공간 완성 후 독서회 네 번", "A018485486465646", "드디어, 우리 동네", 377],
    ["공원 연립 매수", "110B100110100", "드디어, 우리 동네", 253],
    ["역 앞 복층 매수", "110100C010100", "드디어, 우리 동네", 237],
    ["월세 유지", "000000000000", "조금 더 살기로", 101],
    ["원금 추가 상환", "A110303010010", "드디어, 우리 동네", 261],
    ["자격증과 현금 50%", "222000D100000", "드디어, 우리 동네", 242],
    ["단추와 동거", "A909090909090000000", "단추의 이름표", 248],
    ["현금 소진 조기 종료", "A3", "생활비가 모자라", 56],
    ["계절마다 이웃 만남", "007007007007", "조금 더 살기로", 110],
    ["알바 과로", "A000000000011", "여유 2", 130],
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
    page.setDefaultTimeout(5000);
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
    await game.locator('[data-action="0"]:enabled').waitFor();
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
        const level = path.slice(0, i + 1).split("8").length - 1;
        assert.ok(await action(level + 3).isVisible(), "새 공간의 활동 누락");
      } else if (code === "9") {
        await click(game.locator("[data-cat]"));
        assert.ok(await game.locator("[data-cat]").isDisabled());
      } else {
        if (index === 7 && name === "home" && code === "3")
          assert.match(await action(code).innerText(), /현금 소진/);
        if (index === 8 && name === "career" && i === 3) assert.ok(await action(0).isDisabled(), "체력 제한");
        await click(action(code));
        if (name === "home" && code === "6" && i !== path.length - 1) {
          assert.ok(await action(6).isDisabled(), "독서회 연속 개최 방지");
        }
      }
      const copy = await game.innerText();
      if (name === "career") {
        const office = copy.match(/(골목 사무실|직영 매장|잉크 개발실|제본 공장|해외 지사|모눈 본사) · /);
        if (office) visited.add(office[1]);
      }
      if (i === 3 && (index === 3 || index === 9)) {
        await page.reload({ waitUntil: "domcontentloaded" });
        await game.locator("[data-action]:enabled").first().waitFor();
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
    assert.match(await end.innerText(), new RegExp("점수\\s+" + score + "점"));
    await layout();
    const replay = index % 2 ? "new" : "same";
    await click(game.locator('[data-replay="' + replay + '"]'));
    assert.equal(await end.count(), 0);
    await click(action(0));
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
      score +
      "점 · 재도전 PASS"
    );
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch();
try {
  for (const index of widths.keys()) {
    const results = await Promise.allSettled(
      Object.keys(paths).map((name) => scenario(browser, name, index)),
    );
    for (const [i, result] of results.entries()) {
      if (result.status === "fulfilled") console.log(result.value);
      else {
        process.exitCode = 1;
        console.error(Object.keys(paths)[i] + " #" + (index + 1) + " FAIL", result.reason);
      }
    }
  }
} finally {
  await browser.close();
}
