import Link from "next/link";
import type { Metadata } from "next";
import IncomeTaxCalculator from "@/components/calculators/IncomeTaxCalculator";
import CalcPageLayout from "@/components/layout/CalcPageLayout";
import { calculators } from "@/content/calculators";

export const metadata: Metadata = {
  title: "종합소득세 계산기 2026 — 프리랜서·사업소득 간편 계산",
  description:
    "한 업종의 연간 총수입과 경비를 넣으면 종합소득세·지방소득세를 추정합니다. 실제 경비와 업종별 단순·기준경비율 입력을 지원합니다.",
};

export default function IncomeTaxPage() {
  const calc = calculators.find((c) => c.id === "income-tax")!;
  return (
    <CalcPageLayout calc={calc}>
      <IncomeTaxCalculator />
      <Link className="block mx-auto max-w-lg py-4 text-sm text-blue-700 underline" href="/income-tax/guide">
        계산 기준과 예외 확인하기
      </Link>
    </CalcPageLayout>
  );
}
