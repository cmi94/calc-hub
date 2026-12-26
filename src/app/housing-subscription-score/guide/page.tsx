import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "청약 가점 계산 방법 가이드 2026 — 점수표·배점 기준",
  description: "청약 가점 3가지 항목의 배점표, 계산 방법, 배우자 통장 점수 반영 방법을 안내합니다.",
};

export default function HousingSubscriptionScoreGuidePage() {
  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-10">
        <div>
          <Link href="/housing-subscription-score" className="text-blue-600 text-sm hover:underline">
            ← 계산기로 돌아가기
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-4 mb-2">청약 가점 계산 방법 가이드 (2026년)</h1>
          <p className="text-sm text-gray-500">주택공급에 관한 규칙 별표 1 기준</p>
        </div>

        <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 space-y-3">
          <h2 className="text-lg font-semibold text-gray-900">항목별 배점</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 text-gray-600 font-medium">항목</th>
                  <th className="text-right py-2 text-gray-600 font-medium">최대 점수</th>
                  <th className="text-right py-2 text-gray-600 font-medium">기준</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr>
                  <td className="py-2">무주택기간</td>
                  <td className="text-right font-medium">32점</td>
                  <td className="text-right text-gray-500">15년 이상</td>
                </tr>
                <tr>
                  <td className="py-2">부양가족 수</td>
                  <td className="text-right font-medium">35점</td>
                  <td className="text-right text-gray-500">6명 이상</td>
                </tr>
                <tr>
                  <td className="py-2">청약통장 가입기간</td>
                  <td className="text-right font-medium">17점</td>
                  <td className="text-right text-gray-500">15년 이상</td>
                </tr>
                <tr className="font-semibold">
                  <td className="py-2">합계</td>
                  <td className="text-right text-blue-600">84점</td>
                  <td className="text-right"></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">무주택기간 점수표</h2>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {[
              ["산정 대상 아님", "0점"],
              ["1년 미만", "2점"],
              ["1년", "4점"],
              ["2년", "6점"],
              ["3년", "8점"],
              ["4년", "10점"],
              ["5년", "12점"],
              ["6년", "14점"],
              ["7년", "16점"],
              ["8년", "18점"],
              ["9년", "20점"],
              ["10년", "22점"],
              ["11년", "24점"],
              ["12년", "26점"],
              ["13년", "28점"],
              ["14년", "30점"],
              ["15년 이상", "32점"],
            ].map(([period, score]) => (
              <div
                key={period}
                className="flex flex-wrap gap-2 justify-between bg-gray-50 rounded px-3 py-1.5"
              >
                <span className="text-gray-600">{period}</span>
                <span className="font-medium">{score}</span>
              </div>
            ))}
          </div>
        </section>

        <aside className="text-sm text-gray-700 leading-relaxed space-y-3">
          <p>
            만 30세 미만 미혼이거나 유주택이면 무주택기간은 0점입니다. 일반적으로 만 30세부터, 그 전에
            혼인했다면 혼인신고일부터 셉니다. 이후 본인이나 배우자가 집을 소유했다면 가장 최근에 무주택이 된
            날부터 계산합니다.
          </p>
          <p>
            부양가족은 신청자를 빼고 인정되는 인원만 넣습니다. 0명이 5점이고 한 명마다 5점을 더해 최대
            35점입니다. 부모 등 직계존속의 거주 요건과 주택 소유 여부를 공고문에서 확인하세요.
          </p>
          <p>
            청약통장은 가입 6개월 미만 1점, 6개월 이상 1년 미만 2점, 1년 이상 2년 미만 3점입니다. 이후 만
            1년마다 1점씩 더합니다. 배우자의 가입 인정기간은 절반으로 계산해 최대 3점을 합산하며 부부 합계는
            17점을 넘지 않습니다.
          </p>
          <a
            className="block text-blue-700 underline"
            href="https://www.law.go.kr/LSW/flDownload.do?flNm=%EA%B0%80%EC%A0%90%EC%A0%9C+%EC%A0%81%EC%9A%A9%EA%B8%B0%EC%A4%80%28%EC%A0%9C2%EC%A1%B0%EC%A0%9C8%ED%98%B8+%EA%B4%80%EB%A0%A8%29&flSeq=171703165#page=3"
          >
            주택공급에 관한 규칙 별표 1 (PDF)
          </a>
        </aside>
        <div className="text-center">
          <Link
            href="/housing-subscription-score"
            className="inline-block bg-blue-600 text-white font-semibold px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            청약 가점 바로 계산하기
          </Link>
        </div>
      </div>
    </main>
  );
}
