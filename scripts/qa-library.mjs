// Run against a local static export. The only recent-play entry comes from moving in the game.
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { join } from "node:path";
import { tmpdir } from "node:os";

const base = new URL(process.env.GAMES_BASE_URL ?? "http://127.0.0.1:4173/games/");
assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(base.hostname));
const lobby = base.origin + "/games";
const groups = {
  장사: ["bungeoppang", "dealer", "chicken"],
  "직장·생활": ["career", "home"],
  이야기: ["love", "life"],
};
const all = Object.values(groups).flat();
const errors = [];
const browser = await chromium.launch();
async function visit(width, unavailable = false) {
  const page = await browser.newPage({
    viewport: { width, height: width === 320 ? 700 : 880 },
    hasTouch: width < 500,
    locale: "ko-KR",
    reducedMotion: "reduce",
    serviceWorkers: "block",
  });
  page.setDefaultTimeout(10000);
  await page.route("**/*", (r) =>
    r
      .request()
      .url()
      .startsWith(base.origin + "/")
      ? r.continue()
      : r.fulfill({
          status: 200,
          body: "",
          contentType: r.request().resourceType() === "stylesheet" ? "text/css" : "application/javascript",
        }),
  );
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.url().startsWith(base.origin + "/") && r.status() >= 400) errors.push(r.status() + " " + r.url());
  });
  if (unavailable)
    await page.addInitScript(() => {
      Object.defineProperty(window, "sessionStorage", {
        get() {
          throw new DOMException("storage denied", "SecurityError");
        },
      });
    });
  await page.goto(lobby);
  const library = page.locator("[data-library]");
  const cards = library.getByRole("link");
  const filter = (name) =>
    page.getByRole("group", { name: "게임 종류" }).getByRole("button", { name, exact: true });
  const card = (slug) => library.locator('a[href="/games/' + slug + '"]');
  const check = async (name) => {
    const expected = name === "전체" ? all : groups[name];
    await filter(name).and(page.locator("[aria-pressed=true]")).waitFor();
    assert.deepEqual(
      (await cards.evaluateAll((els) => els.map((e) => e.pathname.split("/").pop()))).sort(),
      [...expected].sort(),
    );
    const area = await library.boundingBox();
    const spare = await cards.last().boundingBox();
    if (expected.length === 2)
      assert.ok(Math.abs(spare.width - area.width) < 2, "두 번째 카드가 남은 행을 채워야 합니다");
    if (expected.length === 3 && width >= 1000) assert.ok(spare.width > area.width * 0.46);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.ok(
      await library.evaluate((root) =>
        [...root.querySelectorAll("a,h2,p")].every((e) => e.scrollWidth <= e.clientWidth + 1),
      ),
    );
  };
  const shot = async (n) => {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: join(tmpdir(), "dgy-ui-library-" + width + "-" + n + ".png"),
      fullPage: true,
    });
  };
  await check("전체");
  if (unavailable) {
    await filter("장사").click();
    await check("장사");
    await page.reload();
    await check("전체");
    await page.close();
    return;
  }
  assert.match(await card("bungeoppang").innerText(), /겨울장 4일 · 재고 경영/);
  assert.doesNotMatch(await card("bungeoppang").innerText(), /약 \d/);
  for (const poster of await library.locator("img").all()) {
    await poster.scrollIntoViewIfNeeded();
    const box = await poster.evaluate(async (img) => {
      await img.decode();
      const r = img.getBoundingClientRect();
      return [r.width, r.height, img.naturalWidth, img.naturalHeight];
    });
    const [w, h, iw, ih] = box;
    assert.ok(iw > 0 && w > 0 && h > 0);
    if (width <= 590) assert.ok(Math.abs((w * ih) / iw - h) < 1, "모바일 원본 비율 " + box);
  }
  await shot("all");
  for (const name of Object.keys(groups)) {
    if (width < 500) await filter(name).tap();
    else await filter(name).press("Enter");
    await check(name);
  }
  await card("life").click();
  const stage = page.locator("[data-stage=life][data-ready=true] canvas");
  await page.locator("[data-turn=prep]").waitFor();
  const guide = page.getByRole("button", { name: "조작법", exact: true });
  await guide.press("Enter");
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  assert.equal(await dialog.locator("li").count(), 3);
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await page.waitForFunction(() => document.activeElement?.hasAttribute("data-help"));
  await page.goBack();
  await check("이야기");
  assert.equal(await library.getByText("최근 플레이").count(), 0);
  await card("life").click();
  await page.locator("[data-kit='0']").click();
  await stage.waitFor();
  await stage.press("ArrowLeft");
  await page.waitForFunction(() => localStorage.getItem("dgy:recent-game:v1") === "life");
  await page.getByRole("main").getByRole("link", { name: "게임장", exact: true }).click();
  await check("이야기");
  await card("life").getByText("다시 열기").waitFor();
  assert.equal(await cards.first().getAttribute("href"), "/games/life");
  const title = await card("life").locator("h2").boundingBox();
  const image = await card("life").locator("img").boundingBox();
  assert.ok(
    title.x + title.width <= image.x + 1 || title.y >= image.y + image.height - 1,
    "대표 제목과 이미지가 겹칩니다",
  );
  await shot("recent");
  await page.reload();
  await check("이야기");
  await filter("장사").click();
  await check("장사");
  assert.equal(await card("life").count(), 0);
  await filter("전체").click();
  await check("전체");
  await card("life").getByText("다시 열기").waitFor();
  await page.close();
  console.log(width, "PASS · 장르, 원본 포스터, 도움말 키보드, 뒤로 가기, 게임장 복귀, 최근 게임");
}
try {
  for (const width of [320, 1366]) await visit(width);
  await visit(390, true);
  assert.deepEqual(errors, []);
  console.log("PASS · 세션 저장 차단 시 기본 장르 복원, 실행 오류 없음");
} finally {
  await browser.close();
}
