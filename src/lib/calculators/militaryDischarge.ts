import { calendarDay, localToday, addCalendarMonths } from "./dday";

// 전역일 계산기
// 출처: 병역법 제19조 (2026년 기준 복무기간)
// https://www.law.go.kr/법령/병역법

export const SERVICE_PERIODS: Record<string, { months: number; label: string }> = {
  army: { months: 18, label: "육군·해병대" },
  navy: { months: 20, label: "해군" },
  airforce: { months: 21, label: "공군" },
  social: { months: 21, label: "사회복무요원" },
  industrial: { months: 23, label: "산업기능요원 (보충역)" },
  industrialActive: { months: 34, label: "산업기능요원 (현역 대상)" },
  research: { months: 36, label: "전문연구요원" },
};

export type MilitaryDischargeInput = {
  enlistmentDate: string; // 입대일 (YYYY-MM-DD)
  branchKey: string;      // "army" | "navy" | "airforce" | "social" | "industrial" | "research"
  today?: string;
};

export type MilitaryDischargeResult = {
  enlistmentDate: string;
  dischargeDate: string;        // 전역일 (YYYY-MM-DD)
  dischargeDateFormatted: string;
  serviceDays: number;          // 총복무일수
  daysServed: number;           // 복무한 일수 (오늘 기준)
  daysRemaining: number;        // 남은 일수
  progressPct: number;          // 진행률 (0~100, 1자리 소수)
  isCompleted: boolean;         // 전역 완료 여부
  branchLabel: string;          // "육군·해병대"
};

export const addMonths = addCalendarMonths;

function formatDateKorean(date: Date): string {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + 1;
  const d = date.getUTCDate();
  return `${y}년 ${m}월 ${d}일`;
}

export function calculateMilitaryDischarge(input: MilitaryDischargeInput): MilitaryDischargeResult {
  const { enlistmentDate, branchKey, today } = input;

  const enlistment = calendarDay(enlistmentDate);
  const todayDate = calendarDay(today ?? localToday());
  if (!Object.hasOwn(SERVICE_PERIODS,branchKey)) throw new RangeError("복무 구분을 선택하세요.");
  const branch = SERVICE_PERIODS[branchKey];
  // 입대일 포함. 해당 일이 없는 달은 말일에 만료한다.
  const discharge = addMonths(enlistment, branch.months);
  if (discharge.getUTCDate() === enlistment.getUTCDate()) discharge.setUTCDate(discharge.getUTCDate()-1);
  const serviceDays = (+discharge - +enlistment) / 86_400_000 + 1;
  const daysServed = Math.max(0,Math.min(serviceDays,(+todayDate - +enlistment)/86_400_000+1));
  const daysRemaining = Math.max(0,(+discharge - +todayDate)/86_400_000);
  const progressPct = Math.round(daysServed*1000/serviceDays)/10;
  const isCompleted = todayDate >= discharge;

  return {
    enlistmentDate,
    dischargeDate: discharge.toISOString().split("T")[0],
    dischargeDateFormatted: formatDateKorean(discharge),
    serviceDays,
    daysServed,
    daysRemaining,
    progressPct,
    isCompleted,
    branchLabel: branch.label,
  };
}
