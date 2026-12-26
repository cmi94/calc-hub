import { describe, it, expect } from "vitest";
import { calculateUnemploymentBenefit, DAILY_BENEFIT_MAX } from "@/lib/calculators/unemploymentBenefit";

describe("calculateUnemploymentBenefit", () => {
  it("구직급여일액 = 평균임금 × 60% (하한·상한 사이 구간)", () => {
    // 112,000 × 60% = 67,200
    const result = calculateUnemploymentBenefit({
      averageDailyWage: 112_000,
      ageGroup: "under50",
      insurancePeriod: "1to3",
    });
    expect(result.dailyBenefit).toBe(67_200);
  });

  it("상한 초과 시 68,100원으로 제한", () => {
    expect(DAILY_BENEFIT_MAX).toBe(68_100);
    const result = calculateUnemploymentBenefit({
      averageDailyWage: 200_000, // 60% = 120,000 → 상한 적용
      ageGroup: "under50",
      insurancePeriod: "1to3",
    });
    expect(result.dailyBenefit).toBe(DAILY_BENEFIT_MAX);
  });

  it("50세 미만, 피보험 1~3년 → 150일", () => {
    const result = calculateUnemploymentBenefit({
      averageDailyWage: 80_000,
      ageGroup: "under50",
      insurancePeriod: "1to3",
    });
    expect(result.benefitDays).toBe(150);
  });

  it("50세 이상, 피보험 10년 이상 → 270일", () => {
    const result = calculateUnemploymentBenefit({
      averageDailyWage: 80_000,
      ageGroup: "50above",
      insurancePeriod: "10above",
    });
    expect(result.benefitDays).toBe(270);
  });

  it("50세 미만, 피보험 1년 미만 → 120일", () => {
    const result = calculateUnemploymentBenefit({
      averageDailyWage: 80_000,
      ageGroup: "under50",
      insurancePeriod: "under1year",
    });
    expect(result.benefitDays).toBe(120);
  });

  it("총 수급액 = 구직급여일액 × 소정급여일수", () => {
    const result = calculateUnemploymentBenefit({
      averageDailyWage: 80_000,
      ageGroup: "under50",
      insurancePeriod: "3to5",
    });
    expect(result.totalBenefit).toBe(result.dailyBenefit * result.benefitDays);
  });
});

it("이직확인서상 1~8시간별 하한과 통상임금을 반영한다", () => {
  const input = { averageDailyWage: 8_000, ageGroup: "under50", insurancePeriod: "under1year" } as const;
  for (let n = 1; n <= 8; n++)
    expect(calculateUnemploymentBenefit({ ...input, dailyHours: n }).dailyBenefit).toBe(8_256 * n);
  expect(calculateUnemploymentBenefit({ ...input, ordinaryDailyWage: 115_000 }).dailyBenefit).toBe(68_100);
  expect(() => calculateUnemploymentBenefit({ ...input, averageDailyWage: 0 })).toThrow(RangeError);
  expect(() => calculateUnemploymentBenefit({ ...input, dailyHours: 9 })).toThrow(RangeError);
});
