// 중고차 취득세 계산기
// 지방세법 제7조 (납세의무), 제12조 (세율)
// 출처: 행정안전부 https://www.mois.go.kr
//       지방세법 https://www.law.go.kr/법령/지방세법
// 과세표준은 납세자가 확인한 금액을 사용한다.

export type VehicleType =
  | "passenger"      // 비영업용 승용차
  | "van"            // 승합차
  | "truck"          // 화물차
  | "electric";      // 전기차 (취득세 감면)

export type UsedCarTaxInput = {
  price: number;          // 차량 시가표준액 또는 실거래가 (원)
  vehicleType: VehicleType;
};

export type UsedCarTaxResult = {
  taxBase: number;          // 과세표준
  acquisitionTax: number;   // 취득세
  localEduTax: number;      // 자동차 취득은 과세 제외
  totalTax: number;         // 총 납부세액
  taxRate: number;          // 적용 취득세율
};

// 취득세율 (지방세법 제12조)
// 비영업용 승용차: 7% (비경차)
// 승합·화물: 5%
// 전기차: 취득세 140만원 한도 감면 (지방세특례제한법 제66조)
const TAX_RATES: Record<VehicleType, number> = {
  passenger: 0.07,
  van: 0.05,
  truck: 0.05,
  electric: 0.07,
};

// 전기차 취득세 감면 한도 (지방세특례제한법 제66조, 2026년 말까지)
const ELECTRIC_TAX_DEDUCTION_LIMIT = 1_400_000;

export function calculateUsedCarTax(input: UsedCarTaxInput): UsedCarTaxResult {
  const { price, vehicleType } = input;
  if (!Number.isSafeInteger(price) || price <= 0 || price>Number.MAX_SAFE_INTEGER/7 ||
      !Object.hasOwn(TAX_RATES,vehicleType)) throw new RangeError("과세표준과 차종을 확인하세요.");
  const taxRate = TAX_RATES[vehicleType];

  const taxBase = price;
  let acquisitionTax = price<=500_000 ? 0 : Math.floor(taxBase * Math.round(taxRate*100) / 1000)*10;

  // 전기차 취득세 감면
  if (vehicleType === "electric") {
    acquisitionTax = Math.max(0, acquisitionTax - ELECTRIC_TAX_DEDUCTION_LIMIT);
  }

  const localEduTax = 0;
  const totalTax = acquisitionTax + localEduTax;

  return { taxBase, acquisitionTax, localEduTax, totalTax, taxRate };
}
