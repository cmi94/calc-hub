import Link from "next/link";
import type { Metadata } from "next";
import CapitalGainsTaxCalculator from "@/components/calculators/CapitalGainsTaxCalculator";
import CalcPageLayout from "@/components/layout/CalcPageLayout";
import { calculators } from "@/content/calculators";

export const metadata: Metadata = {
  title: "양도소득세 계산기 2026 — 주택 양도세 간편 계산",
  description:
    "국내 등기 주택 한 건의 양도세를 추정합니다. 12억원 초과 과세 비율, 장기보유특별공제와 다주택 중과를 반영합니다.",
};

export default function CapitalGainsTaxPage() {
  const calc = calculators.find((c) => c.id === "capital-gains-tax")!;
  return (
    <CalcPageLayout calc={calc}>
      <CapitalGainsTaxCalculator />
      <Link
        className="block mx-auto max-w-lg py-4 text-sm text-blue-700 underline"
        href="/capital-gains-tax/guide"
      >
        계산 기준과 예외 확인하기
      </Link>
    </CalcPageLayout>
  );
}
