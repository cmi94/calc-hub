import type { Metadata } from "next";
import Link from "next/link";
import { calculateUsedCarTax } from "@/lib/calculators/usedCarTax";

export const metadata: Metadata = {
  title: "중고차 취득세 계산 방법 2026 — 과세표준과 전기차 감면",
  description: "중고 승용차·승합차·화물차의 과세표준과 기본세율, 전기 승용차 감면을 2천만 원 예시로 확인하세요.",
};

const examples = [
  ["일반 승용차", "passenger"],
  ["승합차", "van"],
  ["화물차", "truck"],
  ["감면 대상 전기 승용차", "electric"],
] as const;

export default function UsedCarTaxGuidePage() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 text-gray-800">
      <article className="mx-auto max-w-2xl space-y-6 leading-relaxed break-keep">
        <header>
          <Link className="text-sm text-blue-700" href="/used-car-tax">← 중고차 취득세 계산기로</Link>
          <h1 className="mt-4 text-2xl font-bold">중고차 취득세 계산 방법</h1>
          <p className="mt-2 text-sm text-gray-600">2026년 12월 기준 · 비영업용 차량 · 경차 제외</p>
        </header>
        <section className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 sm:p-6">
          <h2 className="text-lg font-semibold">계약서의 금액을 그대로 넣어도 될까요?</h2>
          <p>
            개인 간 일반 매매에서 신고가액이 시가표준액보다 낮으면 시가표준액을 과세표준으로 씁니다.
            예를 들어 신고가액이 1,800만 원이고 시가표준액이 2,000만 원이면 2,000만 원을 입력하세요.
          </p>
          <p>
            거래 유형이나 차량 손상에 따라 예외가 있습니다. 금액이 불확실하면 등록할 지역의 차량등록사업소에서
            과세표준을 먼저 확인하세요.{" "}
            <a className="text-blue-700 underline" href="https://www.busan.go.kr/car/crregistfeecal">부산시 과세표준 안내</a>
          </p>
        </section>
        <section className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 sm:p-6">
          <h2 className="text-lg font-semibold">과세표준 2,000만 원일 때</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-gray-600">
                <th scope="col" className="py-2 text-left">차종</th>
                <th scope="col" className="text-right">기본세율</th>
                <th scope="col" className="text-right">예상 취득세</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {examples.map(([label,vehicleType]) => {
                const result = calculateUsedCarTax({ price: 20_000_000, vehicleType });
                return (
                  <tr key={vehicleType}>
                    <th scope="row" className="py-3 pr-2 text-left font-medium">{label}</th>
                    <td className="text-right">{Math.round(result.taxRate * 100)}%</td>
                    <td className="pl-2 text-right font-semibold whitespace-nowrap">{result.totalTax.toLocaleString("ko-KR")}원</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p>
            <a className="text-blue-700 underline" href="https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1033398315">지방세법 제12조</a>
            의 세율을 과세표준에 곱하고 10원 미만은 버립니다. 취득가액이 50만 원 이하면{" "}
            <a className="text-blue-700 underline" href="https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1031175559">제17조</a>
            에 따라 취득세가 없습니다.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">전기차 감면은 언제 적용되나요?</h2>
          <p>
            <a className="text-blue-700 underline" href="https://www.law.go.kr/LSW/lsLinkCommonInfo.do?lsJoLnkSeq=1018475201">지방세특례제한법 제66조 제4항</a>
            에 따라 2026년 12월 31일까지 취득한 고시 대상 전기차는 취득세를 최대 140만 원까지 감면받습니다.
            과세표준이 3,000만 원인 대상 승용차는 210만 원에서 140만 원을 뺀 70만 원입니다.
            이후 취득분은 적용 법령을 다시 확인하세요.
          </p>
          <p>
            자동차 취득에는 지방교육세를 더하지 않습니다. 공채 매입비와 증지 비용, 다른 감면은 계산에서 제외했습니다.
            보유 중 내는 <Link className="text-blue-700 underline" href="/car-tax">자동차세</Link>는 별도로 계산하세요.
          </p>
        </section>
        <Link className="block rounded-xl bg-blue-600 py-3 text-center font-semibold text-white" href="/used-car-tax">
          내 차의 취득세 계산하기
        </Link>
      </article>
    </main>
  );
}
