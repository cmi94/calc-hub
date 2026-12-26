import Link from "next/link";
import type { Metadata } from "next";
import YearEndTaxCalculator from "@/components/calculators/YearEndTaxCalculator";
import CalcPageLayout from "@/components/layout/CalcPageLayout";
import { calculators } from "@/content/calculators";

export const metadata: Metadata = {
  title: "연말정산 계산기 2026 — 환급액 간편 추정",
  description:
    "2026년 총급여와 원천징수액, 자녀 수, 의료비, 카드 사용액으로 연말정산 환급 또는 추가 납부액을 추정합니다.",
};

export default function YearEndTaxPage() {
  const calc = calculators.find((c) => c.id === "year-end-tax")!;
  return (
    <CalcPageLayout calc={calc}>
      <YearEndTaxCalculator />
      <Link
        className="block mx-auto max-w-lg py-4 text-sm text-blue-700 underline"
        href="/year-end-tax/guide"
      >
        계산 기준과 예외 확인하기
      </Link>
    </CalcPageLayout>
  );
}
