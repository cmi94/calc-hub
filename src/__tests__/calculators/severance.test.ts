import { describe, it, expect } from "vitest";
import { calculateSeverance, averageWagePeriod } from "@/lib/calculators/severance";

describe("calculateSeverance", () => {
  it("1년 미만 재직자는 퇴직금이 0이어야 한다", () => {
    const result = calculateSeverance({
      startDate: "2024-01-01",
      endDate: "2024-06-30", // 181일 — 1년 미만
      lastThreeMonthsPay: 9_000_000,
      lastThreeMonthsDays: 90,
    });
    expect(result.isEligible).toBe(false);
    expect(result.severancePay).toBe(0);
  });

  it("정확히 1년 재직 시 퇴직금이 지급되어야 한다", () => {
    const result = calculateSeverance({
      startDate: "2024-01-01",
      endDate: "2025-01-01",
      lastThreeMonthsPay: 9_000_000,
      lastThreeMonthsDays: 90,
    });
    expect(result.isEligible).toBe(true);
    expect(result.severancePay).toBeGreaterThan(0);
  });

  it("3년 재직, 월 300만원 기준 — 퇴직금이 약 900만원이어야 한다", () => {
    // 평균임금 = 9,000,000 / 90 = 100,000원/일
    // 퇴직금 = 100,000 × 30 × (1096 / 365) ≈ 9,008,219원
    const result = calculateSeverance({
      startDate: "2022-01-01",
      endDate: "2025-01-01",
      lastThreeMonthsPay: 9_000_000,
      lastThreeMonthsDays: 90,
    });
    expect(result.workDays).toBe(1096);
    expect(result.severancePay).toBe(9_008_219);
  });

  it("평균임금이 높을수록 퇴직금이 많아야 한다", () => {
    const low = calculateSeverance({
      startDate: "2022-01-01",
      endDate: "2024-12-31",
      lastThreeMonthsPay: 9_000_000,
      lastThreeMonthsDays: 90,
    });
    const high = calculateSeverance({
      startDate: "2022-01-01",
      endDate: "2024-12-31",
      lastThreeMonthsPay: 18_000_000,
      lastThreeMonthsDays: 90,
    });
    expect(high.severancePay).toBeGreaterThan(low.severancePay);
  });

  it("재직기간이 길수록 퇴직금이 많아야 한다", () => {
    const short = calculateSeverance({
      startDate: "2023-01-01",
      endDate: "2024-12-31",
      lastThreeMonthsPay: 9_000_000,
      lastThreeMonthsDays: 90,
    });
    const long = calculateSeverance({
      startDate: "2020-01-01",
      endDate: "2024-12-31",
      lastThreeMonthsPay: 9_000_000,
      lastThreeMonthsDays: 90,
    });
    expect(long.severancePay).toBeGreaterThan(short.severancePay);
  });
});

it("퇴직 당일은 빼고 윤년을 포함한 실제 달력으로 한 해 여부를 판단한다", () => {
  const input = { startDate: "2024-01-01", endDate: "2024-12-31", lastThreeMonthsPay: 9_000_000 };
  const early = calculateSeverance(input);
  expect(early.workDays).toBe(365);
  expect(early.isEligible).toBe(false);
  const full = { ...input, endDate: "2025-01-01" };
  expect(calculateSeverance(full).workDays).toBe(366);
  expect(calculateSeverance(full).isEligible).toBe(true);
  expect(calculateSeverance({ ...full, weeklyHours: 14.5 }).severancePay).toBe(0);
  expect(calculateSeverance({ ...full, weeklyHours: 15 }).isEligible).toBe(true);
  expect(averageWagePeriod("2026-01-01")).toEqual({ from: "2025-10-01", through: "2025-12-31", days: 92 });
  expect(averageWagePeriod("2024-04-01")?.days).toBe(91);
  expect(averageWagePeriod("2025-04-01")?.days).toBe(90);
  expect(averageWagePeriod("2025-05-01")?.days).toBe(89);
});

it("일급을 먼저 버리지 않고 연간 수당 3/12와 통상임금을 적용한다", () => {
  const input = {
    startDate: "2025-01-01",
    endDate: "2026-01-01",
    lastThreeMonthsPay: 9_000_000,
    annualBonus: 1_200_000,
    annualLeavePay: 300_000,
  };
  const result = calculateSeverance(input);
  expect(result.additions).toBe(375_000);
  expect(result.severancePay).toBe(Math.floor((9_375_000 * 30) / 92));
  expect(calculateSeverance({ ...input, ordinaryDailyWage: 110_000 }).severancePay).toBe(3_300_000);
  expect(() => calculateSeverance({ ...input, endDate: "2026-02-29" })).toThrow(RangeError);
  expect(() => calculateSeverance({ ...input, lastThreeMonthsDays: 0 })).toThrow(RangeError);
});
