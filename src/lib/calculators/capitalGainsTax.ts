import { progressiveIncomeTax } from "./incomeTax";

// 양도소득세 계산기 (주택)
// 소득세법 제94조 (양도소득의 범위), 제95조 (양도차익), 제96조 (취득가액)
// 제104조 (세율), 제95조 (장기보유특별공제)
// 출처: 국세청 https://www.nts.go.kr
//       소득세법 https://www.law.go.kr/법령/소득세법

export type HouseCount =
  | "one" // 1주택
  | "two" // 2주택
  | "three"; // 3주택 이상

export type CapitalGainsTaxInput = {
  transferPrice: number; // 양도가액 (원)
  acquisitionPrice: number; // 취득가액 (원)
  necessaryExpenses: number; // 필요경비 (등기비용, 중개수수료 등)
  holdingYears: number; // 보유기간 (년)
  residenceYears: number; // 거주기간 (년, 1세대 1주택 비과세 및 공제 적용 시)
  houseCount: HouseCount; // 보유 주택수
  surchargeExempt?: boolean; // 중과 배제에 해당할 때만
  isAdjustedArea: boolean; // 조정대상지역 여부
};

export type CapitalGainsTaxResult = {
  transferPrice: number;
  acquisitionPrice: number;
  necessaryExpenses: number;
  overallGain: number;
  capitalGain: number; // 양도차익 (양도가 - 취득가 - 경비)
  longTermDeduction: number; // 장기보유특별공제액
  longTermDeductionRate: number;
  basicDeduction: number;
  taxableIncome: number;
  taxRate: number;
  calculatedTax: number;
  localIncomeTax: number;
  totalTax: number;
  isExempt: boolean;
  exemptReason?: string;
  warning?: string;
};

// 국내 등기 주택 1건, 연간 기본공제 미사용 가정.
export function calculateCapitalGainsTax(input: CapitalGainsTaxInput): CapitalGainsTaxResult {
  const {
    transferPrice,
    acquisitionPrice,
    necessaryExpenses,
    holdingYears,
    residenceYears,
    houseCount,
    isAdjustedArea,
    surchargeExempt,
  } = input;
  const overallGain = Math.max(0, transferPrice - acquisitionPrice - necessaryExpenses);
  const single = houseCount === "one";
  const held = Math.floor(holdingYears);
  const lived = Math.min(held, Math.floor(residenceYears));
  const eligible = single && held >= 2 && (!isAdjustedArea || lived >= 2);
  const isExempt = eligible && transferPrice <= 1_200_000_000;
  const highPrice = eligible && !isExempt;
  const capitalGain = highPrice
    ? Math.floor((overallGain * (transferPrice - 1_200_000_000)) / transferPrice)
    : overallGain;
  const extra = !single && isAdjustedArea && !surchargeExempt ? (houseCount === "two" ? 20 : 30) : 0;
  const deductionPercent =
    isExempt || held < 3 || extra
      ? 0
      : highPrice && lived >= 2
        ? 4 * (Math.min(held, 10) + Math.min(lived, 10))
        : 2 * Math.min(held, 15);
  const longTermDeduction = Math.floor((capitalGain * deductionPercent) / 100);
  const basicDeduction = isExempt ? 0 : Math.min(2_500_000, capitalGain - longTermDeduction);
  const taxableIncome = isExempt ? 0 : capitalGain - longTermDeduction - basicDeduction;
  const progressive = progressiveIncomeTax(taxableIncome, extra);
  const shortRate = held < 1 ? 70 : held < 2 ? 60 : 0;
  const shortTax = Math.floor((taxableIncome * shortRate) / 100);
  const calculatedTax = Math.max(progressive.tax, shortTax);
  const taxRate = shortTax > progressive.tax ? shortRate / 100 : progressive.rate;
  const localIncomeTax = Math.floor(calculatedTax / 10);
  const warning = highPrice
    ? "12억 초과 고가주택입니다. 전체 차익 중 양도가액의 12억원 초과 비율만 과세해요."
    : extra
      ? "다주택 중과 대상입니다. 누진세율에 " +
        extra +
        "%p를 더하고 장기보유특별공제를 제외했어요." +
        (shortRate ? " 단기세액과 비교해 큰 쪽을 적용했어요." : "")
      : !single && isAdjustedArea && surchargeExempt
        ? "중과 배제 요건을 충족한다고 가정했어요."
        : undefined;
  return {
    transferPrice,
    acquisitionPrice,
    necessaryExpenses,
    overallGain,
    capitalGain,
    longTermDeduction,
    longTermDeductionRate: deductionPercent / 100,
    basicDeduction,
    taxableIncome,
    taxRate,
    calculatedTax,
    localIncomeTax,
    totalTax: calculatedTax + localIncomeTax,
    isExempt,
    exemptReason: isExempt
      ? "보유·거주 요건과 12억원 기준을 충족하는 1세대 1주택으로 계산했어요."
      : undefined,
    warning,
  };
}
