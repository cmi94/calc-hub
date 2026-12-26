// 매매로 주택 한 건의 소유권을 옮길 때의 채권·신청 비용. 취득 부대세금은 취득세 계산기에서 별도로 다룬다.
export type RegistrationCostInput = {
  propertyPrice: number; // 주택 시가표준액
  isOnline: boolean;
  metro?: boolean; // 서울특별시 또는 광역시
  eForm?: boolean; // 전자표준양식으로 작성 후 방문
  discountPercent?: number; // 당일 고객부담률(%)
};
export type RegistrationCostResult = {
  propertyPrice: number;
  nationalHousingBondAmount: number;
  bondDiscountCost: number;
  registrationFee: number;
  total: number;
  bondRate: number;
  discountPercent: number;
};

// 주택도시기금법 시행령 별표. 지역별 천분율.
function bondPerThousand(value: number, metro: boolean) {
  if (value < 20_000_000) return 0;
  if (value < 50_000_000) return 13;
  if (value < 100_000_000) return metro ? 19 : 14;
  if (value < 160_000_000) return metro ? 21 : 16;
  if (value < 260_000_000) return metro ? 23 : 18;
  if (value < 600_000_000) return metro ? 26 : 21;
  return metro ? 31 : 26;
}

export function calculateRegistrationCost(input: RegistrationCostInput): RegistrationCostResult {
  const { propertyPrice, isOnline, metro = false, eForm = false, discountPercent = 0 } = input;
  const perThousand = bondPerThousand(propertyPrice, metro);
  const nationalHousingBondAmount = Math.round((propertyPrice * perThousand) / 10_000_000) * 10_000;
  const bondDiscountCost = Math.round((nationalHousingBondAmount * discountPercent) / 100);
  const registrationFee = isOnline ? 10_000 : eForm ? 15_000 : 18_000;
  return {
    propertyPrice,
    nationalHousingBondAmount,
    bondDiscountCost,
    registrationFee,
    total: bondDiscountCost + registrationFee,
    bondRate: perThousand / 1000,
    discountPercent,
  };
}
