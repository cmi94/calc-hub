// Synthetic samples only. The exported site is served on loopback and no external requests leave Playwright.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium, webkit } from "@playwright/test";
const base = "http://127.0.0.1:4173";
const inventory = JSON.parse(readFileSync("docs/calculators/scenarios.json", "utf8"));
// Keep published attribution visible on laptops and phones.
const attributed = new Set([
  "salary",
  "severance",
  "hourly-wage",
  "weekly-holiday-pay",
  "unemployment-benefit",
  "income-tax",
  "gift-tax",
  "inheritance-tax",
  "year-end-tax",
  "capital-gains-tax",
  "brokerage-fee",
  "property-acquisition-tax",
  "registration-cost",
  "housing-subscription-score",
  "area-converter",
  "mortgage",
  "jeonse-loan",
  "car-installment",
  "used-car-tax",
  "car-tax",
  "electricity-bill",
  "age",
  "bmi",
  "bac",
  "due-date",
  "military-discharge",
  "lotto",
  "lotto-probability",
]);
const errors = [];
async function run(engine, width) {
  const b = await engine.launch();
  const queue = Object.entries(inventory);
  const summary = [];
  try {
    await Promise.all(
      Array.from({ length: 3 }, async () => {
        const p = await b.newPage({
          viewport: { width, height: 780 },
          hasTouch: width <= 430,
          locale: "ko-KR",
          timezoneId: "Asia/Seoul",
          serviceWorkers: "block",
        });
        p.setDefaultTimeout(10000);
        p.on("pageerror", (e) => errors.push([p.url(), e.message]));
        p.on("response", (r) => {
          if (r.status() >= 400) errors.push([r.status(), r.url().split("?")[0]]);
        });
        await p.route("**/*", (r) =>
          r
            .request()
            .url()
            .startsWith(base + "/")
            ? r.continue()
            : r.abort(),
        );
        while (queue.length) {
          const [id, [url, values, match]] = queue.pop();
          if (process.argv[3] && !new RegExp(process.argv[3]).test(id)) continue;
          const calc = p.locator('[data-calculator="' + id + '"]'),
            box = calc.locator("[data-fields]");
          try {
            await p.goto(base + url, { waitUntil: "domcontentloaded" });
            const help = calc.getByRole("button", { name: "도움말", exact: true });
            await help.click();
            if (attributed.has(id)) {
              const basis = calc.locator('section[aria-label="계산 기준과 출처"]');
              assert.match(await basis.locator("time").getAttribute("datetime"), /^\d{4}-\d{2}-\d{2}$/);
              assert.ok(await basis.locator('a[href^="https://"]').count(), "missing references");
            }
            assert.equal(await help.getAttribute("aria-expanded"), "true", "help");
            assert.ok(
              (await calc.locator("[aria-live=polite]").first().innerText()).length > 10,
              "empty tip",
            );
            await help.click();
            const star = calc.getByRole("button", { name: "즐겨찾기", exact: true });
            await star.click();
            assert.ok(
              await p.evaluate((id) => JSON.parse(localStorage.getItem("ds_favorites")).includes(id), id),
              "not saved",
            );
            await calc.getByRole("button", { name: "저장됨", exact: true }).click();
            const inputs = box.locator(
              "input:visible:not([aria-hidden=true]):not([type=radio]):not([type=checkbox]):not([type=range])",
            );
            for (const [i, value] of values.entries())
              if (value !== null) await inputs.nth(i).fill(String(value));
            if (id === "bac" && !(await box.getByText("삭제", { exact: true }).count()))
              await box.getByRole("button", { name: /맥주/ }).first().click();
            const previous = await box.innerText();
            if (id === "mbti-balance") {
              for (let i = 0; i < 20; i++) await box.getByRole("button", { name: /^A/ }).first().click();
            } else if (!["area-converter", "lotto-probability"].includes(id)) {
              await box.locator("button:visible").last().click();
            }
            if (id === "random-menu") await p.waitForTimeout(450);
            await p.waitForTimeout(100);
            if (id === "area-converter") {
              assert.ok(Math.abs(Number(await inputs.nth(1).inputValue()) - 10) < 0.01);
            } else if (id !== "lotto-probability")
              assert.notEqual(await box.innerText(), previous, "unchanged result panel");
            const result = (await box.innerText()).replace(/\s+/g, " ");
            assert.ok(!/(NaN|undefined|Infinity)/.test(result), "non-finite number");
            assert.ok(new RegExp(match).test(result), "expected " + match + " in " + result.slice(-190));
            const spill = await box.evaluate((d) =>
              Math.max(d.scrollWidth - d.clientWidth, document.body.scrollWidth - innerWidth),
            );
            assert.ok(spill <= 2, "content overflow " + spill + "px");
            await calc.getByRole("button", { name: "초기화", exact: true }).click();
            await calc.getByRole("button", { name: "지우기", exact: true }).first().click();
            assert.equal(await calc.getAttribute("data-version"), "1");
            summary.push(id);
          } catch (e) {
            errors.push([id, width, e.message.slice(0, 300)]);
          }
        }
      }),
    );
    console.log(engine.name(), width, "px", summary.length, "passed", summary.sort().join(","));
  } finally {
    await b.close();
  }
}
assert.equal(Object.keys(inventory).length, 50);
const target = process.argv[2] || "all";
if (target === "all" || target === "small") await run(chromium, 320);
if (target === "all" || target === "wide") await run(chromium, 1280);
if (target === "all" || target === "touch") await run(webkit, 390);
if (errors.length) {
  console.error(JSON.stringify(errors, null, 2));
  process.exitCode = 1;
}
