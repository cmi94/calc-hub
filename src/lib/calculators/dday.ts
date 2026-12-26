import { realDate as isCalendarDay, seoulDate as localToday, addMonths, wholeMonths } from "@/lib/utils/civilDate";
export { isCalendarDay, localToday };

// D-day / 날짜 계산기
// 두 날짜 사이의 일수, 주, 월, 년 단위 계산

export type DdayInput = {
  startDate: string;      // "YYYY-MM-DD" 기준일 (이전 날짜)
  endDate: string;        // "YYYY-MM-DD" 목표일 (이후 날짜)
};

export type DdayResult = {
  startDate: string;
  endDate: string;
  totalDays: number;    // 두 날짜 사이 일수 (절댓값)
  isPast: boolean;      // endDate가 오늘보다 과거인지
  dday: number;         // D-day 표기용: 양수=미래, 음수=과거, 0=당일
  weeks: number;        // 총 주 (소수 없음, Math.floor)
  months: number;       // 총 월 (소수 없음)
  years: number;        // 총 년 (소수 없음)
  breakdown: {
    years: number;
    months: number;
    days: number;
  };
};

export function calendarDay(value:string) {
  if (!isCalendarDay(value)) throw new RangeError("실제 달력에 있는 날짜를 입력해 주세요.");
  return new Date(value);
}

export function addCalendarMonths(date:Date, months:number) {
  return new Date(addMonths(date.toISOString().slice(0,10), months));
}

export function calculateDday(input: DdayInput): DdayResult {
  const { startDate, endDate } = input;
  const start = calendarDay(startDate);
  const end = calendarDay(endDate);
  const [from, to] = start<=end ? [start, end] : [end, start];
  const totalDays = (+to - +from) / 86_400_000;
  const dday = (+end - +calendarDay(localToday())) / 86_400_000;
  const months=wholeMonths(from.toISOString().slice(0,10), to.toISOString().slice(0,10));
  const years = Math.floor(months / 12);
  const days = (+to - +addCalendarMonths(from, months)) / 86_400_000;
  return {startDate, endDate, totalDays, isPast: dday < 0, dday,
    weeks: Math.floor(totalDays/7), months, years, breakdown:{years,months:months%12,days}};
}

export function calculateDdayFromToday(targetDate: string): DdayResult {
  return calculateDday({startDate:localToday(),endDate:targetDate});
}
