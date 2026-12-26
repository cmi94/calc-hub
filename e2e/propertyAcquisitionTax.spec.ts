import { test, expect } from "@playwright/test";

test.describe("부동산 취득세 계산기", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/property-acquisition-tax");
  });

  test("페이지 제목 렌더", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "부동산 취득세 계산기" })).toBeVisible();
  });

  test("1주택 5억 — 취득세 1%", async ({ page }) => {
    await page.getByPlaceholder("예: 500,000,000").fill("500000000");
    await page.getByRole("button", { name: "1주택" }).click();
    await page.locator('input[type="number"]').fill("84");
    await page.getByRole("button", { name: "계산하기" }).click();

    await expect(page.getByText("취득세율 1%", { exact: true })).toBeVisible();
    await expect(page.getByText("5,000,000원", { exact: true })).toBeVisible();
  });

  test("조정대상지역 토글 — 버튼이 컨테이너 안에 있어야 함", async ({ page }) => {
    // 2주택 선택 시 토글 표시
    await page.getByRole("button", { name: "2주택" }).click();

    const toggle = page.getByRole("button", { name: "조정대상지역" });
    await expect(toggle).toBeVisible();

    // 토글 버튼의 bounding box가 부모 요소 안에 포함되는지 확인
    const toggleBox = await toggle.boundingBox();
    const parentBox = await toggle.locator("..").boundingBox();

    expect(toggleBox).not.toBeNull();
    expect(parentBox).not.toBeNull();

    if (toggleBox && parentBox) {
      // 토글 우측 끝이 부모 우측 끝보다 크지 않아야 함 (overflow 없음)
      expect(toggleBox.x + toggleBox.width).toBeLessThanOrEqual(parentBox.x + parentBox.width + 1);
    }
  });

  test("2주택 조정지역 — 취득세 8%", async ({ page }) => {
    await page.getByPlaceholder("예: 500,000,000").fill("500000000");
    await page.getByRole("button", { name: "2주택" }).click();
    // 조정대상지역 토글 ON
    await page.getByRole("button", { name: "조정대상지역" }).click();
    await page.locator('input[type="number"]').fill("84");
    await page.getByRole("button", { name: "계산하기" }).click();

    await expect(page.getByText("취득세율 8%", { exact: true })).toBeVisible();
    await expect(page.getByText("지방교육세 (0.4%)")).toBeVisible();
  });

  test("전용 85㎡ 초과 — 농어촌특별세 부과", async ({ page }) => {
    await page.getByPlaceholder("예: 500,000,000").fill("500000000");
    await page.getByRole("button", { name: "1주택" }).click();
    await page.locator('input[type="number"]').fill("90");
    await page.getByRole("button", { name: "계산하기" }).click();

    const ruralTaxRow = page.getByText(/농어촌특별세\s*\(0\.2%\)/).locator("..");
    await expect(ruralTaxRow).toContainText("0.2%");
    await expect(ruralTaxRow).toContainText("1,000,000원");
  });

  test("7억과 전용 100㎡ — 1.67%와 읍·면 비도시지역 예외", async ({ page }) => {
    await page.getByLabel("취득가액").fill("700000000");
    await page.getByLabel("전용면적").fill("100");
    await page.getByRole("checkbox", { name: /비도시지역/ }).check();
    await page.getByRole("button", { name: "계산하기" }).click();
    await expect(page.getByText("취득세율 1.67%")).toBeVisible();
    await expect(page.getByText("11,690,000원", { exact: true })).toBeVisible();
    await expect(page.getByText("(면적 요건 비과세)")).toBeVisible();
    await page.getByRole("button", { name: "4주택 이상" }).click();
    await expect(page.getByText("감면 전 예상 합계")).not.toBeVisible();
    await page.getByRole("button", { name: "계산하기" }).click();
    await expect(page.getByText("취득세율 12%")).toBeVisible();
  });
});
