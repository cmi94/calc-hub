import { describe, it, expect } from "vitest";
import { progressiveIncomeTax } from "@/lib/calculators/incomeTax";
import { calculateSalary, employmentDeduction } from "@/lib/calculators/salary";

// 소득세법 제55조의 누적 산출세액과 초과분 세율을 독립적인 기댓값으로 사용한다.
// 마지막 세 값은 2026년 본인 1명 기준 과세표준이 해당 경계 전후 100원이 되는 세전 연봉이다.
it.each([
  [14_000_000, 840_000, 6, 15, 25_856_023, 25_856_141, 25_856_258],
  [50_000_000, 6_240_000, 15, 24, 71_819_094, 71_819_199, 71_819_305],
  [88_000_000, 15_360_000, 24, 35, 113_877_428, 113_877_530, 113_877_632],
  [150_000_000, 37_060_000, 35, 38, 180_520_979, 180_521_081, 180_521_183],
  [300_000_000, 94_060_000, 38, 40, 341_754_571, 341_754_795, 341_754_897],
  [500_000_000, 174_060_000, 40, 42, 552_645_360, 552_645_460, 552_645_560],
  [1_000_000_000, 384_060_000, 42, 45, 1_078_780_520, 1_078_780_620, 1_078_780_720],
])(
  "과세표준 %i원 전후의 산출세액과 연봉 계산기의 월 소득세가 이어진다",
  (base, tax, lower, upper, ...salaries) => {
    salaries.forEach((annualSalary, index) => {
      const taxableIncome = base + (index - 1) * 100;
      const calculated = [tax - lower, tax, tax + upper][index];
      expect(progressiveIncomeTax(taxableIncome).tax).toBe(calculated);
      const salary = calculateSalary({ annualSalary, dependents: 1 });
      expect(salary.taxableIncome).toBe(taxableIncome);
      const annualTax = calculated - salary.earnedTaxCredit - (salary.standard ? 130_000 : 0);
      expect(salary.incomeTax).toBe(Math.floor(annualTax / 120) * 10);
    });
  },
);

it("1억 2천만 원 연봉의 하반기 실수령액은 8,800만 원 초과분에만 35%를 적용한다", () => {
  const salary = calculateSalary({ annualSalary: 120_000_000, dependents: 1 });
  expect(salary.taxableIncome).toBe(93_695_580);
  expect(salary.incomeTax).toBe(1_404_450);
  expect(salary.monthlyNetSalary).toBe(7_645_350);
});

describe("calculateSalary", () => {
  it("연봉 3,000만원 — 기본 공제 항목이 모두 양수여야 한다", () => {
    const result = calculateSalary({ annualSalary: 30_000_000, dependents: 1 });
    expect(result.nationalPension).toBeGreaterThan(0);
    expect(result.healthInsurance).toBeGreaterThan(0);
    expect(result.longTermCare).toBeGreaterThan(0);
    expect(result.employmentInsurance).toBeGreaterThan(0);
    expect(result.monthlyNetSalary).toBeGreaterThan(0);
  });

  it("연봉 3,000만원 — 월 실수령액이 월급여보다 작아야 한다", () => {
    const result = calculateSalary({ annualSalary: 30_000_000, dependents: 1 });
    expect(result.monthlyNetSalary).toBeLessThan(result.monthlySalary);
  });

  it("연봉 3,000만원 — 총 공제액 = 월급여 - 월 실수령액", () => {
    const result = calculateSalary({ annualSalary: 30_000_000, dependents: 1 });
    expect(result.totalDeduction).toBe(result.monthlySalary - result.monthlyNetSalary);
  });

  it("연봉 5억 원이면 상반기와 하반기 국민연금 상한을 구분한다", () => {
    const result = calculateSalary({ annualSalary: 500_000_000, dependents: 1 });
    expect(result.nationalPension).toBe(313_020);
    const first = calculateSalary({ annualSalary: 500_000_000, dependents: 1, half: 1 });
    expect(first.nationalPension).toBe(302_570);
    expect(first.annualNetSalary).toBe(result.annualNetSalary);
    expect(first.annualNetSalary).toBe(500_000_000 - 6 * (first.totalDeduction + result.totalDeduction));
  });

  it("연봉이 높을수록 실수령액도 높아야 한다", () => {
    const low = calculateSalary({ annualSalary: 30_000_000, dependents: 1 });
    const high = calculateSalary({ annualSalary: 50_000_000, dependents: 1 });
    expect(high.monthlyNetSalary).toBeGreaterThan(low.monthlyNetSalary);
  });

  it("부양가족이 많을수록 소득세가 낮아야 한다", () => {
    const single = calculateSalary({ annualSalary: 40_000_000, dependents: 1 });
    const family = calculateSalary({ annualSalary: 40_000_000, dependents: 4 });
    expect(family.incomeTax).toBeLessThanOrEqual(single.incomeTax);
  });

  it("연봉 2,400만원일 때 월 실수령액이 0 초과여야 한다", () => {
    const result = calculateSalary({ annualSalary: 24_000_000, dependents: 1 });
    expect(result.monthlyNetSalary).toBeGreaterThan(0);
  });

  it("연간 실수령액 = 월 실수령액 × 12", () => {
    const result = calculateSalary({ annualSalary: 60_000_000, dependents: 1 });
    expect(result.annualNetSalary).toBe(result.monthlyNetSalary * 12);
  });
});

it("월 300만원 기준 보험료에 2026년 요율을 적용한다", () => {
  const r = calculateSalary({ annualSalary: 36_000_000, dependents: 1 });
  expect([r.nationalPension, r.healthInsurance, r.longTermCare, r.employmentInsurance]).toEqual([
    142_500, 107_850, 14_170, 27_000,
  ]);
  const exempt = calculateSalary({ annualSalary: 38_400_000, dependents: 1, monthlyExempt: 200_000 });
  expect(exempt.monthlyNetSalary).toBe(r.monthlyNetSalary + 200_000);
  expect(exempt.annualInsurance).toBe(r.annualInsurance);
});

it("근로소득공제 구간과 세액공제 한도를 나눠 적용한다", () => {
  expect([5, 15, 45, 100, 110, 400].map((m) => employmentDeduction(m * 1_000_000))).toEqual([
    3_500_000, 7_500_000, 12_000_000, 14_750_000, 14_950_000, 20_000_000,
  ]);
  expect(
    [70_100_000, 120_100_000, 130_000_000].map(
      (annualSalary) => calculateSalary({ annualSalary, dependents: 1 }).earnedTaxCredit,
    ),
  ).toEqual([610_000, 450_000, 200_000]);
});

it("상하한을 적용하고 잘못된 급여나 가족 수를 거부한다", () => {
  expect(calculateSalary({ annualSalary: 2_000_000_000, dependents: 1 }).healthInsurance).toBe(4_591_740);
  const low = calculateSalary({ annualSalary: 2_400_000, dependents: 1 });
  expect(low.nationalPension).toBe(19_470);
  expect(low.healthInsurance).toBe(10_080);
  expect(() => calculateSalary({ annualSalary: 36_000_000, dependents: 0 })).toThrow(RangeError);
  expect(() =>
    calculateSalary({ annualSalary: 36_000_000, dependents: 1, monthlyExempt: 3_000_000 }),
  ).toThrow(RangeError);
});
