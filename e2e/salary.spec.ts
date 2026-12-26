import { test, expect } from "@playwright/test";

test.describe("연봉 실수령액 계산기", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/salary");
  });

  test("페이지 제목 렌더", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "연봉 실수령액 계산기" })).toBeVisible();
  });

  test("연봉 입력 후 월 실수령액 표시", async ({ page }) => {
    const annual = page.getByPlaceholder("예: 40,000,000");
    await expect(annual).toBeEditable();
    await annual.pressSequentially("40000000");
    await annual.blur();
    await page.getByRole("button", { name: "계산하기" }).click();

    await expect(annual).toHaveValue("40,000,000");
    await expect(page.getByText("예상 월 실수령액", { exact: true })).toBeVisible();
    await expect(page.getByText(/\d{1,3}(,\d{3})+원/).first()).toBeVisible();
  });

  test("빈 입력 시 오류 메시지 표시", async ({ page }) => {
    await page.getByRole("button", { name: "계산하기" }).click();
    await expect(page.locator("form").getByRole("alert")).toContainText("세전 연봉");
  });

  test("공제 내역 항목 — 4대보험 표시", async ({ page }) => {
    await page.getByPlaceholder("예: 40,000,000").fill("40000000");
    await page.getByRole("button", { name: "계산하기" }).click();

    for (const title of ["국민연금", "건강보험", "장기요양보험", "고용보험"]) {
      await expect(page.getByText(title, { exact: true })).toBeVisible();
    }
  });

  test("반기 전환 시 이전 결과를 지우고 다른 연금 상한을 표시한다", async ({ page }) => {
    await page.getByLabel("연봉 (세전)").fill("120000000");
    const submit = page.getByRole("button", { name: "계산하기" });
    await submit.click();
    await expect(page.getByText("313,020원", { exact: true })).toBeVisible();
    await expect(page.getByText("1,404,450원", { exact: true })).toBeVisible();
    await expect(page.getByText("7,645,350원", { exact: true })).toBeVisible();
    await page.getByRole("combobox", { name: "월 급여를 비교할 시기" }).selectOption("1");
    await expect(page.getByText("313,020원", { exact: true })).toHaveCount(0);
    await submit.click();
    await expect(page.getByText("302,570원", { exact: true })).toBeVisible();
  });
});
