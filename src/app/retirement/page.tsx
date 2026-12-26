import LinkGame from "@/games/LinkGame";
import type { Metadata } from "next";
import SeveranceCalculator from "@/components/calculators/SeveranceCalculator";
import CalcPageLayout from "@/components/layout/CalcPageLayout";
import { calculators } from "@/content/calculators";

export const metadata: Metadata = {
  title: "퇴직금 계산기 2026 — 입사일·퇴사일·급여로 간단 계산",
  description:
    "입사일과 퇴직일로 직전 3개월 일수를 구하고 평균임금과 통상임금을 비교해 세전 퇴직금을 추정합니다. 산입 대상 상여금과 연차수당도 반영할 수 있습니다.",
};

export default function RetirementPage() {
  const calc = calculators.find((c) => c.id === "severance")!;
  return (
    <CalcPageLayout calc={calc}>
      <SeveranceCalculator />
      <LinkGame slug="chicken" />
    </CalcPageLayout>
  );
}
