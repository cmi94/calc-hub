import Link from "next/link";
import type { Metadata } from "next";
import GiftTaxCalculator from "@/components/calculators/GiftTaxCalculator";
import CalcPageLayout from "@/components/layout/CalcPageLayout";
import { calculators } from "@/content/calculators";

export const metadata: Metadata = {
  title: "증여세 계산기 2026 — 관계별 공제·누진세율 자동 계산",
  description: "받는 사람과 증여자의 관계, 최근 10년 증여액과 사용 공제를 반영해 이번 증여세를 추정합니다.",
};

export default function GiftTaxPage() {
  const calc = calculators.find((c) => c.id === "gift-tax")!;
  return (
    <CalcPageLayout calc={calc}>
      <GiftTaxCalculator />
      <Link className="block mx-auto max-w-lg py-4 text-sm text-blue-700 underline" href="/gift-tax/guide">
        계산 기준과 예외 확인하기
      </Link>
    </CalcPageLayout>
  );
}
