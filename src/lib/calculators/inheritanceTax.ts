// 상속세 계산기
// 상속세 및 증여세법 제18조 (기초공제), 제19조 (배우자공제), 제20조 (인적공제)
// 제21조 (일괄공제), 제26조 (세율)
// 출처: 국세청 https://www.nts.go.kr
//       상속세및증여세법 https://www.law.go.kr/법령/상속세및증여세법

export type InheritanceTaxInput = {
  totalAssets: number; // 상속 재산 총액 (원)
  debts: number; // 채무·공과금 등 공제액. funeralExpenses 생략 시 장례비 공제까지 포함한 금액.
  funeralExpenses?: number; // 실제 일반 장례비 (봉안시설 별도)
  hasSpouse: boolean; // 배우자 상속 여부
  spouseInheritance: number; // 배우자 실제 상속액 (0 = 없음)
  spouseOnly?: boolean; // 배우자 단독상속
  childrenCount: number; // 자녀 수
  // 기타 인적공제 (미성년자, 장애인, 연로자 등 별도 입력 생략 — 간편 계산)
};

export type InheritanceTaxResult = {
  totalAssets: number;
  debts: number;
  funeralDeduction: number;
  netAssets: number; // 순재산 (총재산 - 채무)
  basicDeduction: number; // 기초공제 (2억)
  personalDeduction: number; // 인적공제 합계
  spouseLimit: number;
  spouseDeduction: number; // 배우자공제
  lumpSumDeduction: number; // 일괄공제 (5억)
  appliedDeduction: number; // 실제 적용 공제 (일괄 vs 개별 중 큰 것)
  taxableBase: number; // 과세표준
  taxRate: number; // 적용 최고 세율
  calculatedTax: number; // 산출세액
  discountCredit: number; // 신고세액공제 (3%)
  totalTax: number; // 납부세액
};

// 누진세율 (상속세및증여세법 제26조)
function calcProgressiveTax(taxableBase: number): { tax: number; rate: number } {
  if (taxableBase < 500_000) return { tax: 0, rate: 0 };
  if (taxableBase <= 100_000_000) return { tax: Math.floor(taxableBase * 0.1), rate: 0.1 };
  if (taxableBase <= 500_000_000)
    return { tax: Math.floor(10_000_000 + (taxableBase - 100_000_000) * 0.2), rate: 0.2 };
  if (taxableBase <= 1_000_000_000)
    return { tax: Math.floor(90_000_000 + (taxableBase - 500_000_000) * 0.3), rate: 0.3 };
  if (taxableBase <= 3_000_000_000)
    return { tax: Math.floor(240_000_000 + (taxableBase - 1_000_000_000) * 0.4), rate: 0.4 };
  return { tax: Math.floor(1_040_000_000 + (taxableBase - 3_000_000_000) * 0.5), rate: 0.5 };
}

export function calculateInheritanceTax(input: InheritanceTaxInput): InheritanceTaxResult {
  const { totalAssets, debts, hasSpouse, spouseInheritance, childrenCount } = input;

  const funeralDeduction =
    input.funeralExpenses === undefined
      ? 0
      : Math.min(10_000_000, Math.max(5_000_000, input.funeralExpenses));
  const netAssets = Math.max(0, totalAssets - debts - funeralDeduction);

  // 기초공제: 2억 (상속세및증여세법 제18조)
  const basicDeduction = 200_000_000;

  // 인적공제 (상속세및증여세법 제20조)
  // 자녀 1인당 5,000만원
  const childDeduction = childrenCount * 50_000_000;
  const personalDeduction = childDeduction;

  // 피상속인의 자녀와 배우자만 공동상속하고, 사전증여·유증이 없는 경우의 한도.
  // 상속세및증여세법 제19조, 민법 제1009조.
  const spouseLimit = hasSpouse
    ? Math.min(3_000_000_000, Math.floor((netAssets * 3) / (3 + 2 * childrenCount)))
    : 0;
  const spouseOnly = hasSpouse && (input.spouseOnly ?? childrenCount === 0);
  const spouseDeduction = hasSpouse
    ? Math.max(500_000_000, Math.min(spouseOnly ? netAssets : spouseInheritance, spouseLimit))
    : 0;
  const lumpSumDeduction = spouseOnly ? 0 : 500_000_000;
  const individualTotal = basicDeduction + personalDeduction;

  // 실제 적용: 일괄공제(5억) vs 개별공제 합계 중 큰 것
  const appliedDeduction = Math.min(netAssets, Math.max(lumpSumDeduction, individualTotal) + spouseDeduction);

  const taxableBase = Math.max(0, netAssets - appliedDeduction);

  const { tax: calculatedTax, rate: taxRate } = calcProgressiveTax(taxableBase);

  // 신고세액공제: 3% (법정 신고기한 내 신고 시)
  const discountCredit = Math.floor(calculatedTax * 0.03);
  const totalTax = Math.max(0, calculatedTax - discountCredit);

  return {
    totalAssets,
    debts,
    funeralDeduction,
    netAssets,
    basicDeduction,
    personalDeduction,
    spouseDeduction,
    spouseLimit,
    lumpSumDeduction,
    appliedDeduction,
    taxableBase,
    taxRate,
    calculatedTax,
    discountCredit,
    totalTax,
  };
}
