import LinkGame from "@/games/LinkGame";
import type { Metadata } from "next";
import SalaryCalculator from "@/components/calculators/SalaryCalculator";
import CalcPageLayout from "@/components/layout/CalcPageLayout";
import { calculators } from "@/content/calculators";

export const metadata: Metadata = {
  title: "연봉 실수령액 계산기 2026 — 4대보험·세금 공제 후 월급",
  description:
    "세전 연봉과 월 비과세액, 기본공제 인원을 기준으로 2026년 상·하반기 보험료와 연간 소득세를 추정하고 예상 월급을 확인합니다.",
};

export default function SalaryPage() {
  const calc = calculators.find((c) => c.id === "salary")!;
  return (
    <CalcPageLayout calc={calc}>
      <SalaryCalculator />
      <LinkGame slug="career" />
    </CalcPageLayout>
  );
}
