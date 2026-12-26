import { describe, it, expect } from "vitest";
import { calculateRegistrationCost } from "@/lib/calculators/registrationCost";

describe("주택 매매 소유권 이전등기", () => {
  it.each([
    [19_999_999, 0, 0],
    [20_000_000, 13, 13],
    [50_000_000, 19, 14],
    [100_000_000, 21, 16],
    [160_000_000, 23, 18],
    [260_000_000, 26, 21],
    [600_000_000, 31, 26],
  ])("시가표준액 %i원 구간의 지역별 채권매입률", (propertyPrice, metro, other) => {
    const data = { propertyPrice, isOnline: false };
    expect(calculateRegistrationCost({ ...data, metro: true }).bondRate).toBe(metro / 1000);
    expect(calculateRegistrationCost(data).bondRate).toBe(other / 1000);
  });
  it("매입액은 만원 단위로 계산하고 부대세금 중복 없이 실부담금과 수수료만 합산한다", () => {
    const data = { propertyPrice: 300_240_000, discountPercent: 8, isOnline: false };
    const paper = calculateRegistrationCost(data);
    expect(paper.nationalHousingBondAmount).toBe(6_310_000);
    expect(paper.bondDiscountCost).toBe(504_800);
    expect(paper.total).toBe(522_800);
    expect(calculateRegistrationCost({ ...data, eForm: true }).total).toBe(519_800);
    expect(calculateRegistrationCost({ ...data, isOnline: true }).total).toBe(514_800);
  });
});
