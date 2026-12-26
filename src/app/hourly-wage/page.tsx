import type { Metadata } from "next";
import HourlyWageCalculator from "@/components/calculators/HourlyWageCalculator";
import CalcPageLayout from "@/components/layout/CalcPageLayout";
import { calculators } from "@/content/calculators";

export const metadata: Metadata = {
  title: "시급 계산기 2026 — 일급·주급·월급·연봉 환산",
  description:
    "2026년 최저시급 10,320원과 비교하고 주급, 세전 월급과 연봉을 계산합니다. 주 40시간에 주휴 8시간을 더한 경우 월 209시간을 적용합니다.",
};

export default function HourlyWagePage() {
  const calc = calculators.find((c) => c.id === "hourly-wage")!;
  return (
    <CalcPageLayout calc={calc}>
      <HourlyWageCalculator />
    </CalcPageLayout>
  );
}
