import CalcTools from "@/components/calculator/CalcTools";
import type { Metadata } from "next";
import Link from "next/link";
import UsedCarTaxCalculator from "@/components/calculators/UsedCarTaxCalculator";

export const metadata: Metadata = {
  title: "중고차 취득세 계산기 2026 — 승용·승합·화물·전기차",
  description: "비영업용 중고차의 과세표준과 차종을 기준으로 취득세를 계산합니다. 2026년 전기 승용차 감면 대상과 과세 제외 항목을 확인하세요.",
};

export default function UsedCarTaxPage() {
  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-2 text-center">중고차 취득세 계산기</h1>
        <p className="text-sm text-gray-600 text-center mb-8">2026년 비영업용 차량 기준 · 경차 제외</p>
        <CalcTools name="used-car-tax"><UsedCarTaxCalculator /></CalcTools>
        <div className="flex flex-wrap gap-4 justify-center text-sm mt-6 text-blue-700">
          <Link href="/used-car-tax/guide">중고차 취득세 계산 방법</Link>
          <Link href="/car-tax">보유 중 자동차세</Link>
          <Link href="/car-installment">자동차 할부금</Link>
        </div>
      </div>
    </main>
  );
}
