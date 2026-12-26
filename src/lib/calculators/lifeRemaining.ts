import { calendarDay, localToday, calculateDday } from "./dday";

// src/lib/calculators/lifeRemaining.ts
// 인생 남은 시간 계산기 (CALC-42)

export type LifeRemainingInput = {
  birthDate: string;
  lifeExpectancy: number;
  today?: string;
};

export type LifeRemainingResult = {
  ageYears: number;
  ageMonths: number;
  livedDays: number;
  remainingDays: number;
  remainingYears: number;
  remainingMonths: number;
  livedPercent: number;
  remainingPercent: number;
  lifeDeathDate: string;
  remainingHeartbeats: number;
  remainingSleepHours: number;
  remainingMeals: number;
};

export function calculateLifeRemaining(input: LifeRemainingInput): LifeRemainingResult {
  const today = input.today ?? localToday();
  const birth = calendarDay(input.birthDate);
  if (birth > calendarDay(today) || !Number.isInteger(input.lifeExpectancy) ||
      input.lifeExpectancy <= 0 || birth.getUTCFullYear()+input.lifeExpectancy>9999) {
    throw new RangeError("생년월일과 목표 나이를 확인해 주세요.");
  }
  const target = new Date(birth);
  target.setUTCFullYear(birth.getUTCFullYear()+input.lifeExpectancy);
  const lifeDeathDate = target.toISOString().slice(0,10);
  const lifeExpectancyDays = (+target-+birth)/86_400_000;
  const elapsed = calculateDday({startDate:input.birthDate,endDate:today});
  const livedDays = elapsed.totalDays;
  const remainingDays = Math.max(0, lifeExpectancyDays - livedDays);
  const ageYears = Number(today.slice(0,4)) - birth.getUTCFullYear() - Number(today.slice(5)<input.birthDate.slice(5));
  const ageMonths = Math.min(11, elapsed.months-ageYears*12);
  const remaining = calculateDday({startDate:today,endDate:remainingDays?lifeDeathDate:today});
  const {years:remainingYears, months:remainingMonths} = remaining.breakdown;

  // 퍼센트
  const livedPercent = Math.min(100, parseFloat(((livedDays / lifeExpectancyDays) * 100).toFixed(1)));
  const remainingPercent = parseFloat((100 - livedPercent).toFixed(1));

  // 재미있는 등가 계산
  const remainingHeartbeats = Math.round(remainingDays * 70 * 60 * 24); // 심박수 약 70회/분
  const remainingSleepHours = Math.round(remainingDays * 7); // 하루 7시간 수면
  const remainingMeals = Math.round(remainingDays * 3); // 하루 3끼

  return {
    ageYears,
    ageMonths,
    livedDays,
    remainingDays,
    remainingYears,
    remainingMonths,
    livedPercent,
    remainingPercent,
    lifeDeathDate,
    remainingHeartbeats,
    remainingSleepHours,
    remainingMeals,
  };
}
