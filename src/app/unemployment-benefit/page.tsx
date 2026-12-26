import type { Metadata } from "next";
import UnemploymentBenefitCalculator from "@/components/calculators/UnemploymentBenefitCalculator";
import CalcPageLayout from "@/components/layout/CalcPageLayout";
import { calculators } from "@/content/calculators";

export const metadata: Metadata = {
  title: "실업급여 계산기 2026 — 구직급여 수급액·수급일수",
  description:
    "2026년 이직한 상용근로자의 소정근로시간별 하한액과 상한액, 연령, 피보험기간을 반영해 구직급여 일액과 예상 총액을 계산합니다.",
};

export default function UnemploymentBenefitPage() {
  const calc = calculators.find((c) => c.id === "unemployment-benefit")!;
  return (
    <CalcPageLayout calc={calc}>
      <UnemploymentBenefitCalculator />
    </CalcPageLayout>
  );
}
