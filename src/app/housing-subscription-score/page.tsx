import Link from "next/link";
import type { Metadata } from "next";
import HousingSubscriptionScoreCalculator from "@/components/calculators/HousingSubscriptionScoreCalculator";
import CalcPageLayout from "@/components/layout/CalcPageLayout";
import { calculators } from "@/content/calculators";

export const metadata: Metadata = {
  title: "청약 가점 계산기 2026 — 무주택·부양가족·청약통장 자동 계산",
  description:
    "민영주택 일반공급의 무주택기간, 부양가족, 본인과 배우자 청약통장 기간을 합쳐 최대 84점의 가점을 추정합니다.",
};

export default function HousingSubscriptionScorePage() {
  const calc = calculators.find((c) => c.id === "housing-subscription-score")!;
  return (
    <CalcPageLayout calc={calc}>
      <HousingSubscriptionScoreCalculator />
      <Link
        className="block mx-auto max-w-lg py-4 text-sm text-blue-700 underline"
        href="/housing-subscription-score/guide"
      >
        계산 기준과 예외 확인하기
      </Link>
    </CalcPageLayout>
  );
}
