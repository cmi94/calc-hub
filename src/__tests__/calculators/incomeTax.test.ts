import { describe, it, expect } from "vitest";
import { calculateIncomeTax } from "@/lib/calculators/incomeTax";

describe("calculateIncomeTax", () => {
  it("단순경비율 적용 시 필요경비 = 소득 × 64.1%", () => {
    const result = calculateIncomeTax({
      annualIncome: 30_000_000,
      expenseType: "simple",
      simplePercent: 64.1,
    });
    expect(result.expense).toBe(Math.floor(30_000_000 * 0.641));
  });

  it("기준경비율 적용 시 주요경비와 기준경비율을 합산", () => {
    const result = calculateIncomeTax({
      annualIncome: 30_000_000,
      expenseType: "standard",
      simplePercent: 50,
      standardPercent: 15.7,
      actualExpense: 1_000_000,
      doubleEntry: false,
    });
    expect(result.expense).toBe(Math.floor(30_000_000 * 0.157 + 1_000_000));
  });

  it("실제 경비 직접 입력 시 해당 금액 반영", () => {
    const result = calculateIncomeTax({
      annualIncome: 30_000_000,
      expenseType: "actual",
      actualExpense: 10_000_000,
    });
    expect(result.expense).toBe(10_000_000);
  });

  it("총 세금 = 소득세 + 지방소득세", () => {
    const result = calculateIncomeTax({
      annualIncome: 50_000_000,
      expenseType: "simple",
      simplePercent: 64.1,
    });
    expect(result.totalTax).toBe(result.determinedTax + result.localIncomeTax);
  });

  it("지방소득세 = 소득세 × 10%", () => {
    const result = calculateIncomeTax({
      annualIncome: 50_000_000,
      expenseType: "simple",
      simplePercent: 64.1,
    });
    expect(result.localIncomeTax).toBe(Math.floor(result.determinedTax * 0.1));
  });

  it("소득이 높을수록 세금이 많다", () => {
    const low = calculateIncomeTax({ annualIncome: 30_000_000, expenseType: "simple", simplePercent: 64.1 });
    const high = calculateIncomeTax({ annualIncome: 80_000_000, expenseType: "simple", simplePercent: 64.1 });
    expect(high.totalTax).toBeGreaterThan(low.totalTax);
  });

  it("실제 경비가 소득을 초과하면 사업소득금액은 0", () => {
    const result = calculateIncomeTax({
      annualIncome: 10_000_000,
      expenseType: "actual",
      actualExpense: 20_000_000,
    });
    expect(result.businessIncome).toBe(0);
    expect(result.calculatedTax).toBe(0);
  });

  it("기준경비율 추계와 비교소득 중 작은 소득액", () => {
    const base = {
      expenseType: "standard",
      annualIncome: 100_000_000,
      standardPercent: 10,
      simplePercent: 80,
      actualExpense: 5_000_000,
    } as const;
    expect(calculateIncomeTax({ ...base, doubleEntry: false }).businessIncome).toBe(56_000_000);
    expect(calculateIncomeTax({ ...base, doubleEntry: true }).businessIncome).toBe(68_000_000);
    expect(calculateIncomeTax({ ...base, doubleEntry: true, actualExpense: 60_000_000 }).businessIncome).toBe(
      35_000_000,
    );
  });
  it("과세표준 1,400만 경계와 일반 표준세액공제", () => {
    const r = calculateIncomeTax({ annualIncome: 15_500_000, expenseType: "actual", actualExpense: 0 });
    expect(r.calculatedTax).toBe(840_000);
    expect(r.totalTax).toBe(847_000);
  });
});
