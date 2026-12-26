import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "부동산 취득세 계산 방법 가이드 2026 — 주택수·조정지역별 세율표",
  description:
    "주택 취득세 세율표, 6억~9억 누진 계산 방법, 조정대상지역 중과세율, 지방교육세·농어촌특별세 계산 방법을 설명합니다.",
};

const TAX_RATES = [
  { case: "1주택 (6억 이하)", adjusted: "1%", notAdjusted: "1%" },
  { case: "1주택 (6억 초과~9억)", adjusted: "1~3%", notAdjusted: "1~3%" },
  { case: "1주택 (9억 초과)", adjusted: "3%", notAdjusted: "3%" },
  { case: "2주택", adjusted: "8%", notAdjusted: "1~3%" },
  { case: "3주택", adjusted: "12%", notAdjusted: "8%" },
  { case: "4주택 이상", adjusted: "12%", notAdjusted: "12%" },
  { case: "법인", adjusted: "12%", notAdjusted: "12%" },
];

const FAQS = [
  {
    q: "취득세는 언제 납부하나요?",
    a: "일반 주택 매매는 원칙적으로 취득일부터 60일 안에 신고·납부합니다. 그 전에 등기하는 경우 등기 접수일까지 납부해야 합니다.",
  },
  {
    q: "일시적 2주택은 중과세를 피할 수 있나요?",
    a: "일시적 2주택 요건과 기존 주택 처분 기한을 충족하면 가능할 수 있습니다. 이 계산기는 특례를 자동 판정하지 않으므로 관할 시·군·구에 적용 여부를 확인하세요.",
  },
  {
    q: "생애최초 주택 구입 감면이 있나요?",
    a: "대상 주택과 취득자, 실거주 등 요건에 따라 감면이 달라집니다. 이 계산기는 감면 전 금액을 계산합니다.",
  },
  {
    q: "농어촌특별세는 왜 부과되나요?",
    a: "일반적으로 전용면적이 85㎡를 초과하면 적용됩니다. 수도권 밖 도시지역이 아닌 읍·면은 100㎡ 기준입니다. 세율은 아래 표의 취득 구분에 따라 달라집니다.",
  },
  {
    q: "조정대상지역은 어디인가요?",
    a: "지역 지정은 바뀔 수 있어요. 취득일 당시 주택 소재지에 적용되는 국토교통부 고시와 경과규정을 확인하세요.",
  },
];

export default function PropertyAcquisitionTaxGuidePage() {
  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-10">
        <div>
          <Link href="/property-acquisition-tax" className="text-blue-600 text-sm hover:underline">
            ← 계산기로 돌아가기
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-4 mb-2">
            부동산 취득세 계산 방법 가이드 (2026년)
          </h1>
          <p className="text-sm text-gray-500">2026년 12월 · 지방세법 제11조 기준</p>
        </div>

        {/* 세율표 */}
        <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">주택 취득세율표</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 text-gray-600 font-medium">구분</th>
                  <th className="text-right py-2 text-gray-600 font-medium">조정대상지역</th>
                  <th className="text-right py-2 text-gray-600 font-medium">비조정</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {TAX_RATES.map((row) => (
                  <tr key={row.case}>
                    <td className="py-2 text-gray-800">{row.case}</td>
                    <td className="text-right text-red-700 font-medium">{row.adjusted}</td>
                    <td className="text-right">{row.notAdjusted}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 누진 계산 공식 */}
        <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 space-y-3">
          <h2 className="text-lg font-semibold text-gray-900">6억~9억 구간 누진 계산</h2>
          <div className="bg-gray-50 rounded-xl p-4 font-mono text-sm text-gray-800">
            세율(%) = 취득가액(억) × 2/3 − 3
          </div>
          <p className="text-gray-700 text-sm leading-relaxed">
            예를 들어 7억원에 첫 주택을 사면 계산한 세율을 소수점 넷째 자리까지 반올림한 0.0167, 즉 1.67%를
            적용합니다. 취득세는 11,690,000원입니다.
          </p>
          <p className="text-xs text-gray-600">지방세법 제11조 제1항 제8호</p>
        </section>

        {/* 추가 세목 */}
        <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 space-y-3">
          <h2 className="text-lg font-semibold text-gray-900">추가 세목</h2>
          <div className="space-y-3 text-sm text-gray-700">
            <div className="flex gap-3">
              <span className="font-medium w-28 shrink-0">지방교육세</span>
              <span>일반은 취득세의 10%, 중과는 취득가액의 0.4%</span>
            </div>
            <div className="flex gap-3">
              <span className="font-medium w-28 shrink-0">농어촌특별세</span>
              <span>
                면적 기준 초과 시 취득가액의 0.2%입니다. 중과 8%에는 0.6%, 중과 12%에는 1%를 적용합니다.
              </span>
            </div>
          </div>
        </section>

        {/* 계산 예시 */}
        <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">계산 예시</h2>
          <p className="text-sm text-gray-500">서울 소재 84㎡ 아파트 6억 취득, 1주택자</p>
          <div className="space-y-2 text-sm">
            <div className="flex flex-wrap gap-2 justify-between">
              <span className="text-gray-600">취득세 (6억 × 1%)</span>
              <span>6,000,000원</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between">
              <span className="text-gray-600">지방교육세 (600만 × 10%)</span>
              <span>600,000원</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between">
              <span className="text-gray-600">농어촌특별세 (85㎡ 이하)</span>
              <span>0원</span>
            </div>
            <div className="flex flex-wrap gap-2 justify-between font-semibold border-t border-gray-200 pt-2">
              <span>합계</span>
              <span className="text-blue-600">6,600,000원</span>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">자주 묻는 질문</h2>
          <div className="space-y-4">
            {FAQS.map((faq) => (
              <div key={faq.q}>
                <p className="font-medium text-gray-800">Q. {faq.q}</p>
                <p className="text-gray-600 text-sm mt-1 leading-relaxed">A. {faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        <aside className="text-sm text-gray-700 leading-relaxed space-y-3">
          <p>
            주택 수는 이번 취득분을 포함합니다. 분양권·입주권이나 중과에서 제외되는 주택이 있다면 취득일 기준
            세대의 주택 수를 먼저 확인하세요.
          </p>
          <a
            className="block text-blue-700 underline"
            href="https://etax.seoul.go.kr/AcqutaxCalcAction.view?gl_gubun=l&gnb_id=0610&lnb_id=0610"
          >
            서울시 ETAX 주택 취득세 계산
          </a>
        </aside>
        <div className="text-center">
          <Link
            href="/property-acquisition-tax"
            className="inline-block bg-blue-600 text-white font-semibold px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            취득세 바로 계산하기
          </Link>
        </div>
      </div>
    </main>
  );
}
