import { progressiveIncomeTax } from "./incomeTax";

// 연말정산 환급액 간편 계산기
// 소득세법 제47조 (근로소득공제), 제50조 (기본공제), 제55조 (세율), 제59조의4 (세액공제)
// 출처: 국세청 https://www.nts.go.kr
//       소득세법 https://www.law.go.kr/법령/소득세법

// ========== 근로소득공제 (소득세법 제47조) ==========
// 500만 이하: 70% | 1500만 이하: 350만 + 500만 초과분 × 40%
// 4500만 이하: 750만 + 1500만 초과분 × 15%
// 1억 이하: 1200만 + 4500만 초과분 × 5%
// 초과: 1475만 + 1억 초과분 × 2% (상한 2000만)
export function calcEmploymentIncomDeduction(totalSalary: number): number {
  let deduction: number;
  if (totalSalary <= 5_000_000) {
    deduction = totalSalary * 0.7;
  } else if (totalSalary <= 15_000_000) {
    deduction = 3_500_000 + (totalSalary - 5_000_000) * 0.4;
  } else if (totalSalary <= 45_000_000) {
    deduction = 7_500_000 + (totalSalary - 15_000_000) * 0.15;
  } else if (totalSalary <= 100_000_000) {
    deduction = 12_000_000 + (totalSalary - 45_000_000) * 0.05;
  } else {
    deduction = 14_750_000 + (totalSalary - 100_000_000) / 50;
  }
  // 상한 2,000만원
  return Math.min(Math.floor(deduction), 20_000_000);
}

export type YearEndTaxInput = {
  totalSalary: number; // 총급여액 (원)
  dependents: number; // 부양가족수 (본인 포함, 최소 1)
  dependentsUnder20: number; // 자녀세액공제 대상 인원 (연령·부양 요건 확인)
  cardChildren?: number; // 카드 한도에 반영되는 기본공제 대상 자녀 등
  nationalPensionPaid: number; // 납부 국민연금 (원)
  healthInsurancePaid: number; // 납부 건강보험료 (원)
  employmentInsurancePaid: number; // 납부 고용보험료 (원)
  creditCardUsage: number; // 신용카드 사용액 (원)
  debitCardUsage: number; // 체크카드·현금영수증 사용액 (원)
  medicalExpenses: number; // 일반 부양가족 의료비 (원)
  unlimitedMedical?: number; // 본인 등 한도 없는 15% 대상
  educationExpenses: number; // 교육비 지출액 (원)
  donationAmount: number; // 기부금 (원)
  alreadyWithheld: number; // 기납부(원천징수) 세액 (원)
};

export type YearEndTaxResult = ReturnType<typeof calculateYearEndTax>;

// 소득세법 제59조. 7천만원과 1억 2천만원 경계 직후에도 점진적으로 감소한다.
function calcEmploymentTaxCredit(tax: number, salary: number) {
  const credit = tax <= 1_300_000 ? (tax * 55) / 100 : 715_000 + ((tax - 1_300_000) * 30) / 100;
  const cap =
    salary <= 33_000_000
      ? 740_000
      : salary <= 70_000_000
        ? Math.max(660_000, 740_000 - (salary - 33_000_000) / 125)
        : salary <= 120_000_000
          ? Math.max(500_000, 660_000 - (salary - 70_000_000) / 2)
          : Math.max(200_000, 500_000 - (salary - 120_000_000) / 2);
  return Math.floor(Math.min(credit, cap));
}

export function calculateYearEndTax(input: YearEndTaxInput) {
  const {
    totalSalary,
    dependents,
    dependentsUnder20: children,
    nationalPensionPaid,
    healthInsurancePaid,
    employmentInsurancePaid,
    creditCardUsage,
    debitCardUsage,
    medicalExpenses,
    unlimitedMedical = 0,
    educationExpenses,
    donationAmount,
    alreadyWithheld,
  } = input;
  const employmentIncomeDeduction = calcEmploymentIncomDeduction(totalSalary);
  const employmentIncome = totalSalary - employmentIncomeDeduction;
  const personalDeductionTotal = dependents * 1_500_000;
  const childTaxCredit = children < 2 ? children * 250_000 : 550_000 + (children - 2) * 400_000;

  // 일반 사용분만. 최저사용액은 공제율이 낮은 신용카드 사용액부터 차감한다.
  const cardThreshold = Math.floor(totalSalary / 4);
  const creditExcess = Math.max(0, creditCardUsage - cardThreshold);
  const debitExcess = Math.max(0, debitCardUsage - Math.max(0, cardThreshold - creditCardUsage));
  const cardChildren = Math.min(input.cardChildren ?? children, 2);
  const cardLimit =
    totalSalary <= 70_000_000 ? 3_000_000 + 500_000 * cardChildren : 2_500_000 + 250_000 * cardChildren;
  const creditCardDeduction = Math.min(cardLimit, Math.floor((creditExcess * 15 + debitExcess * 30) / 100));

  const medicalThreshold = Math.floor((totalSalary * 3) / 100);
  const eligibleMedical =
    Math.min(7_000_000, Math.max(0, medicalExpenses - medicalThreshold)) +
    Math.max(0, unlimitedMedical - Math.max(0, medicalThreshold - medicalExpenses));

  // 소득세법 제59조의4. 표준세액공제를 적용할 때는 연금만 유지하고
  // 건강·고용보험료, 의료·교육·기부금 특별공제를 함께 적용하지 않는다.
  function estimate(standard: boolean) {
    const socialInsuranceDeduction =
      nationalPensionPaid + (standard ? 0 : healthInsurancePaid + employmentInsurancePaid);
    const taxableIncome = Math.max(
      0,
      employmentIncome - personalDeductionTotal - socialInsuranceDeduction - creditCardDeduction,
    );
    const calculatedTax = progressiveIncomeTax(taxableIncome).tax;
    const taxCredit = calcEmploymentTaxCredit(calculatedTax, totalSalary);
    const medicalCredit = standard ? 0 : Math.floor((eligibleMedical * 15) / 100);
    const educationCredit = standard ? 0 : Math.floor((educationExpenses * 15) / 100);
    const donationCredit = standard
      ? 0
      : Math.floor(
          (Math.min(10_000_000, donationAmount) * 15 + Math.max(0, donationAmount - 10_000_000) * 30) / 100,
        );
    const standardCredit = standard ? 130_000 : 0;
    const totalTaxCredit = Math.min(
      calculatedTax,
      taxCredit + childTaxCredit + medicalCredit + educationCredit + donationCredit + standardCredit,
    );
    const determinedTax = calculatedTax - totalTaxCredit;
    return {
      socialInsuranceDeduction,
      taxableIncome,
      calculatedTax,
      taxCredit,
      medicalCredit,
      educationCredit,
      donationCredit,
      standardCredit,
      totalTaxCredit,
      determinedTax,
    };
  }
  const special = estimate(false);
  const basic = estimate(true);
  const result = basic.determinedTax < special.determinedTax ? basic : special;
  const localIncomeTax = Math.floor(result.determinedTax / 10);
  const totalDetermined = result.determinedTax + localIncomeTax;
  return {
    totalSalary,
    employmentIncomeDeduction,
    employmentIncome,
    personalDeductionTotal,
    creditCardDeduction,
    cardThreshold,
    cardLimit,
    childTaxCredit,
    ...result,
    localIncomeTax,
    totalDetermined,
    alreadyWithheld,
    refundOrAdditional: alreadyWithheld - totalDetermined,
  };
}
