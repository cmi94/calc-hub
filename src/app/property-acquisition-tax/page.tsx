import Link from "next/link";
import type { Metadata } from "next";
import PropertyAcquisitionTaxCalculator from "@/components/calculators/PropertyAcquisitionTaxCalculator";
import CalcPageLayout from "@/components/layout/CalcPageLayout";
import { calculators } from "@/content/calculators";

export const metadata: Metadata = {
  title: "부동산 취득세 계산기 2026 — 주택수·조정지역별 세금 자동 계산",
  description:
    "주택 수와 취득가액, 조정대상지역, 전용면적으로 취득세·지방교육세·농어촌특별세를 추정합니다. 감면 전 금액입니다.",
};

export default function PropertyAcquisitionTaxPage() {
  const calc = calculators.find((c) => c.id === "property-acquisition-tax")!;
  return (
    <CalcPageLayout calc={calc}>
      <PropertyAcquisitionTaxCalculator />
      <Link
        className="block mx-auto max-w-lg py-4 text-sm text-blue-700 underline"
        href="/property-acquisition-tax/guide"
      >
        계산 기준과 예외 확인하기
      </Link>
    </CalcPageLayout>
  );
}
