import { addMonths, DAY_MS, pastDate, realDate, seoulDate, wholeMonths } from "@/lib/utils/civilDate";
// src/lib/calculators/coupleAnniversary.ts
// 커플 기념일 계산기 (CALC-34)

export type CoupleAnniversaryInput = {
  startDate: string;
  referenceDate?: string;
};

export type Anniversary = {
  label: string;
  date: string;
  daysFromStart: number;
  isPast: boolean;
  daysUntil?: number;
};

export type CoupleAnniversaryResult = {
  startDate: string;
  currentDays: number;
  currentYears: number;
  currentMonths: number;
  anniversaries: Anniversary[];
};

export function calculateCoupleAnniversary(input: CoupleAnniversaryInput): CoupleAnniversaryResult {
  const today = input.referenceDate ?? seoulDate();
  const start = input.startDate;
  if (!realDate(today) || !pastDate(start, today)) throw new RangeError("시작 날짜를 확인해 주세요.");
  const distance = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / DAY_MS;
  const months = wholeMonths(start, today);
  const milestones = [
    ...[100, 200, 300, 500, 1000].map((n) => ({
      label: n + "일",
      date: new Date(Date.parse(start) + (n - 1) * DAY_MS).toISOString().slice(0, 10),
    })),
    ...Array.from({ length: 10 }, (_, i) => ({
      label: i + 1 + "주년",
      date: addMonths(start, (i + 1) * 12),
    })),
  ].sort((a, b) => a.date.localeCompare(b.date));
  return {
    startDate: start,
    currentDays: distance(start, today) + 1,
    currentYears: Math.floor(months / 12),
    currentMonths: months % 12,
    anniversaries: milestones.map(({ label, date }) => ({
      label,
      date,
      daysFromStart: distance(start, date) + 1,
      isPast: date < today,
      daysUntil: date < today ? undefined : distance(today, date),
    })),
  };
}
