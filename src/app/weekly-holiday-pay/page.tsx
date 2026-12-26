import type { Metadata } from "next";
import WeeklyHolidayPayCalculator from "@/components/calculators/WeeklyHolidayPayCalculator";
import CalcPageLayout from "@/components/layout/CalcPageLayout";
import { calculators } from "@/content/calculators";

export const metadata: Metadata = {
  title: "주휴수당 계산기 2026 — 시급·주간 근무시간으로 간단 계산",
  description:
    "시급과 주간 소정근로시간, 개근 여부로 주휴수당과 세전 월급을 추정합니다. 주 5일·40시간 통상근로자를 기준으로 계산합니다.",
};

export default function WeeklyHolidayPayPage() {
  const calc = calculators.find((c) => c.id === "weekly-holiday-pay")!;
  return (
    <CalcPageLayout calc={calc}>
      <WeeklyHolidayPayCalculator />
    </CalcPageLayout>
  );
}
