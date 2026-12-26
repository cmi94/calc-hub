import { calculateHourlyWage } from "./hourlyWage";
export { MIN_HOURLY_WAGE_2026 } from "./hourlyWage";

export type WeeklyHolidayPayInput = {
  hourlyWage: number;
  weeklyHours: number;
  eligibleWeek?: boolean; // 정해진 날을 모두 출근하고 근로관계를 한 주 유지
};

export function calculateWeeklyHolidayPay(input: WeeklyHolidayPayInput) {
  const wages = calculateHourlyWage({ ...input, includeHolidayPay: input.eligibleWeek ?? true });
  return { ...wages, monthlyTotalWage: wages.monthlyWage, isEligible: wages.holidayHours > 0 };
}

export type WeeklyHolidayPayResult = ReturnType<typeof calculateWeeklyHolidayPay>;
