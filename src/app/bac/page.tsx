import CalcTools from "@/components/calculator/CalcTools";
import type { Metadata } from "next";
import BacCalculator from "@/components/calculators/BacCalculator";

export const metadata: Metadata = {
  title: "음주량과 혈중알코올농도 추정 2026 — 혈중알코올농도(BAC) 계산",
  description:
    "성별·체중·음주량·경과 시간을 입력하면 혈중알코올농도(BAC)를 추정합니다. Widmark 공식 기반. 도로교통법 단속기준(0.03%) 안내.",
};

export default function BacPage() {
  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-2 text-center">음주량과 혈중알코올농도 추정</h1>
        <p className="text-sm text-gray-500 text-center mb-8">실측값과 다를 수 있습니다. 음주 후에는 운전하지 마세요.</p>
        <CalcTools name="bac"><BacCalculator /></CalcTools>
      </div>
    </main>
  );
}
