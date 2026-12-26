import { describe, it, expect } from "vitest";
import { calculateWeeklyHolidayPay } from "@/lib/calculators/weeklyHolidayPay";

describe("calculateWeeklyHolidayPay", () => {
  it("주 15시간 미만은 주휴수당이 0이어야 한다", () => {
    const result = calculateWeeklyHolidayPay({ hourlyWage: 10_320, weeklyHours: 14 });
    expect(result.isEligible).toBe(false);
    expect(result.holidayPayPerWeek).toBe(0);
  });

  it("주 15시간은 주휴수당이 지급되어야 한다", () => {
    const result = calculateWeeklyHolidayPay({ hourlyWage: 10_320, weeklyHours: 15 });
    expect(result.isEligible).toBe(true);
    expect(result.holidayPayPerWeek).toBeGreaterThan(0);
  });

  it("주 40시간 시급 10,320원일 때 주휴수당 8시간분이어야 한다", () => {
    const result = calculateWeeklyHolidayPay({ hourlyWage: 10_320, weeklyHours: 40 });
    expect(result.holidayPayPerWeek).toBe(Math.floor(8 * 10_320));
  });

  it("표준 주 40시간을 초과하면 연장근로 포함 여부를 묻는다", () => {
    expect(() => calculateWeeklyHolidayPay({ hourlyWage: 10_320, weeklyHours: 50 })).toThrow("연장");
  });

  it("월 총 임금은 근로분 + 주휴수당이어야 한다", () => {
    const result = calculateWeeklyHolidayPay({ hourlyWage: 10_320, weeklyHours: 40 });
    const expectedMonthlyWork = 174 * 10_320;
    expect(result.holidayPayPerMonth).toBe(35 * 10_320);
    expect(result.monthlyTotalWage).toBe(expectedMonthlyWork + result.holidayPayPerMonth);
  });
});

it("20시간 단시간 근로와 미개근 주의 시간을 구분한다", () => {
  const input = { hourlyWage: 10_320, weeklyHours: 20 };
  const r = calculateWeeklyHolidayPay(input);
  expect(r.holidayPayPerWeek).toBe(41_280);
  expect(r.monthlyTotalWage).toBe(Math.floor((24 * 365 * 10_320) / 84));
  expect(calculateWeeklyHolidayPay({ ...input, eligibleWeek: false }).holidayPayPerWeek).toBe(0);
  expect(calculateWeeklyHolidayPay({ ...input, weeklyHours: 14.5 }).isEligible).toBe(false);
  expect(() => calculateWeeklyHolidayPay({ ...input, hourlyWage: NaN })).toThrow(RangeError);
});
