import { calendarDay, localToday } from "./dday";

// 나이 계산기
// 만나이: 민법 제158조 (생일이 지난 경우 연수 적용)
// 한국 나이 (세는나이): 출생 시 1세, 매년 1월 1일 +1
// 연나이: 현재 연도 - 출생 연도
// 출처: 법제처 만 나이 통일법 (2023.06.28 시행)

export type AgeInput = {
  birthDate: string;      // "YYYY-MM-DD"
  referenceDate?: string; // 기준일, 미입력 시 오늘
};

export type AgeResult = {
  birthDate: string;
  referenceDate: string;
  internationalAge: number;   // 만나이
  koreanAge: number;          // 한국 나이 (세는나이)
  yearAge: number;            // 연나이 (현재연도 - 출생연도)
  daysUntilNextBirthday: number; // 다음 생일까지 일수 (생일 당일이면 0)
  nextBirthdayDate: string;   // 다음 생일 날짜 "YYYY-MM-DD"
  isLeapBirthday: boolean;    // 2월 29일 생 여부
};

export function calculateAge(input: AgeInput): AgeResult {
  const { birthDate, referenceDate = localToday() } = input;
  const birth = calendarDay(birthDate), reference = calendarDay(referenceDate);
  if (birth > reference) throw new RangeError("생년월일이 기준일보다 늦습니다.");
  const yearAge = reference.getUTCFullYear() - birth.getUTCFullYear();
  // Setting the year on Feb 29 naturally selects March 1 in common years.
  const anniversary = new Date(birth);
  anniversary.setUTCFullYear(reference.getUTCFullYear());
  const internationalAge = yearAge - Number(reference < anniversary);
  if (anniversary < reference) anniversary.setUTCFullYear(reference.getUTCFullYear()+1, birth.getUTCMonth(), birth.getUTCDate());
  return {
    birthDate, referenceDate, internationalAge, koreanAge:yearAge+1, yearAge,
    daysUntilNextBirthday:(+anniversary - +reference)/86_400_000,
    nextBirthdayDate:anniversary.toISOString().split("T")[0],
    isLeapBirthday:birthDate.endsWith("-02-29"),
  };
}
