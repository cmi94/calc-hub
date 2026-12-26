// 증여세 계산기
// 출처: 상속세 및 증여세법 제26조 (세율), 제53조 (증여재산공제)
//       https://www.law.go.kr/법령/상속세및증여세법

export type DonorRelation =
  | "spouse" // 배우자
  | "lineal-ascend" // 직계존속 (부모·조부모 등)
  | "lineal-descend" // 직계비속 (자녀·손자 등)
  | "other-relative" // 기타 친족 (형제자매, 4촌 이내 혈족·3촌 이내 인척 등)
  | "other"; // 타인

export type GiftTaxInput = {
  giftAmount: number; // 증여금액 (원)
  relation: DonorRelation;
  isMinor: boolean; // 받는 사람의 미성년 여부
  otherUsedDeduction?: number; // 같은 공제 그룹의 다른 증여자에게서 쓴 공제
  priorGifts?: number; // 10년 이내 동일인으로부터 이전 증여액 (합산 과세)
};

export type GiftTaxResult = {
  giftAmount: number;
  deduction: number; // 증여재산공제
  combinedTaxable: number;
  priorTax: number;
  taxableAmount: number; // 과세표준
  taxBeforeCredit: number; // 산출세액
  taxCredit: number; // 신고세액공제 (3%)
  finalTax: number; // 최종 납부 세액
  effectiveRate: number; // 실효세율
};

/**
 * 증여재산공제 한도 (10년 합산)
 * 배우자: 6억, 직계존속으로부터 받으면 5천만 (수증자 미성년 시 2천만)
 * 직계비속으로부터 받으면 5천만
 * 기타 친족: 1천만, 타인: 0
 */
function getDeduction(relation: DonorRelation, isMinor: boolean): number {
  switch (relation) {
    case "spouse":
      return 600_000_000;
    case "lineal-ascend":
      return isMinor ? 20_000_000 : 50_000_000;
    case "lineal-descend":
      return 50_000_000;
    case "other-relative":
      return 10_000_000;
    case "other":
      return 0;
  }
}

/**
 * 증여세 누진세율 (상속세 및 증여세법 제26조)
 * 과세표준          세율   누진공제
 * ~1억              10%   0
 * ~5억              20%   1,000만
 * ~10억             30%   6,000만
 * ~30억             40%   1억6,000만
 * 30억 초과         50%   4억6,000만
 */
function calculateProgressiveTax(taxable: number): number {
  if (taxable < 500_000) return 0;
  if (taxable <= 100_000_000) return Math.floor(taxable * 0.1);
  if (taxable <= 500_000_000) return Math.floor(taxable * 0.2 - 10_000_000);
  if (taxable <= 1_000_000_000) return Math.floor(taxable * 0.3 - 60_000_000);
  if (taxable <= 3_000_000_000) return Math.floor(taxable * 0.4 - 160_000_000);
  return Math.floor(taxable * 0.5 - 460_000_000);
}

export function calculateGiftTax(input: GiftTaxInput): GiftTaxResult {
  const { giftAmount, relation, isMinor, priorGifts = 0 } = input;

  const deductionLimit = Math.max(0, getDeduction(relation, isMinor) - (input.otherUsedDeduction ?? 0));

  // 과거 동일인 증여가 1천만원 미만이어도 사용한 공제액은 한도에서 뺀다.
  const usedDeduction = Math.min(priorGifts, deductionLimit);
  const deduction = Math.min(giftAmount, deductionLimit - usedDeduction);
  const currentTaxable = giftAmount - deduction;
  const priorTaxable = priorGifts >= 10_000_000 ? priorGifts - usedDeduction : 0;
  const taxableAmount = currentTaxable + priorTaxable;
  const totalTax = calculateProgressiveTax(taxableAmount);
  const priorTax = calculateProgressiveTax(priorTaxable);
  const taxBeforeCredit = Math.max(totalTax - priorTax, 0);

  // 신고세액공제 3% (기한 내 신고 시)
  const taxCredit = Math.floor(taxBeforeCredit * 0.03);
  const finalTax = taxBeforeCredit - taxCredit;

  const effectiveRate = giftAmount > 0 ? finalTax / giftAmount : 0;

  return {
    giftAmount,
    deduction,
    taxableAmount: currentTaxable,
    combinedTaxable: taxableAmount,
    priorTax,
    taxBeforeCredit,
    taxCredit,
    finalTax,
    effectiveRate,
  };
}
