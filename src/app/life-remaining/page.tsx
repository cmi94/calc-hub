import CalcTools from "@/components/calculator/CalcTools";
import LinkGame from "@/games/LinkGame";
import type { Metadata } from "next";
import LifeRemainingCalculator from "@/components/calculators/LifeRemainingCalculator";

export const metadata: Metadata = {
  title: "인생 남은 시간 계산기 — 내게 남은 시간은?",
  description: "생년월일과 목표 나이를 기준으로 남은 날·수면시간·식사 횟수를 가상으로 계산합니다.",
  alternates: { canonical: "https://dagyesan.com/life-remaining" },
};

export default function LifeRemainingPage() {
  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-lg mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-2 text-center">인생 남은 시간 계산기</h1>
        <p className="text-sm text-gray-500 text-center mb-8">입력한 목표 나이까지를 계산합니다. 수명 예측은 불가능합니다.</p>
        <CalcTools name="life-remaining"><LifeRemainingCalculator /></CalcTools>
      <LinkGame slug="life" />
      </div>
    </main>
  );
}
