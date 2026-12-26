import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "전세대출 이자 계산 방법 가이드 2026 — 종류·한도·금리 비교",
  description: "전세대출 월평균 이자와 기간 전체 이자, 상품별 한도와 보증료 확인 방법을 설명합니다.",
};

const FAQS = [
  {
    q: "전세대출과 주택담보대출의 차이는?",
    a: "전세대출은 임차보증금 마련에, 주택담보대출은 주택을 담보로 한 자금 마련에 사용합니다. 이 계산기는 전세대출에서 이자만 내다가 만기에 원금을 갚는 경우를 가정합니다.",
  },
  {
    q: "버팀목 전세대출 대상은 누구인가요?",
    a: "무주택 여부, 세대주 요건, 부부합산 소득과 순자산 등을 심사합니다. 청년·신혼부부 등 대상에 따라 달라지므로 주택도시기금에서 신청일 기준 해당 상품 안내를 확인하세요.",
  },
  {
    q: "전세대출 한도는 어떻게 되나요?",
    a: "보증기관과 금융회사에서 임차보증금, 주택 소재지와 종류, 소득과 부채 등을 심사합니다. 계산기에 넣는 금액은 예상 원금이며 보증 한도와 대출 가능액은 별도 확인이 필요합니다.",
  },
  {
    q: "전세보증보험이란 무엇인가요?",
    a: "임대인이 보증금을 반환하지 못할 때 약관과 한도에 따라 보증금 반환을 보장하는 상품입니다. 대출을 위한 보증과 다르므로 보증 범위, 신청 기한, 보증료를 해당 보증기관에서 확인하세요.",
  },
];

export default function JeonseLoanGuidePage() {
  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-10">
        <div>
          <Link href="/jeonse-loan" className="text-blue-600 text-sm hover:underline">← 계산기로 돌아가기</Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-4 mb-2">전세대출 이자 계산 방법 가이드 (2026년)</h1>
          <p className="text-sm text-gray-500">2026년 12월 확인</p>
        </div>

        <section className="bg-white rounded-2xl border border-gray-200 p-6 space-y-3">
          <h2 className="text-lg font-semibold">계산 공식</h2>
          <div className="bg-gray-50 rounded-xl p-4 font-mono text-sm text-gray-800">
            월 이자 = 대출금액 × 연 금리 ÷ 12
          </div>
          <p className="text-gray-700 text-sm leading-relaxed">
            전세대출은 만기까지 이자만 납부하고 원금은 만기에 일시 상환합니다. 월 부담이 주택담보대출보다 낮지만, 만기 시 원금 전액을 마련해야 합니다.
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold">금리별 월 이자 예시</h2>
          <p className="text-sm text-gray-500">대출금액 2억원 기준</p>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2 text-gray-600 font-medium">연 금리</th>
                <th className="text-right py-2 text-gray-600 font-medium">월 이자</th>
                <th className="text-right py-2 text-gray-600 font-medium">연 이자</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {[
                { rate: "2.5%", monthly: "416,667원", annual: "5,000,000원" },
                { rate: "3.0%", monthly: "500,000원", annual: "6,000,000원" },
                { rate: "3.5%", monthly: "583,333원", annual: "7,000,000원" },
                { rate: "4.0%", monthly: "666,667원", annual: "8,000,000원" },
              ].map((row) => (
                <tr key={row.rate}>
                  <td className="py-2 font-medium">{row.rate}</td>
                  <td className="text-right text-blue-600 font-semibold">{row.monthly}</td>
                  <td className="text-right">{row.annual}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold">자주 묻는 질문</h2>
          <p className="text-sm text-blue-700">
            <a className="underline" href="https://nhuf.molit.go.kr/FP/FP05/FP0502/FP05020101.jsp">주택도시기금 버팀목 대출 요건</a> · <a className="underline" href="https://www.khug.or.kr/hug/web/ig/dr/igdr000003.jsp">HUG 반환보증 안내</a>
          </p>
          <div className="space-y-4">
            {FAQS.map((faq) => (
              <div key={faq.q}>
                <p className="font-medium text-gray-800">Q. {faq.q}</p>
                <p className="text-gray-600 text-sm mt-1 leading-relaxed">A. {faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="text-center">
          <Link href="/jeonse-loan" className="inline-block bg-blue-600 text-white font-semibold px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors">
            전세대출 이자 바로 계산하기
          </Link>
        </div>
      </div>
    </main>
  );
}
