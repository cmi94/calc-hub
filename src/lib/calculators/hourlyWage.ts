// 2026년 최저임금 고시. 주 5일·40시간인 통상근로자와 같은 사업장 가정.
export const MIN_HOURLY_WAGE_2026 = 10_320;
export const MONTHLY_HOURS = 209;

export type HourlyWageInput = {
  hourlyWage: number;
  weeklyHours: number; // 매주 같은 소정근로시간. 휴게 및 연장 제외
  includeHolidayPay: boolean; // 해당 주 개근, 1주 근로관계 유지
};

export function calculateHourlyWage(input: HourlyWageInput) {
  const { hourlyWage, weeklyHours, includeHolidayPay } = input;
  if (!Number.isSafeInteger(hourlyWage) || hourlyWage < 1 || hourlyWage > 1_000_000_000)
    throw new RangeError("시급을 1원~10억 원 사이의 정수로 입력하세요.");
  if (!Number.isFinite(weeklyHours) || weeklyHours <= 0 || weeklyHours > 40)
    throw new RangeError("휴게·연장을 뺀 소정근로시간을 0시간 초과 40시간 이하로 입력하세요.");

  const holidayHours = weeklyHours >= 15 && includeHolidayPay ? weeklyHours / 5 : 0;
  const holidayPayPerWeek = holidayHours ? Math.floor((weeklyHours * hourlyWage) / 5) : 0;
  const weeklyWage = Math.floor(weeklyHours * hourlyWage) + holidayPayPerWeek;
  const full = weeklyHours === 40 && holidayHours === 8;
  const paidHours = full ? MONTHLY_HOURS : ((weeklyHours + holidayHours) * 365) / 84;
  const monthlyWage = Math.floor(paidHours * hourlyWage);
  const holidayPayPerMonth = full ? 35 * hourlyWage : Math.floor((holidayHours * 365 * hourlyWage) / 84);
  return {
    hourlyWage,
    weeklyHours,
    holidayHours,
    paidHours,
    dailyWage: hourlyWage * 8,
    weeklyWage,
    monthlyWage,
    annualWage: monthlyWage * 12,
    holidayPayPerWeek,
    holidayPayPerMonth,
    isAboveMinWage: hourlyWage >= MIN_HOURLY_WAGE_2026,
    minWage: MIN_HOURLY_WAGE_2026,
  };
}

export type HourlyWageResult = ReturnType<typeof calculateHourlyWage>;
