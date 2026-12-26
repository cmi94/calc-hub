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
    async function goals() {
      assert.equal(await L("[data-environment],[data-mission],[data-pledge-progress]").count(), 0);
      await L("[data-open-panel=goals]").tap();
      await L("[data-mission]").waitFor();
    }
    async function closeGoals() {
      await L("[data-panel-close]").tap();
      await L("[data-panel-close]").waitFor({ state: "hidden" });
      assert.equal(await L("[data-environment],[data-mission],[data-pledge-progress]").count(), 0);
    }
    async function service(score) {
      assert.equal(await L("[data-satisfaction]").getAttribute("data-satisfaction"), String(score));
      assert.equal(await L("[data-reputation]").getAttribute("data-reputation"), "7");
      assert.equal(await L("[data-traffic]").getAttribute("data-traffic"), "0");
    }
    async function environment(score) {
      await goals();
      await service(score);
      const forecast = await L("[data-environment]").innerText();
      await closeGoals();
      return forecast;
    }
    async function beforeOpening() {
      await L("[data-turn=prep]").waitFor();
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
    const buy = async (expectedCost, flavor = "팥") => {
      await beforeOpening();
      const cash = Number(await L("[data-counter-status]").getAttribute("data-cash"));
      await L("[data-stock-open]").tap();
      await beforeOpening();
      assert.equal(await L("[data-cart]").getAttribute("data-available"), String(cash));
      await B("비우기").tap();
      await B("반죽 한 봉 담기").tap();
      await B(flavor + " 한 봉 담기").tap();
      await L('[data-capacity="3"]').waitFor();
      const cost = Number(await L("[data-stock-buy]").getAttribute("data-invoice"));
      assert.equal(cost, expectedCost);
      assert.equal(await L("[data-balance]").getAttribute("data-balance"), String(cash - cost));
      await L("[data-stock-buy]").tap();
      await beforeOpening();
      assert.equal(await L("[data-counter-status]").getAttribute("data-available"), String(cash - cost));
      assert.equal(await L("[data-counter-status]").getAttribute("data-cash"), String(cash));
    };
    await p.goto(url);
    await L("[data-intro-skip]").tap();
    await L("[data-intro-skip]").waitFor({ state: "hidden" });
    await L("[data-turn=prep][data-round='1']").waitFor();
    await L("[data-help]").tap();
    assert.match(await L("[data-game-guide]").innerText(), /기름칠[\s\S]*반죽/);
    await B("조작법 닫기").tap();
    assert.match(await environment(70), /첫눈/);
    await L('[data-counter-status][data-cash="5000"][data-available="5000"]').waitFor();
    assert.equal(await L("[data-round-event],[data-pan],[data-ending]").count(), 0);
    await buy(900);
    await L("[data-bake-ahead]").tap();
    await L("[data-turn=prep][data-round='1']").waitFor();
    assert.equal(await L("[data-counter-status]").getAttribute("data-rate"), "0.9");
    assert.deepEqual(
      await L("[data-menu]").evaluateAll((items) => items.map((b) => [b.dataset.menu, b.dataset.grams])),
      [["0", "45"]],
      "첫날은 팥만 해금",
    );
    assert.equal(await L("[data-round-event],[data-keep]").count(), 0);
    await goals();
    await service(70);
    assert.doesNotMatch(await L("[data-game=bun]").innerText(), /두 학교가 한꺼번에 끝나요/);
    await closeGoals();
    for (const stage of ["empty", "oiled", "fill", "flip", "ready"]) {
      await L('[data-pan="2"][data-stage=' + stage + "]").waitFor();
      for (let i = 0; i < 3; i++) {
        if (engine === chromium) await p.keyboard.press(String(i + 1));
        else await L('[data-pan="' + i + '"][data-stage=' + stage + "]").tap();
      }
      if (stage === "empty") {
        assert.equal(await L("[data-stage=oiled]").count(), 3);
        assert.equal(await L("[data-batter]").getAttribute("data-batter"), "150");
      }
      if (stage === "oiled") assert.equal(await L("[data-batter]").getAttribute("data-batter"), "0");
    }
    await L('[data-tray][data-count="3"]').waitFor();
    assert.equal(await L("[data-shelf]").count(), 10);
    assert.equal(await L("[data-pan][data-stage=empty]").count(), 3);
    assert.equal(await L("[data-early=true][data-warm=true]").count(), 3);
    await L('[data-batter="0"]').waitFor();
    await L("[data-open-panel=stock]").tap();
    const inventory = await L("[data-panel=stock]").innerText();
    assert.match(inventory, /반죽 0g/);
    assert.match(inventory, /팥 0g · 매대 3마리/);
    await L("[data-panel-close]").tap();
    assert.equal(await L("[data-round-event]").count(), 0);
    await beforeOpening();
    await shot("rack");
    // Reproduce a second arrival while the third pastry is still warm. Only
    // startServing captures this stream. No order is inserted or read ahead.
    const seedOpening = (seed) =>
      L("[data-open-shop]").evaluate((button, start) => {
        button.addEventListener(
          "click",
          () => {
            const original = Math.random;
            let seed = start;
            Math.random = () => {
              seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
              return seed / 4294967296;
            };
            setTimeout(() => {
              Math.random = original;
            }, 0);
          },
          { once: true },
        );
      }, seed);
    await seedOpening(1);
    await L("[data-open-shop]").tap();
    await L("[data-turn=play]").waitFor();
    await L("[data-quiet]").waitFor();
    const hud = L("[data-counter-status]");
    const clock = () => hud.getAttribute("data-seconds").then(Number);
    assert.equal(await clock(), 60);
    await L('[data-round-event="bun-bell"]').waitFor();
    assert.equal(await L("[data-guest],[data-order-progress],[data-teams],[data-pack-guest]").count(), 0);
    assert.equal(await hud.getAttribute("data-queue"), "0");
    await shot("incident");
    const heat = () => L("[data-shelf='0'] i").getAttribute("style");
    const before = await heat();
    const stopped = await clock();
    await p.waitForTimeout(700);
    assert.equal(await heat(), before);
    assert.equal(await clock(), stopped);
    await L("[data-pledge]").tap();
    await goals();
    await service(70);
    await L("[data-pledge-progress]").waitFor();
    const frozen = await heat();
    const remaining = await clock();
    await p.waitForTimeout(1150);
    assert.equal(await heat(), frozen, "목표를 보는 동안 매대의 빵 보온 유지");
    assert.equal(await clock(), remaining, "목표를 보는 동안 시계 정지");
    await closeGoals();
    const first = L('[data-guest="0"][data-left="2"]');
    await first.waitFor();
    assert.ok((await clock()) >= 56 && (await clock()) <= 58);
    assert.equal(await first.getAttribute("data-flavor"), "팥");
    assert.match(await first.innerText(), /팥\s*2/);
    assert.equal(await L("[data-shelf][data-fill]:enabled").count(), 0);
    assert.equal(await L("[data-wanted=true]").count(), 3);
    await shot("play");
    await L("[data-pack-guest]:enabled").tap();
    await L('[data-guest="0"][data-left="0"]').waitFor();
    assert.equal(await hud.getAttribute("data-sold"), "2");
    assert.equal(Number(await L("[data-service-change]").getAttribute("data-service-change")), 3);
    assert.equal(await L("[data-gift]").count(), 0, "추억 적립에 선물 선택 불필요");
    await goals();
    await service(73);
    const progress = await L("[data-panel=goals]").innerText();
    assert.match(progress, /첫 판매 성공/);
    assert.match(progress, /팁 포함 매출 2,300원/);
    assert.match(await L("[data-pledge-progress]").innerText(), /현재 2/);
    await closeGoals();
    await L('[data-tray][data-count="1"]').waitFor();
    assert.equal(await L("[data-pack-guest]").isDisabled(), true);
    assert.equal(await L("[data-fill]").count(), 1);
    await L("[data-next-guest]").tap();
    await L('[data-guest="1"][data-left="2"]').waitFor({ timeout: 55000 });
    await L("[data-pack-guest]:enabled").tap();
    await L('[data-guest="1"][data-left="1"]').waitFor();
    assert.equal(await hud.getAttribute("data-sold"), "3");
    await goals();
    await service(73);
    await closeGoals();
    await L('[data-tray][data-count="0"]').waitFor();
    assert.match(await L("[data-turn-away]").innerText(), /품절|마감/);
    assert.ok((await clock()) > 0);
    await L("[data-turn-away]").tap();
    await L("[data-turn=close]").waitFor();
    await L("[data-ending]").waitFor();
    assert.equal(
      await L("[data-pan],[data-round-event],[data-pledge],[data-stock-open],[data-environment]").count(),
      0,
    );
    const ending = L("[data-ending]");
    assert.equal(await ending.getAttribute("data-income"), "3650");
    assert.match(await ending.innerText(), /3,650원/);
    assert.equal(await L("[data-tray-report]").isVisible(), false);
    await L("[data-receipt-details]").tap();
    await service(73);
    assert.match(await L("[data-event-result]").innerText(), /약속 성공[\s\S]*1,600원/);
    assert.match(await L("[data-tray-report]").innerText(), /매대 판매 3마리/);
    const read = () => p.evaluate(() => JSON.parse(localStorage.getItem("dgy:night-bus:v1")));
    const after = await read();
    assert.deepEqual(after.memories, [1, 0, 0, 0], "따뜻한 완판만 추억으로 기록");
    assert.equal(after.satisfaction, 73);
    assert.equal(after.cash, 5000 + 3650 - 365, "한 번 차감한 900원 매입비와 365원 상환");
    assert.equal(after.debt, 1_000_000_000 - 365);
    assert.equal(await L("[data-ending] [data-personal]").getAttribute("data-personal"), "365");
    assert.equal(await L("[data-ending] [data-debt]").getAttribute("data-debt"), String(after.debt));
    await shot("receipt");
    await L("[data-receipt-details]").tap();
    assert.equal(await L("[data-tray-report]").isVisible(), false);
    await p.reload();
    await L("[data-turn=close]").waitFor();
    assert.match(await ending.innerText(), /3,650원/);
    await service(73);
    await L("[data-confirm-close]").tap();
    await L("[data-turn=prep][data-round='2']").waitFor();
    assert.equal((await read()).cash, after.cash);
    assert.equal((await read()).debt, after.debt);
    assert.equal((await read()).receipt, undefined);
    const forecast = await environment(73);
    assert.match(forecast, /팥 트럭/);
    await p.reload();
    await L("[data-turn=prep][data-round='2']").waitFor();
    assert.equal(await environment(73), forecast);
    assert.equal(await L("[data-round-event]").count(), 0);
    await buy(1800);
    await L("[data-begin-day]").tap();
    await L("[data-pan='0']").tap();
    await L("[data-round-event]").waitFor();
    assert.notEqual(await L("[data-round-event]").getAttribute("data-round-event"), "bun-bell");

    // Reopen the uncommitted second day. Sell only the newly available flavour.
    // Spend 20 g twice, leaving 5 g for a new batch but two sellable pastries.
    await p.reload();
    for (const [day, name, id, invoice, price, profit, seed] of [
      [2, "슈크림", 1, 1230, 1250, 1345, 389],
      [3, "피자", 4, 1815, 1700, 1560, 982],
    ]) {
      await L('[data-turn=prep][data-round="' + day + '"]').waitFor();
      assert.equal(await L("[data-intro-skip]").count(), 0);
      await buy(invoice, name);
      await L("[data-bake-ahead]").tap();
      assert.deepEqual(
        await L("[data-menu]").evaluateAll((items) => items.map((item) => Number(item.dataset.menu))),
        day === 2 ? [0, 1] : [0, 1, 4],
      );
      const choice = L('[data-menu="' + id + '"]');
      await choice.tap();
      await L('[data-portion="20"]').tap();
      for (const phase of ["empty", "oiled", "fill", "flip", "ready"]) {
        for (const pan of [0, 1]) {
          await L('[data-pan="' + pan + '"][data-stage=' + phase + "]:enabled").tap();
        }
      }
      await beforeOpening();
      assert.equal(await choice.getAttribute("data-grams"), "5");
      assert.ok(await choice.isDisabled());
      assert.equal(await L('[data-shelf][data-fill="' + id + '"]').count(), 2);
      await seedOpening(seed);
      await L("[data-open-shop]").tap();
      await L("[data-continue]").tap();
      await first.waitFor();
      assert.equal(await first.getAttribute("data-flavor"), name);
      assert.equal(await first.getAttribute("data-price"), String(price));
      await L("[data-pack-guest]:enabled").tap();
      await L('[data-tray][data-count="0"]').waitFor();
      assert.equal(await hud.getAttribute("data-sold"), "2");
      await L("[data-next-guest]").tap();
      await L("[data-close-early]:enabled,[data-turn-away]:enabled").first().tap();
      assert.equal(await ending.getAttribute("data-income"), String(profit), name + " 완판 순익");
      assert.equal(await L("[data-bulk-offer],[data-gift]").count(), 0);
      await L("[data-confirm-close]").tap();
      console.log(engine.name(), day + "일째", name, "단독 개점 후 2마리 완판 순익", profit + "원");
    }
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      engine.name(),
      width + "×" + height,
      "기름칠과 반죽 분리 · 미리 굽기 · 사건과 목표에서 시간 정지 · 손님에게 2마리 포장 · 다음 손님에게 1마리 전달 · 품절 마감 · 약속 성공 ·",
      "영업 순이익 3,650원",
      "· 상환 365원 · 마감 보유 " + after.cash + "원",
      "· 만족도 70→73점 · 부분 포장 추가 점수 없음",
      "· 마감 복원 · GM 시장 전환 · 두 번째 사건",
      "· 둘째 날 슈크림과 셋째 날 피자 단독 개점",
    );
  } finally {
    await browser.close();
  }
}
