export type SeveranceInput = {
  startDate: string; // 입사일
  endDate: string; // 퇴직일. 마지막 재직일의 다음 날
  lastThreeMonthsPay: number;
  lastThreeMonthsDays?: number; // 별도 산정한 3개월 일수가 있는 경우
  weeklyHours?: number;
  ordinaryDailyWage?: number;
  annualBonus?: number; // 산입 대상만, 앞의 3개월 합계와 중복 금지
  annualLeavePay?: number;
};
const day = 86_400_000;
function parseDate(value: string) {
  if (!/^\d{4}-\d\d-\d\d$/.test(value)) return null;
  const stamp = Date.parse(value + "T00:00:00Z");
  if (!Number.isFinite(stamp) || new Date(stamp).toISOString().slice(0, 10) !== value) return null;
  const result = new Date(stamp);
  return result.getUTCFullYear() < 1900 ? null : result;
}
export function averageWagePeriod(endDate: string) {
  const end = parseDate(endDate);
  if (!end) return null;
  const y = end.getUTCFullYear(),
    m = end.getUTCMonth();
  // 세 달 전 같은 날짜가 없는 달이면 그 달이 끝난 다음 날부터 센다.
  const from = Math.min(Date.UTC(y, m - 3, end.getUTCDate()), Date.UTC(y, m - 2, 1));
  return {
    from: new Date(from).toISOString().slice(0, 10),
    through: new Date(+end - day).toISOString().slice(0, 10),
    days: (+end - from) / day,
  };
}
export function calculateSeverance(input: SeveranceInput) {
  const {
    startDate,
    endDate,
    lastThreeMonthsPay,
    weeklyHours = 40,
    ordinaryDailyWage = 0,
    annualBonus = 0,
    annualLeavePay = 0,
  } = input;
  const start = parseDate(startDate),
    end = parseDate(endDate);
  const period = averageWagePeriod(endDate);
  if (!start || !end || !period)
    throw new RangeError("입사일과 퇴직일을 실제 달력에 있는 날짜로 입력하세요.");
  if (+start >= +end)
    throw new RangeError("퇴직일은 입사일보다 뒤여야 합니다. 마지막 재직일의 다음 날로 입력하세요.");
  const days = input.lastThreeMonthsDays ?? period.days;
  if (!Number.isInteger(days) || days < 89 || days > 92)
    throw new RangeError("3개월의 달력 일수를 89~92일로 입력하세요.");
  if (!Number.isFinite(weeklyHours) || weeklyHours <= 0 || weeklyHours > 40)
    throw new RangeError("소정근로시간은 0시간 초과 40시간 이하로 입력하세요.");
  if (
    !Number.isSafeInteger(lastThreeMonthsPay) ||
    lastThreeMonthsPay < 1 ||
    lastThreeMonthsPay > 1_000_000_000_000
  )
    throw new RangeError("퇴직 전 3개월 임금 합계를 1원~1조 원 사이로 입력하세요.");
  if (
    [ordinaryDailyWage, annualBonus, annualLeavePay].some(
      (n) => !Number.isSafeInteger(n) || n < 0 || n > 1_000_000_000_000,
    )
  )
    throw new RangeError("통상임금과 연간 수당은 0원~1조 원 사이의 정수로 입력하세요.");

  const workDays = (+end - +start) / day;
  const anniversary = Date.UTC(start.getUTCFullYear() + 1, start.getUTCMonth(), start.getUTCDate());
  const fullYear = +end >= anniversary;
  const isEligible = fullYear && weeklyHours >= 15;
  const additions = ((annualBonus + annualLeavePay) * 3) / 12;
  const averageDailyWage = (lastThreeMonthsPay + additions) / days;
  const baseDailyWage = Math.max(ordinaryDailyWage, averageDailyWage);
  // 중간 일급을 버리지 않고 마지막 원 단위에서만 버린다.
  const severancePay = isEligible
    ? Math.floor(
        (Math.max(lastThreeMonthsPay + additions, ordinaryDailyWage * days) * 30 * workDays) / (days * 365),
      )
    : 0;
  if (!Number.isSafeInteger(severancePay))
    throw new RangeError("계산 가능한 범위를 벗어났어요. 날짜와 금액을 확인하세요.");
  return {
    workDays,
    workYears: workDays / 365,
    averageDailyWage,
    baseDailyWage,
    severancePay,
    isEligible,
    fullYear,
    weeklyHours,
    additions,
    days,
  };
}
export type SeveranceResult = ReturnType<typeof calculateSeverance>;
