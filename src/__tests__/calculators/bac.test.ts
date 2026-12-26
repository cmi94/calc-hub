import { describe, it, expect } from "vitest";
import { calculateBac } from "@/lib/calculators/bac";

describe("calculateBac", () => {
  it("TC-30-1: 70kg 남성, 소주 1병(360mL 19도), 0시간 경과 → 약 0.11% BAC", () => {
    const result = calculateBac({
      gender: "male",
      weightKg: 70,
      drinks: [{ volumeMl: 360, alcoholPct: 19, count: 1 }],
      hoursElapsed: 0,
    });
    // 알코올 = 360 × 0.19 × 0.789 = 53.98g
    expect(result.totalAlcoholGrams).toBeCloseTo(53.98, 0);
    // BAC = 53.98 / (70 × 0.7 × 10) = 53.98 / 490 ≈ 0.110%
    expect(result.peakBac).toBeCloseTo(0.110, 2);
    expect(result.currentBac).toBeCloseTo(0.110, 2);
    expect(result).not.toHaveProperty("isDrivingSafe");
    expect(result).not.toHaveProperty("isDrivingLegal");
  });

  it("TC-30-2: 2시간 경과 후 BAC 감소", () => {
    const result = calculateBac({
      gender: "male",
      weightKg: 70,
      drinks: [{ volumeMl: 360, alcoholPct: 19, count: 1 }],
      hoursElapsed: 2,
    });
    // 0.110 - 0.015 × 2 = 0.080%
    expect(result.currentBac).toBeCloseTo(0.080, 2);
  });

  it("TC-30-3: 계산값 0도 운전 가능 판정 금지", () => {
    const result = calculateBac({
      gender: "male",
      weightKg: 70,
      drinks: [{ volumeMl: 360, alcoholPct: 19, count: 1 }],
      hoursElapsed: 10,
    });
    expect(result.currentBac).toBe(0);
    expect(result).not.toHaveProperty("soberInHours");
    expect(result.warning).toContain("운전하지 마세요");
  });

  it("TC-30-4: 음주 없음 → BAC = 0", () => {
    const result = calculateBac({
      gender: "male",
      weightKg: 70,
      drinks: [],
      hoursElapsed: 0,
    });
    expect(result.totalAlcoholGrams).toBe(0);
    expect(result.currentBac).toBe(0);
    expect(result.warning).toContain("운전하지 마세요");
  });

  it("TC-30-5: 여성은 BAC 더 높음 (분배계수 0.6 < 0.7)", () => {
    const male = calculateBac({
      gender: "male",
      weightKg: 60,
      drinks: [{ volumeMl: 360, alcoholPct: 19, count: 1 }],
      hoursElapsed: 0,
    });
    const female = calculateBac({
      gender: "female",
      weightKg: 60,
      drinks: [{ volumeMl: 360, alcoholPct: 19, count: 1 }],
      hoursElapsed: 0,
    });
    expect(female.peakBac).toBeGreaterThan(male.peakBac);
  });

  it("TC-30-6: 높은 추정치도 법적 판정 없이 운전 금지 경고", () => {
    // 대량 음주 시나리오
    const result = calculateBac({
      gender: "male",
      weightKg: 60,
      drinks: [{ volumeMl: 500, alcoholPct: 19, count: 2 }],
      hoursElapsed: 0,
    });
    expect(result.currentBac).toBeGreaterThan(0.08);
    expect(result.warning).toContain("운전하지 마세요");
  });
});
