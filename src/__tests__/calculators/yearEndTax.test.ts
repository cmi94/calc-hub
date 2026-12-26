import { describe, it, expect } from "vitest";
import { calculateYearEndTax, calcEmploymentIncomDeduction } from "@/lib/calculators/yearEndTax";

describe("calcEmploymentIncomDeduction", () => {
  it("500만 이하: 70%", () => {
    expect(calcEmploymentIncomDeduction(3_000_000)).toBe(2_100_000);
  });

  it("총급여 3000만 → 근로소득공제", () => {
    // 1500만초과~4500만: 750만 + (3000만-1500만)*15% = 750만 + 225만 = 975만
    expect(calcEmploymentIncomDeduction(30_000_000)).toBe(9_750_000);
  });

  it("총급여 5000만 → 공제 계산", () => {
    // 4500만 이하 구간: 750만 + (4500만-1500만)*15% = 750+450 = 1200만
    // 5000만: 1200만 + (5000만-4500만)*5% = 1200+25 = 1225만
    expect(calcEmploymentIncomDeduction(50_000_000)).toBe(12_250_000);
  });

  it("1억 초과분도 2% 추가하되 2천만 상한", () => {
    expect(calcEmploymentIncomDeduction(120_000_000)).toBe(15_150_000);
    expect(calcEmploymentIncomDeduction(1_000_000_000)).toBe(20_000_000);
  });
});

describe("calculateYearEndTax", () => {
  const baseInput = {
    totalSalary: 40_000_000,
    dependents: 1,
    dependentsUnder20: 0,
    nationalPensionPaid: 1_620_000,
    healthInsurancePaid: 1_418_000,
    employmentInsurancePaid: 324_000,
    creditCardUsage: 5_000_000,
    debitCardUsage: 3_000_000,
    medicalExpenses: 0,
    educationExpenses: 0,
    donationAmount: 0,
    alreadyWithheld: 500_000,
  };

  it("TC-18-1: 기본 계산 — refundOrAdditional 숫자 반환", () => {
    const result = calculateYearEndTax(baseInput);
    expect(typeof result.refundOrAdditional).toBe("number");
  });

  it("TC-18-2: 근로소득금액 = 총급여 - 근로소득공제", () => {
    const result = calculateYearEndTax(baseInput);
    expect(result.employmentIncome).toBe(result.totalSalary - result.employmentIncomeDeduction);
  });

  it("TC-18-3: 과세표준이 0 이상", () => {
    const result = calculateYearEndTax(baseInput);
    expect(result.taxableIncome).toBeGreaterThanOrEqual(0);
  });

  it("TC-18-4: 결정세액이 0 이상", () => {
    const result = calculateYearEndTax(baseInput);
    expect(result.determinedTax).toBeGreaterThanOrEqual(0);
  });

  it("TC-18-5: 기납부 > 결정세액이면 환급 (양수)", () => {
    const result = calculateYearEndTax({
      ...baseInput,
      alreadyWithheld: 10_000_000, // 많이 냄
    });
    expect(result.refundOrAdditional).toBeGreaterThan(0);
  });

  it("TC-18-6: 기납부 < 결정세액이면 추납 (음수)", () => {
    const result = calculateYearEndTax({
      ...baseInput,
      totalSalary: 200_000_000, // 고소득
      alreadyWithheld: 1_000, // 거의 안 냄
    });
    expect(result.refundOrAdditional).toBeLessThan(0);
  });

  it("TC-18-7: 의료비 3% 초과분 세액공제", () => {
    const result = calculateYearEndTax({
      ...baseInput,
      medicalExpenses: 5_000_000, // 총급여40M * 3% = 120만 → 380만 초과분 * 15%
    });
    expect(result.medicalCredit).toBeGreaterThan(0);
  });

  it("세액공제 대상이 아닌 어린 자녀도 카드 한도를 늘린다", () => {
    const r = calculateYearEndTax({
      ...baseInput,
      dependents: 3,
      dependentsUnder20: 1,
      cardChildren: 2,
      debitCardUsage: 30_000_000,
    });
    expect(r.childTaxCredit).toBe(250_000);
    expect(r.creditCardDeduction).toBe(4_000_000);
  });
  it("자녀 셋, 고소득자의 카드 상한과 급여별 세액공제", () => {
    const r = calculateYearEndTax({
      ...baseInput,
      totalSalary: 140_000_000,
      dependents: 4,
      dependentsUnder20: 3,
      creditCardUsage: 70_000_000,
    });
    expect(r.childTaxCredit).toBe(950_000);
    expect(r.creditCardDeduction).toBe(3_000_000);
    expect(r.taxCredit).toBe(200_000);
    expect(calculateYearEndTax({ ...baseInput, totalSalary: 70_100_000 }).taxCredit).toBe(610_000);
  });
  it("건강·고용보험 공제 대신 표준을 고를 때 국민연금은 유지", () => {
    const r = calculateYearEndTax({
      ...baseInput,
      healthInsurancePaid: 10_000,
      employmentInsurancePaid: 10_000,
    });
    expect(r.standardCredit).toBe(130_000);
    expect(r.socialInsuranceDeduction).toBe(baseInput.nationalPensionPaid);
  });
  it("의료비 3% 한 번, 일반 의료비 700만 한도, 기부금 1천만 초과분 30%", () => {
    const r = calculateYearEndTax({
      ...baseInput,
      totalSalary: 100_000_000,
      medicalExpenses: 12_000_000,
      unlimitedMedical: 1_000_000,
      donationAmount: 11_000_000,
    });
    expect(r.medicalCredit).toBe(1_200_000);
    expect(r.donationCredit).toBe(1_800_000);
    expect(r.standardCredit).toBe(0);
  });
});
