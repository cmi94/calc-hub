import { MIN_HOURLY_WAGE_2026 } from "./hourlyWage";

// 2026년 이직한 상용근로자. 고용노동부 상담 답변 1000329198, 1000324861.
export const DAILY_BENEFIT_MAX = 68_100;
const hourlyMinimum = (MIN_HOURLY_WAGE_2026 * 80) / 100;
export const DAILY_BENEFIT_MIN = hourlyMinimum * 8;
export const insurancePeriods = [
  { value: "under1year", label: "1년 미만", under50: 120, "50above": 120 },
  { value: "1to3", label: "1년 이상 3년 미만", under50: 150, "50above": 180 },
  { value: "3to5", label: "3년 이상 5년 미만", under50: 180, "50above": 210 },
  { value: "5to10", label: "5년 이상 10년 미만", under50: 210, "50above": 240 },
  { value: "10above", label: "10년 이상", under50: 240, "50above": 270 },
] as const;

export type AgeGroup = "under50" | "50above";
export type InsurancePeriod = (typeof insurancePeriods)[number]["value"];
export type UnemploymentBenefitInput = {
  averageDailyWage: number;
  ordinaryDailyWage?: number;
  ageGroup: AgeGroup;
  insurancePeriod: InsurancePeriod;
  dailyHours?: number;
};

export function calculateUnemploymentBenefit(input: UnemploymentBenefitInput) {
  const { averageDailyWage, ageGroup, insurancePeriod, dailyHours = 8 } = input;
  if (!Number.isFinite(averageDailyWage) || averageDailyWage <= 0 || averageDailyWage > 1_000_000_000_000)
    throw new RangeError("이직 전 평균임금을 올바르게 입력하세요.");
  if (!Number.isInteger(dailyHours) || dailyHours < 1 || dailyHours > 8)
    throw new RangeError("이직확인서의 1일 소정근로시간을 1~8시간 중 선택하세요.");
  const period = insurancePeriods.find((p) => p.value === insurancePeriod);
  if (!period || (ageGroup !== "under50" && ageGroup !== "50above"))
    throw new RangeError("이직 당시 연령 구분과 피보험기간을 선택하세요.");
  const ordinaryDailyWage = input.ordinaryDailyWage ?? 0;
  if (
    !Number.isSafeInteger(ordinaryDailyWage) ||
    ordinaryDailyWage < 0 ||
    ordinaryDailyWage > 1_000_000_000_000
  )
    throw new RangeError("1일 통상임금은 0원 이상 정수로 입력하세요.");
  const baseDailyWage = Math.max(averageDailyWage, ordinaryDailyWage);
  const rawDailyBenefit = Math.floor((baseDailyWage * 60) / 100);
  const dailyBenefitMin = hourlyMinimum * dailyHours;
  const dailyBenefit = Math.min(Math.max(rawDailyBenefit, dailyBenefitMin), DAILY_BENEFIT_MAX);
  const benefitDays = period[ageGroup];
  return {
    dailyBenefit,
    benefitDays,
    totalBenefit: dailyBenefit * benefitDays,
    dailyBenefitMin,
    dailyBenefitMax: DAILY_BENEFIT_MAX,
    rawDailyBenefit,
    averageDailyWage,
    baseDailyWage,
    dailyHours,
  };
}

export type UnemploymentBenefitResult = ReturnType<typeof calculateUnemploymentBenefit>;
