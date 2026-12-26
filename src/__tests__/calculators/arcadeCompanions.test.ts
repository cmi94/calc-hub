import { analyzeMbtiBalance } from "@/lib/calculators/mbtiBalance";
import { describe, it, expect } from "vitest";
import { realDate, pastDate, realMonthDay, seoulDate, wholeMonths } from "@/lib/utils/civilDate";
import { generateLotto } from "@/lib/calculators/lotto";
import { getLottoProbability } from "@/lib/calculators/lottoProbability";
import { recommendRandomMenu } from "@/lib/calculators/randomMenu";
import { matchesCalculator } from "@/lib/calculatorSearch";
import { calculators } from "@/content/calculators";
import { CALCULATORS } from "@/lib/data/categories";
import { tips } from "@/components/calculator/tips";
import { basis } from "@/components/calculator/basis";
import scenarios from "../../../docs/calculators/scenarios.json";

it("계산기별 검증 경로와 공개 근거의 누락을 찾는다", () => {
  expect(Object.fromEntries(calculators.map((c) => [c.id, c.path]))).toEqual(
    Object.fromEntries(Object.entries(scenarios).map(([id, [path]]) => [id, path])),
  );
  for (const calc of calculators) {
    if (["tax", "finance", "realestate", "labor"].includes(calc.category)) {
      expect(basis[calc.id], calc.id).toBeDefined();
    }
  }
  for (const [id, item] of Object.entries(basis)) {
    expect(id in scenarios).toBeTruthy();
    expect(realDate(item.checked)).toBeTruthy();
    expect(item.title.length).toBeGreaterThan(1);
    expect(item.scope.length).toBeGreaterThan(8);
    expect(item.sources.length).toBeGreaterThan(0);
    for (const [name, href] of item.sources) {
      expect(name).toBeTruthy();
      expect(new URL(href).protocol).toBe("https:");
    }
  }
});

describe("계산기 공통 도구", () => {
  it("전체 목록과 검색·분석 경로, 도움말이 일대일로 일치한다", () => {
    expect(calculators).toHaveLength(50);
    expect(calculators.map((c) => c.path).sort()).toEqual(CALCULATORS.map((c) => "/" + c.slug).sort());
    expect(calculators.map((c) => c.id).sort()).toEqual(Object.keys(tips).sort());
  });
  it.each([
    ["ㅇㅂ", "salary"],
    ["주담대", "mortgage"],
    ["퇴직 금", "severance"],
    ["실수령연봉", "salary"],
    ["기대수명", "life-remaining"],
  ])("검색어 %s", (q, id) => {
    expect(calculators.some((c) => c.id === id && matchesCalculator(c, q))).toBeTruthy();
  });
  it("한국 자정과 윤년을 구분한다", () => {
    expect(seoulDate(new Date("2024-02-28T15:00:00Z"))).toBe("2024-02-29");
    expect(realDate("2023-02-29")).toBeFalsy();
    expect(pastDate("2025-02-01", "2025-01-31")).toBeFalsy();
    expect(realMonthDay(2, 29)).toBeTruthy();
    expect(realMonthDay(4, 31)).toBeFalsy();
    expect(wholeMonths("2000-12-31", "2023-12-30")).toBe(275);
  });
  it("같은 고정 번호가 여러 번 들어가도 한 세트에 정확히 여섯 숫자가 있다", () => {
    expect(new Set(generateLotto({ setCount: 1, fixedNumbers: [1, 1, 2] }).sets[0].numbers).size).toBe(6);
    expect(() => generateLotto({ setCount: 1, fixedNumbers: [3.5] })).toThrow();
    expect(() =>
      generateLotto({ setCount: 1, excludeNumbers: Array.from({ length: 40 }, (_, i) => i + 1) }),
    ).toThrow();
    expect(getLottoProbability(1).ranks[0].oneIn).toBe(8145060);
    expect(getLottoProbability(50000).tickets).toBe(10000);
  });
  it("한 번 더 추천하면 같은 메뉴가 바로 나오지 않는다", () => {
    let last = recommendRandomMenu("random");
    for (let i = 0; i < 30; i++) {
      const next = recommendRandomMenu("random", last.menu);
      expect(next.menu).not.toBe(last.menu);
      last = next;
    }
  });
});

it("계획적인 선택은 J 방향, 공감은 F 방향으로 반영한다", () => {
  expect(
    analyzeMbtiBalance([
      { questionId: 2, choice: "B" },
      { questionId: 4, choice: "A" },
      { questionId: 6, choice: "B" },
      { questionId: 14, choice: "A" },
      { questionId: 18, choice: "B" },
    ]).dimensionScores,
  ).toMatchObject({ JP: 100, TF: -100 });
});
