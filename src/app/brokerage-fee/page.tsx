import Link from "next/link";
import type { Metadata } from "next";
import BrokerageFeeCalculator from "@/components/calculators/BrokerageFeeCalculator";
import CalcPageLayout from "@/components/layout/CalcPageLayout";
import { calculators } from "@/content/calculators";

export const metadata: Metadata = {
  title: "부동산 중개수수료 계산기 2026 — 매매·전세·월세 법정 상한",
  description:
    "서울시 주택 기준으로 매매·전세·월세 중개보수 상한을 계산합니다. 월세 환산 특례와 구간별 한도를 적용합니다.",
};

export default function BrokerageFee() {
  const calc = calculators.find((c) => c.id === "brokerage-fee")!;
  return (
    <CalcPageLayout calc={calc}>
      <BrokerageFeeCalculator />
      <Link
        className="block mx-auto max-w-lg py-4 text-sm text-blue-700 underline"
        href="/brokerage-fee/guide"
      >
        계산 기준과 예외 확인하기
      </Link>
    </CalcPageLayout>
  );
}
