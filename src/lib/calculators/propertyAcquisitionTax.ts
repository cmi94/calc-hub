// 주택 유상 취득. 지방세법 제11조·제13조의2·제151조, 농어촌특별세법 제4조·제5조.
// "3plus"는 기존 입력과 호환하기 위한 세 번째 주택 코드다.
export type HouseCount = "1" | "2" | "3plus" | "4plus" | "corporate";
export type PropertyAcquisitionTaxInput = {
  propertyPrice: number;
  houseCount: HouseCount;
  isAdjusted: boolean;
  area: number;
  ruralArea?: boolean;
};
export type PropertyAcquisitionTaxResult = {
  propertyPrice: number;
  taxRate: number;
  acquisitionTax: number;
  localEducationTax: number;
  ruralSpecialTax: number;
  totalTax: number;
  educationRate: number;
  ruralRate: number;
};

// 지방세법 제11조. 세율(비율값)의 다섯째 자리에서 반올림한다. 7억원은 0.0167 = 1.67%.
function rateBasisPoints({ propertyPrice, houseCount, isAdjusted }: PropertyAcquisitionTaxInput) {
  if (houseCount === "corporate" || houseCount === "4plus") return 1200;
  if (houseCount === "3plus") return isAdjusted ? 1200 : 800;
  if (houseCount === "2" && isAdjusted) return 800;
  if (propertyPrice <= 600_000_000) return 100;
  if (propertyPrice >= 900_000_000) return 300;
  return Math.round(propertyPrice / 1_500_000 - 300);
}

export function calculatePropertyAcquisitionTax(
  input: PropertyAcquisitionTaxInput,
): PropertyAcquisitionTaxResult {
  const { propertyPrice, area, ruralArea } = input;
  const rate = rateBasisPoints(input);
  const education = rate >= 800 ? 400 : rate;
  const rural = area <= (ruralArea ? 100 : 85) ? 0 : rate === 1200 ? 10 : rate === 800 ? 6 : 2;
  const acquisitionTax = Math.floor((propertyPrice * rate) / 10_000);
  const localEducationTax = Math.floor((propertyPrice * education) / 100_000);
  const ruralSpecialTax = Math.floor((propertyPrice * rural) / 1_000);
  return {
    propertyPrice,
    taxRate: rate / 10_000,
    acquisitionTax,
    localEducationTax,
    ruralSpecialTax,
    educationRate: education / 100_000,
    ruralRate: rural / 1_000,
    totalTax: acquisitionTax + localEducationTax + ruralSpecialTax,
  };
}
