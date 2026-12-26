// 한 업종의 국내 사업소득, 본인 기본공제와 일반 표준세액공제만 적용.
export type ExpenseType = "simple" | "standard" | "actual";
export type IncomeTaxInput = { annualIncome: number } & (
  | { expenseType: "actual"; actualExpense: number }
  | { expenseType: "simple"; simplePercent: number }
  | {
      expenseType: "standard";
      simplePercent: number;
      standardPercent: number;
      actualExpense: number;
      doubleEntry: boolean;
    }
);

// 소득세법 제55조. 세율(%)과 누진공제액(원).
const brackets = [
  [14_000_000, 6, 0],
  [50_000_000, 15, 1_260_000],
  [88_000_000, 24, 5_760_000],
  [150_000_000, 35, 15_440_000],
  [300_000_000, 38, 19_940_000],
  [500_000_000, 40, 25_940_000],
  [1_000_000_000, 42, 35_940_000],
  [Infinity, 45, 65_940_000],
] as const;
export function progressiveIncomeTax(base: number, additionalPoints = 0) {
  if (base <= 0) return { tax: 0, rate: 0 };
  const [, percent, deduction] = brackets.find(([limit]) => base <= limit)!;
  const applied = percent + additionalPoints;
  return { tax: Math.floor((base * applied) / 100) - deduction, rate: applied / 100 };
}

export type IncomeTaxResult = ReturnType<typeof calculateIncomeTax>;
export function calculateIncomeTax(input: IncomeTaxInput) {
  const { annualIncome } = input;
  let estimatedExpense: number;
  let comparisonIncome: number | undefined;
  if (input.expenseType === "actual") estimatedExpense = input.actualExpense;
  else {
    // 소수 둘째 자리까지의 공시 비율을 정수로 바꿔 64.1% 등의 1원 오차를 피한다.
    const simple = Math.floor((annualIncome * Math.round(input.simplePercent * 100)) / 10000);
    if (input.expenseType === "simple") estimatedExpense = simple;
    else {
      // 소득세법 시행령 제143조 및 시행규칙 제67조. 매입비·임차료·인건비는 별도.
      const other = Math.floor(
        (annualIncome * Math.round(input.standardPercent * 100)) / (input.doubleEntry ? 20000 : 10000),
      );
      comparisonIncome = Math.floor(((annualIncome - simple) * (input.doubleEntry ? 34 : 28)) / 10);
      estimatedExpense = Math.max(input.actualExpense + other, annualIncome - comparisonIncome);
    }
  }
  const expense = Math.min(annualIncome, Math.max(0, estimatedExpense));
  const businessIncome = annualIncome - expense;
  const personalDeduction = Math.min(1_500_000, businessIncome);
  const taxableIncome = businessIncome - personalDeduction;
  const { tax: calculatedTax, rate: taxRate } = progressiveIncomeTax(taxableIncome);
  const standardCredit = Math.min(70_000, calculatedTax);
  const determinedTax = calculatedTax - standardCredit;
  const localIncomeTax = Math.floor(determinedTax / 10);
  return {
    annualIncome,
    expense,
    businessIncome,
    personalDeduction,
    taxableIncome,
    comparisonIncome,
    taxRate,
    calculatedTax,
    standardCredit,
    determinedTax,
    localIncomeTax,
    totalTax: determinedTax + localIncomeTax,
  };
}
