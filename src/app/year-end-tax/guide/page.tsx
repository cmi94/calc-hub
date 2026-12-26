import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "연말정산 간편 가이드 2026 — 공제 항목·환급 방법",
  description: "연말정산 근로소득공제, 인적공제, 세액공제 항목과 절세 방법을 안내합니다. 소득세법 기준.",
};

export default function YearEndTaxGuidePage() {
  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-10">
        <div>
          <Link href="/year-end-tax" className="text-blue-600 text-sm hover:underline">
            ← 계산기로 돌아가기
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-4 mb-2">연말정산 간편 가이드 (2026년)</h1>
          <p className="text-sm text-gray-500">소득세법 제47조·제50조·제55조·제59조 기준</p>
        </div>

        <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 space-y-3">
          <h2 className="text-lg font-semibold text-gray-900">연말정산 계산 흐름</h2>
          <div className="space-y-2 text-sm">
            {[
              { step: "①", label: "총급여", desc: "비과세를 뺀 연간 급여·상여" },
              { step: "②", label: "근로소득공제", desc: "소득 구간별 공제 (최대 2,000만원)" },
              { step: "③", label: "근로소득금액", desc: "① - ②" },
              { step: "④", label: "종합소득공제", desc: "인적공제·4대보험·신용카드 등" },
              { step: "⑤", label: "과세표준", desc: "③ - ④" },
              { step: "⑥", label: "산출세액", desc: "⑤에 누진세율 적용" },
              { step: "⑦", label: "세액공제", desc: "근로소득·자녀·의료비·교육비·기부금 등" },
              { step: "⑧", label: "결정세액", desc: "⑥ - ⑦" },
              { step: "⑨", label: "환급 또는 추납", desc: "이미 낸 세금 − (⑧ + 지방소득세)" },
            ].map((item) => (
              <div key={item.step} className="flex gap-3 items-start">
                <span className="text-blue-600 font-bold w-6 flex-shrink-0">{item.step}</span>
                <span className="font-medium w-28 flex-shrink-0">{item.label}</span>
                <span className="text-gray-500">{item.desc}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">주요 소득공제 항목</h2>
          <div className="divide-y divide-gray-100 text-sm">
            {[
              { label: "기본공제 (1인당)", amount: "150만원" },
              { label: "국민연금", amount: "납부액 전액" },
              { label: "건강보험·고용보험", amount: "납부액 전액" },
              { label: "신용카드 (총급여 25% 초과분)", amount: "일반 사용분 15%" },
              { label: "체크카드·현금영수증 (초과분)", amount: "30% 공제" },
            ].map((row) => (
              <div key={row.label} className="flex flex-wrap gap-2 justify-between py-2.5">
                <span className="text-gray-700">{row.label}</span>
                <span className="font-semibold text-green-600">{row.amount}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">주요 세액공제 항목</h2>
          <div className="divide-y divide-gray-100 text-sm">
            {[
              { label: "근로소득세액공제", amount: "산출세액 55%~30%, 최대 74만" },
              { label: "자녀세액공제", amount: "1명 25만, 2명 55만, 이후 1명당 40만" },
              { label: "의료비 (총급여 3% 초과분)", amount: "일반 부양가족 700만원 한도 × 15%" },
              { label: "교육비", amount: "공제 대상 지출액 × 15%" },
              { label: "일반·특례 기부금", amount: "1천만 이하 15%, 초과 30%" },
            ].map((row) => (
              <div key={row.label} className="flex flex-wrap gap-2 justify-between py-2.5">
                <span className="text-gray-700">{row.label}</span>
                <span className="font-semibold text-green-600">{row.amount}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 space-y-3">
          <h2 className="text-lg font-semibold text-gray-900">입력 전 확인할 점</h2>
          <ul className="text-sm text-gray-700 space-y-2 list-disc list-inside leading-relaxed">
            <li>
              총급여 7천만원 이하의 카드 기본한도는 300만원으로, 기본공제 자녀 등 1명당 50만원을 최대 두
              명까지 더합니다. 7천만원 초과 시 기본 250만원에 1명당 25만원씩 최대 두 명까지 더합니다.
            </li>
            <li>
              일반적으로 2006~2016년생 기본공제 자녀·손자녀가 2026년 자녀세액공제 대상입니다. 2017년생은
              경과규정에서 제외됩니다.
            </li>
            <li>
              실손보험금으로 보전받은 의료비를 빼고 실제 부담한 금액을 적습니다. 본인 등의 15% 대상 의료비는
              700만원 한도를 적용하지 않습니다.
            </li>
            <li>
              교육비와 기부금은 자격과 한도를 확인한 공제 대상 금액만 넣습니다. 주택자금·월세,
              전통시장·대중교통 등 추가 공제, 연금계좌는 반영하지 않습니다.
            </li>
          </ul>
        </section>

        <aside className="text-sm text-gray-700 leading-relaxed space-y-3">
          <p>
            건강·고용보험료 소득공제와 의료비·교육비·기부금 세액공제를 적용한 경우, 이를 빼고 표준세액공제
            13만원을 적용한 경우를 비교해 세금이 적은 쪽을 보여줍니다. 둘 모두 국민연금은 반영합니다.
          </p>
          <a
            className="block text-blue-700 underline"
            href="https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?nttSn=1356780"
          >
            국세청 2026년 귀속 연말정산 변경점
          </a>
        </aside>
        <div className="text-center">
          <Link
            href="/year-end-tax"
            className="inline-block bg-blue-600 text-white font-semibold px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            연말정산 바로 계산하기
          </Link>
        </div>
      </div>
    </main>
  );
}
