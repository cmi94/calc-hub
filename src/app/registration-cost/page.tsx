import CalcTools from "@/components/calculator/CalcTools";
import type { Metadata } from "next";
import RegistrationCostCalculator from "@/components/calculators/RegistrationCostCalculator";

export const metadata: Metadata = {
  title: "등기비용 계산기 2026 — 소유권이전 등기 비용 계산",
  description:
    "주택 시가표준액과 지역, 신청 방식, 고객부담률을 입력해 국민주택채권 매입액·즉시매도 비용과 등기 신청 수수료를 계산합니다.",
};

export default function RegistrationCostPage() {
  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-2 text-center">등기비용 계산기</h1>
        <p className="text-sm text-gray-500 text-center mb-8">
          주택 매매 소유권이전 등기 · 채권 할인 비용과 신청 수수료
        </p>
        <CalcTools name="registration-cost">
          <RegistrationCostCalculator />
        </CalcTools>
      </div>
    </main>
  );
}
