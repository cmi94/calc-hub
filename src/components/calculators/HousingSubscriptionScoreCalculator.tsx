"use client";

import { useState } from "react";
import {
  calculateHousingSubscriptionScore,
  type HousingSubscriptionScoreResult,
} from "@/lib/calculators/housingSubscriptionScore";

export default function HousingSubscriptionScoreCalculator() {
  const [zeroNoHouseScore, setZeroNoHouseScore] = useState(false);
  const [spouseYears, setSpouseYears] = useState("");
  const [noHouseYears, setNoHouseYears] = useState("");
  const [dependents, setDependents] = useState("0");
  const [subscriptionYears, setSubscriptionYears] = useState("");
  const [result, setResult] = useState<HousingSubscriptionScoreResult | null>(null);
  const [error, setError] = useState("");

  function handleCalculate() {
    const nyears = Number(noHouseYears);
    const dep = Number(dependents);
    const syears = Number(subscriptionYears);

    if (!zeroNoHouseScore && (noHouseYears === "" || !Number.isFinite(nyears) || nyears < 0)) {
      setError("무주택기간을 입력해주세요.");
      return;
    }
    if (
      subscriptionYears === "" ||
      !Number.isFinite(syears) ||
      syears < 0 ||
      Number(spouseYears) < 0 ||
      !Number.isFinite(Number(spouseYears))
    ) {
      setError("청약통장 가입기간을 0년 이상으로 입력하세요.");
      return;
    }
    setError("");
    setResult(
      calculateHousingSubscriptionScore({
        noHouseYears: nyears,
        dependents: dep,
        subscriptionYears: syears,
        zeroNoHouseScore,
        spouseYears: spouseYears === "" ? undefined : Number(spouseYears),
      }),
    );
  }

  const scoreColor = (score: number, max: number) => {
    const ratio = score / max;
    if (ratio >= 0.8) return "text-blue-600";
    if (ratio >= 0.5) return "text-yellow-600";
    return "text-gray-600";
  };

  return (
    <div className="w-full max-w-lg mx-auto space-y-6">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          handleCalculate();
        }}
        className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4"
      >
        <p className="text-sm text-gray-600">
          민영주택 일반공급 기준입니다. 모집공고일을 기준으로 인정되는 기간만 입력하세요.
        </p>
        <label className="flex gap-2 text-sm">
          <input
            type="checkbox"
            checked={zeroNoHouseScore}
            onChange={(e) => {
              setZeroNoHouseScore(e.target.checked);
              setResult(null);
              setError("");
            }}
          />
          만 30세 미만 미혼이거나 유주택으로 무주택 점수가 0점이에요.
        </label>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            무주택기간 <span className="text-xs text-gray-600">(최대 15년, 32점)</span>
          </label>
          <div className="relative">
            <input
              type="number"
              aria-label="무주택기간"
              disabled={zeroNoHouseScore}
              value={zeroNoHouseScore ? "" : noHouseYears}
              onChange={(e) => {
                setNoHouseYears(e.target.value);
                setResult(null);
                setError("");
              }}
              placeholder="예: 5"
              min="0"
              inputMode="decimal"
              step="any"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-10 text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">년</span>
          </div>
        </div>

        <p className="text-xs text-gray-600">
          만 30세 또는 그 전 혼인신고일부터 부부 모두 계속 무주택인 기간을 셉니다. 보유한 집을 나중에
          처분했다면 처분일부터 계산하세요.
        </p>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            부양가족 수 <span className="text-xs text-gray-600">(본인 제외, 6명 이상 35점)</span>
          </label>
          <select
            aria-label="부양가족 수"
            value={dependents}
            onChange={(e) => {
              setDependents(e.target.value);
              setResult(null);
              setError("");
            }}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {[0, 1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n}명{n === 6 ? " 이상" : ""}
              </option>
            ))}
          </select>
        </div>

        {/* 청약통장 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            청약통장 가입기간 <span className="text-xs text-gray-600">(최대 15년, 17점)</span>
          </label>
          <div className="relative">
            <input
              type="number"
              aria-label="청약통장 가입기간"
              value={subscriptionYears}
              onChange={(e) => {
                setSubscriptionYears(e.target.value);
                setResult(null);
                setError("");
              }}
              placeholder="예: 3"
              min="0"
              inputMode="decimal"
              step="any"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 pr-10 text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">년</span>
          </div>
          <p className="text-xs text-gray-600 mt-1">
            6개월은 0.5년으로 입력하세요. 6개월 미만 1점, 6개월 이상 1년 미만 2점, 1년부터 만 1년마다 1점씩
            올라요.
          </p>
          <label className="block text-sm mt-4">
            배우자 청약통장 가입기간 (년, 선택)
            <input
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              className="w-full border rounded-lg p-3 mt-1 text-right"
              value={spouseYears}
              onChange={(e) => {
                setSpouseYears(e.target.value);
                setResult(null);
                setError("");
              }}
              placeholder="미가입이면 비워 두세요"
            />
          </label>
          <p className="text-xs text-gray-600 mt-1">
            배우자 인정 기간의 절반을 점수로 환산해 최대 3점을 더합니다. 부부 합산 17점 한도예요.
          </p>
        </div>

        {error && (
          <p role="alert" className="text-red-700 text-sm">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors"
        >
          계산하기
        </button>
      </form>
      {result && (
        <div role="status" className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
          {/* 총점 강조 */}
          <div className="bg-blue-50 rounded-xl p-4 text-center">
            <p className="text-sm text-blue-600 font-medium mb-1">청약 가점</p>
            <p className="text-4xl font-bold text-blue-700">{result.totalScore}점</p>
            <p className="text-sm text-blue-400 mt-1">최대 84점</p>
          </div>

          {/* 항목별 */}
          <div className="space-y-3">
            {[
              { label: "무주택기간", score: result.noHouseScore, max: 32 },
              { label: "부양가족", score: result.dependentsScore, max: 35 },
              { label: "청약통장", score: result.subscriptionScore, max: 17 },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex flex-wrap gap-2 justify-between text-sm mb-1">
                  <span className="text-gray-600">{item.label}</span>
                  <span className={`font-semibold ${scoreColor(item.score, item.max)}`}>
                    {item.score}점 / {item.max}점
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all"
                    style={{ width: `${(item.score / item.max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-gray-600">
            통장 본인 {result.ownSubscriptionScore}점 + 배우자 반영 {result.spouseScore}점. 주택공급에 관한
            규칙 별표 1 기준. 실제 청약 자격 및 당첨 기준은 단지마다 다릅니다.
          </p>
        </div>
      )}
    </div>
  );
}
