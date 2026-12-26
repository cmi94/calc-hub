import Link from "next/link";
import type { Metadata } from "next";
import InheritanceTaxCalculator from "@/components/calculators/InheritanceTaxCalculator";
import CalcPageLayout from "@/components/layout/CalcPageLayout";
import { calculators } from "@/content/calculators";

export const metadata: Metadata = {
  title: "상속세 계산기 2026 — 배우자·자녀 공제 포함",
  description:
    "배우자와 자녀 상속을 기준으로 법정지분 한도, 일괄공제와 배우자 단독상속을 구분해 상속세를 추정합니다.",
};

export default function InheritanceTaxPage() {
  const calc = calculators.find((c) => c.id === "inheritance-tax")!;
  return (
    <CalcPageLayout calc={calc}>
      <InheritanceTaxCalculator />
      <Link
        className="block mx-auto max-w-lg py-4 text-sm text-blue-700 underline"
        href="/inheritance-tax/guide"
      >
        계산 기준과 예외 확인하기
      </Link>
    </CalcPageLayout>
  );
}
