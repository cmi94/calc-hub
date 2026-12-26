// 부동산 중개수수료 계산기
// 출처: 공인중개사법 시행규칙 별표 1 (국토교통부)
//       https://www.law.go.kr/법령/공인중개사법시행규칙
// 기준: 2021년 10월 개정 요율표

export type TransactionType = "buy-sell" | "rent-jeonse" | "rent-monthly";

export type BrokerageFeeInput = {
  transactionType: TransactionType;
  price: number; // 매매: 거래금액, 전세: 보증금, 월세: 보증금
  monthlyRent?: number; // 월세 전용 (원)
};

export type BrokerageFeeResult = {
  transactionType: TransactionType;
  effectivePrice: number; // 실효 거래금액 (월세는 환산가)
  maxRate: number; // 상한 요율 (소수)
  maxFee: number; // 상한 수수료
  limitFee: number | null; // 한도액 (한도가 있는 구간, 없으면 null)
  recommendedFee: number; // 협의 가능한 최고 금액 (상한 또는 한도 중 낮은 값)
};

// 주택에 대한 공인중개사법 시행규칙 별표 1. 거래 금액은 각 구간 하한을 포함한다.
function getRate(price: number, sale: boolean) {
  if (price < 50_000_000) return sale ? [6, 250_000] : [5, 200_000];
  if (price < (sale ? 200_000_000 : 100_000_000)) return sale ? [5, 800_000] : [4, 300_000];
  if (price < (sale ? 900_000_000 : 600_000_000)) return [sale ? 4 : 3];
  if (price < 1_200_000_000) return [sale ? 5 : 4];
  if (price < 1_500_000_000) return [sale ? 6 : 5];
  return [sale ? 7 : 6];
}

export function calculateBrokerageFee(input: BrokerageFeeInput): BrokerageFeeResult {
  const { transactionType, price, monthlyRent = 0 } = input;
  let effectivePrice = price;
  if (transactionType === "rent-monthly") {
    effectivePrice += monthlyRent * (price + monthlyRent * 100 < 50_000_000 ? 70 : 100);
  }
  const [perMille, limit] = getRate(effectivePrice, transactionType === "buy-sell");
  const maxFee = Math.floor((effectivePrice * perMille) / 1000);
  return {
    transactionType,
    effectivePrice,
    maxRate: perMille / 1000,
    maxFee,
    limitFee: limit ?? null,
    recommendedFee: Math.min(maxFee, limit ?? maxFee),
  };
}
