import { chromium, webkit } from "@playwright/test";
import assert from "node:assert/strict";
const root = new URL(process.env.GAMES_BASE_URL || "http://127.0.0.1:4173/games/");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(root.hostname));
const url = new URL("bungeoppang", root).href;
for (const [engine, width, height] of [
  [chromium, 390, 844],
  [webkit, 680, 320],
]) {
  const browser = await engine.launch();
  try {
    const p = await browser.newPage({ viewport: { width, height }, hasTouch: true, reducedMotion: "reduce" });
    p.setDefaultTimeout(8000);
    const L = (s) => p.locator(s),
      B = (t) => p.getByRole("button", { name: t, exact: true });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.route("**/*", (r) =>
      r
        .request()
        .url()
        .startsWith(root.origin + "/")
        ? r.continue()
        : r.abort(),
    );
    const shot = async (name) =>
      p.screenshot({ path: process.env.TEMP + "/dgy-stand" + width + "-" + name + ".png" });
    async function beforeOpening() {
      await L("[data-before-open]").waitFor();
      assert.equal(
        await L(
          "[data-guest],[data-teams],[data-order-progress],[data-joined],[data-liked=true],[data-pour=true]",
        ).count(),
        0,
      );
      assert.doesNotMatch(
        await L("[data-game]").innerText(),
        /줄 선|지나갈 손님|예상 손님|첫 주문은|팀 대기|마리 주세요/,
      );
    }
    const buy = async () => {
      await beforeOpening();
      await L("[data-stock-open]").tap();
      await beforeOpening();
      await B("비우기").tap();
      await B("반죽 한 봉 담기").tap();
      await B("팥 한 봉 담기").tap();
      await L('[data-capacity="3"]').waitFor();
      await L("[data-stock-buy]").tap();
      await beforeOpening();
    };
    await p.goto(url);
    await L("[data-environment]").waitFor();
    assert.equal(await L("[data-round-event],[data-pan],[data-ending]").count(), 0);
    await buy();
    await L("[data-bake-ahead]").tap();
    await L("[data-turn=prep][data-round='1']").waitFor();
    assert.equal(await L("[data-round-event],[data-keep]").count(), 0);
    for (const stage of ["empty", "fill", "flip", "ready"]) {
      await L('[data-pan="2"][data-stage=' + stage + "]").waitFor();
      for (let i = 0; i < 3; i++) {
        if (engine === chromium) await p.keyboard.press(String(i + 1));
        else await L('[data-pan="' + i + '"][data-stage=' + stage + "]").tap();
      }
    }
    await L('[data-tray][data-count="3"]').waitFor();
    assert.equal(await L("[data-pan][data-stage=empty]").count(), 3);
    assert.equal(await L("[data-early=true][data-warm=true]").count(), 3);
    await L('[data-batter="0"]').waitFor();
    assert.equal(await L("[data-round-event]").count(), 0);
    await beforeOpening();
    await shot("rack");
    await L("[data-open-shop]").tap();
    await L("[data-turn=play]").waitFor();
    await L("[data-guest]").waitFor();
    await L('[data-round-event="bun-bell"]').waitFor();
    await shot("incident");
    const heat = () => L("[data-shelf='0'] i").getAttribute("style");
    const before = await heat();
    await p.waitForTimeout(700);
    assert.equal(await heat(), before);
    await L("[data-pledge]").tap();
    await L("[data-pledge-progress]").waitFor();
    await shot("play");
    await L('[data-shelf="0"]').tap();
    await L('[data-shelf="1"]').tap();
    await L('[data-guest="0"][data-left="0"]').waitFor();
    await B("다음 손님 바로 부르기").tap();
    await L('[data-shelf="2"]').tap();
    await L("[data-turn-away]").tap();
    await L("[data-turn=close]").waitFor();
    await L("[data-ending]").waitFor();
    assert.equal(
      await L("[data-pan],[data-round-event],[data-pledge],[data-stock-open],[data-environment]").count(),
      0,
    );
    assert.match(await L("[data-event-result]").innerText(), /약속 성공[\s\S]*1,600원/);
    assert.match(await L("[data-tray-report]").innerText(), /매대 판매 3마리/);
    const net = await L("[data-ending] strong").innerText();
    const read = () => p.evaluate(() => JSON.parse(localStorage.getItem("dgy:night-bus:v1")));
    const after = await read();
    await shot("receipt");
    await p.reload();
    await L("[data-turn=close]").waitFor();
    assert.equal(await L("[data-ending] strong").innerText(), net);
    await L("[data-confirm-close]").tap();
    await L("[data-turn=prep][data-round='2']").waitFor();
    assert.equal((await read()).cash, after.cash);
    assert.equal((await read()).receipt, undefined);
    const environment = await L("[data-environment]").innerText();
    assert.match(environment, /팥 트럭/);
    await p.reload();
    await L("[data-turn=prep][data-round='2']").waitFor();
    assert.equal(await L("[data-environment]").innerText(), environment);
    assert.equal(await L("[data-round-event]").count(), 0);
    await buy();
    await L("[data-begin-day]").tap();
    await L("[data-pan='0']").tap();
    await L("[data-round-event]").waitFor();
    assert.notEqual(await L("[data-round-event]").getAttribute("data-round-event"), "bun-bell");
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      engine.name(),
      width + "×" + height,
      "준비 · 선반 3개 · 첫날 사건과 시간 정지 · 약속 성공 ·",
      net,
      "· 마감 복원 · GM 시장 전환 · 두 번째 사건",
    );
  } finally {
    await browser.close();
  }
}
