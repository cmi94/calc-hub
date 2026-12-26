// 청약 가점 계산기
// 출처: 주택공급에 관한 규칙 제28조 (국토교통부)
//       https://www.law.go.kr/법령/주택공급에관한규칙
// 무주택기간(최대32) + 부양가족(최대35) + 청약통장(최대17) = 최대 84점

export type HousingSubscriptionScoreInput = {
  // 무주택기간 (년, 만나이 기준)
  noHouseYears: number; // 0~15 (15년 이상 → 32점)
  // 부양가족수 (본인 제외)
  dependents: number; // 0~6 (6명 이상 → 35점)
  // 청약통장 가입 기간 (년)
  zeroNoHouseScore?: boolean; // 미혼 30세 미만 또는 유주택으로 0점
  spouseYears?: number; // 미가입이면 생략
  subscriptionYears: number; // 0~15 (15년 이상 → 17점)
};

export type HousingSubscriptionScoreResult = {
  noHouseScore: number; // 무주택기간 점수 (0~32)
  dependentsScore: number; // 부양가족 점수 (5~35)
  ownSubscriptionScore: number;
  spouseScore: number;
  subscriptionScore: number; // 청약통장 점수 (1~17)
  totalScore: number; // 합계 (6~84)
};

function accountScore(years: number) {
  if (years < 0.5) return 1;
  return Math.min(17, Math.floor(years) + 2);
}

export function calculateHousingSubscriptionScore(
  input: HousingSubscriptionScoreInput,
): HousingSubscriptionScoreResult {
  const { noHouseYears, dependents, subscriptionYears, zeroNoHouseScore, spouseYears } = input;
  const noHouseScore = zeroNoHouseScore ? 0 : Math.min(32, 2 + Math.floor(noHouseYears) * 2);
  const dependentsScore = Math.min(35, 5 + 5 * Math.floor(dependents));
  const ownSubscriptionScore = accountScore(subscriptionYears);
  const spouseScore =
    spouseYears == null ? 0 : Math.min(3, accountScore(spouseYears / 2), 17 - ownSubscriptionScore);
  const subscriptionScore = ownSubscriptionScore + spouseScore;
  return {
    noHouseScore,
    dependentsScore,
    subscriptionScore,
    ownSubscriptionScore,
    spouseScore,
    totalScore: noHouseScore + dependentsScore + subscriptionScore,
  };
}
