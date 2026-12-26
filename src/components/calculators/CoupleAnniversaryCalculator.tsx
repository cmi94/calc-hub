"use client";
import { pastDate, seoulDate } from "@/lib/utils/civilDate";

import { useState } from "react";
import {
  calculateCoupleAnniversary,
  type CoupleAnniversaryResult,
  type Anniversary,
} from "@/lib/calculators/coupleAnniversary";
import DateInput from "@/components/ui/DateInput";

export default function CoupleAnniversaryCalculator() {
  const [startDate, setStartDate] = useState("");
  const [result, setResult] = useState<CoupleAnniversaryResult | null>(null);
  const [error, setError] = useState("");

  function handleCalculate() {
    if (!startDate) {
      setError("사귀기 시작한 날짜를 입력해주세요.");
      return;
    }
    if (!pastDate(startDate)) {
      setError("오늘까지 실제로 있는 날짜를 입력해 주세요.");
      return;
    }
    setError("");
    setResult(calculateCoupleAnniversary({ startDate }));
  }

  return (
    <div className="w-full max-w-lg mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">사귀기 시작한 날 (1일차)</label>
          <DateInput
            value={startDate}
            onChange={(v) => {
              setStartDate(v);
              setResult(null);
              setError("");
            }}
            max={seoulDate()}
            focusColor="pink"
          />
        </div>

        {error && (
          <p role="alert" className="text-red-500 text-sm">
            {error}
          </p>
        )}

        <button
          onClick={handleCalculate}
          className="w-full bg-pink-600 hover:bg-pink-700 text-white font-semibold py-3 rounded-lg transition-colors"
        >
          기념일 계산하기
        </button>
      </div>

      {result && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
          <div className="bg-pink-50 rounded-xl p-5 text-center border border-pink-200">
            <p className="text-sm font-medium text-pink-600 mb-1">오늘까지</p>
            <p className="text-5xl font-bold text-pink-700">
              {result.currentDays.toLocaleString("ko-KR")}일째
            </p>
            <p className="text-sm text-gray-500 mt-2">{startDate} 시작</p>
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-700 mb-3">다가오는 기념일과 지난 기록</p>
            <div className="space-y-2">
              {[...result.anniversaries]
                .sort((a, b) => Number(a.isPast) - Number(b.isPast))
                .map((ann: Anniversary, i: number) => (
                  <div
                    key={i}
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      ann.isPast ? "bg-gray-50 border-gray-100 opacity-50" : "bg-pink-50 border-pink-100"
                    }`}
                  >
                    <div>
                      <span
                        className={`text-sm font-semibold ${ann.isPast ? "text-gray-500" : "text-pink-700"}`}
                      >
                        {ann.label}
                      </span>
                      <p className="text-xs text-gray-400 mt-0.5">{ann.date}</p>
                    </div>
                    {!ann.isPast && (
                      <span className="text-xs bg-pink-100 text-pink-600 font-semibold px-2 py-1 rounded-full">
                        {ann.daysUntil === 0 ? "오늘" : "D-" + ann.daysUntil}
                      </span>
                    )}
                    {ann.isPast && <span className="text-xs text-gray-400">지남</span>}
                  </div>
                ))}
            </div>
          </div>

          <p className="text-xs text-gray-400">
            첫날을 1일로 세고, 주년은 매년 같은 날짜로 표시해요. 2월 29일은 평년에 2월 28일로 봅니다.
          </p>
        </div>
      )}
    </div>
  );
}
