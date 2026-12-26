import { progressiveIncomeTax } from "./incomeTax";

// 2026년 내내 같은 급여를 받는 직장가입자의 연간 세액 추정. 근거는 docs/calculators/labor.md.
export type SalaryInput = {
  annualSalary: number;
  dependents: number; // 본인 포함 기본공제 인원
  monthlyExempt?: number; // 연봉에 포함된 비과세액 중 보험 보수에서도 빠지는 금액
  half?: 1 | 2;
};

const cut10 = (value: number) => Math.floor(value / 10) * 10;

function insurance(base: number, half: 1 | 2) {
  const [min, max] = half === 1 ? [400_000, 6_370_000] : [410_000, 6_590_000];
  const pensionBase = Math.min(max, Math.max(min, Math.floor(base / 1000) * 1000));
  const nationalPension = cut10((pensionBase * 475) / 10_000);
  const healthInsurance = cut10(Math.min(4_591_740, Math.max(10_080, (base * 719) / 20_000)));
  const longTermCare = cut10((healthInsurance * 9448) / 71900);
  const employmentInsurance = cut10((base * 9) / 1000);
  return {
    nationalPension,
    healthInsurance,
    longTermCare,
    employmentInsurance,
    premiums: nationalPension + healthInsurance + longTermCare + employmentInsurance,
  };
}

export function employmentDeduction(gross: number) {
  if (gross <= 5_000_000) return Math.floor((gross * 70) / 100);
  if (gross <= 15_000_000) return 3_500_000 + Math.floor(((gross - 5_000_000) * 40) / 100);
  if (gross <= 45_000_000) return 7_500_000 + Math.floor(((gross - 15_000_000) * 15) / 100);
  if (gross <= 100_000_000) return 12_000_000 + Math.floor(((gross - 45_000_000) * 5) / 100);
  return Math.min(20_000_000, 14_750_000 + Math.floor(((gross - 100_000_000) * 2) / 100));
}

function estimatedTax(base: number, gross: number, standard: boolean) {
  const taxableIncome = Math.max(0, base);
  const calculated = progressiveIncomeTax(taxableIncome).tax;
  const credit =
    calculated <= 1_300_000 ? (calculated * 55) / 100 : 715_000 + ((calculated - 1_300_000) * 30) / 100;
  const limit =
    gross <= 33_000_000
      ? 740_000
      : gross <= 70_000_000
        ? Math.max(660_000, 740_000 - ((gross - 33_000_000) * 8) / 1000)
        : gross <= 120_000_000
          ? Math.max(500_000, 660_000 - (gross - 70_000_000) / 2)
          : Math.max(200_000, 500_000 - (gross - 120_000_000) / 2);
  const earnedTaxCredit = Math.floor(Math.min(limit, credit));
  const annualTax = Math.max(0, calculated - earnedTaxCredit - (standard ? 130_000 : 0));
  return { taxableIncome, annualTax, earnedTaxCredit, standard };
}

export function calculateSalary(input: SalaryInput) {
  const { annualSalary, dependents, monthlyExempt = 0, half = 2 } = input;
  if (!Number.isSafeInteger(annualSalary) || annualSalary < 1_000_000 || annualSalary > 1_000_000_000_000)
    throw new RangeError("세전 연봉을 100만~1조 원 사이의 정수로 입력하세요.");
  if (!Number.isSafeInteger(dependents) || dependents < 1 || dependents > 100)
    throw new RangeError("기본공제 인원은 본인을 포함해 1~100명으로 입력하세요.");
  const monthlySalary = Math.floor(annualSalary / 12);
  if (!Number.isSafeInteger(monthlyExempt) || monthlyExempt < 0 || monthlyExempt >= monthlySalary)
    throw new RangeError("비과세액은 월 급여보다 작은 0원 이상의 정수로 입력하세요.");
  if (half !== 1 && half !== 2) throw new RangeError("2026년 상반기 또는 하반기를 선택하세요.");
  const monthlyBase = monthlySalary - monthlyExempt;
  const first = insurance(monthlyBase, 1),
    second = insurance(monthlyBase, 2);
  const current = half === 1 ? first : second;
  const annualInsurance = (first.premiums + second.premiums) * 6;
  const annualPension = (first.nationalPension + second.nationalPension) * 6;
  const gross = annualSalary - monthlyExempt * 12;
  const earnedIncomeDeduction = employmentDeduction(gross);
  const base = gross - earnedIncomeDeduction - dependents * 1_500_000;
  // 국민연금 공제는 공통. 다른 보험료 특별소득공제와 표준세액공제를 중복 적용하지 않는다.
  const special = estimatedTax(base - annualInsurance, gross, false);
  const standard = estimatedTax(base - annualPension, gross, true);
  const tax = special.annualTax <= standard.annualTax ? special : standard;
  const incomeTax = cut10(tax.annualTax / 12);
  const localIncomeTax = cut10(incomeTax / 10);
  const totalDeduction = current.premiums + incomeTax + localIncomeTax;
  const monthlyNetSalary = monthlySalary - totalDeduction;
  const annualNetSalary = annualSalary - annualInsurance - (incomeTax + localIncomeTax) * 12;
  return {
    annualSalary,
    monthlySalary,
    ...current,
    incomeTax,
    localIncomeTax,
    totalDeduction,
    monthlyNetSalary,
    annualNetSalary,
    half,
    monthlyExempt,
    earnedIncomeDeduction,
    taxableIncome: tax.taxableIncome,
    earnedTaxCredit: tax.earnedTaxCredit,
    standard: tax.standard,
    annualInsurance,
  };
}

export type SalaryResult = ReturnType<typeof calculateSalary>;
