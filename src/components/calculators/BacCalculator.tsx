"use client";

import { useState } from "react";
import { calculateBac, type BacResult, type DrinkItem } from "@/lib/calculators/bac";

const PRESET_DRINKS = [
  { name: "소주 (1병)", volumeMl: 360, alcoholPct: 19 },
  { name: "맥주 (500mL)", volumeMl: 500, alcoholPct: 5 },
  { name: "와인 (1잔)", volumeMl: 150, alcoholPct: 12 },
  { name: "막걸리 (1병)", volumeMl: 750, alcoholPct: 6 },
  { name: "양주 (1잔)", volumeMl: 45, alcoholPct: 40 },
];

type DrinkEntry = DrinkItem & { name: string };

export default function BacCalculator() {
  const [gender, setGender] = useState<"male" | "female">("male");
  const [weightKg, setWeightKg] = useState("");
  const [hoursElapsed, setHoursElapsed] = useState("0");
  const [drinks, setDrinks] = useState<DrinkEntry[]>([]);
  const [result, setResult] = useState<BacResult | null>(null);
  const [error, setError] = useState("");

  function updateDrinkCount(idx: number, count: number) {
    setDrinks((prev) => prev.map((d, i) => i === idx ? { ...d, count } : d));
    setError("");
    setResult(null);
  }

  function addPreset(preset: typeof PRESET_DRINKS[0]) {
    setDrinks((prev) => {
      const existing = prev.findIndex((d) => d.name === preset.name);
      if (existing >= 0) {
        return prev.map((d, i) => i === existing ? { ...d, count: d.count + 1 } : d);
      }
      return [...prev, { ...preset, count: 1 }];
    });
    setError("");
    setResult(null);
  }

  function removeDrink(idx: number) {
    setDrinks((prev) => prev.filter((_, i) => i !== idx));
    setError("");
    setResult(null);
  }

  function handleCalculate() {
    const w = parseFloat(weightKg);
    const h = parseFloat(hoursElapsed);
    if (!Number.isFinite(w) || w < 20 || w > 500) {
      setError("체중은 20~500kg 범위로 입력해 주세요.");
      return;
    }
    if (!Number.isFinite(h) || h < 0) {
      setError("경과 시간을 입력해주세요.");
      return;
    }
    const activeDrinks = drinks.filter((d) => d.count > 0);
    if (!activeDrinks.length) { setError("마신 음료를 하나 이상 추가해 주세요."); return; }
    setError("");
    setResult(calculateBac({ gender, weightKg: w, drinks: activeDrinks, hoursElapsed: h }));
  }

  return (
    <div className="w-full max-w-lg mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
        {/* 성별 */}
        <div className="flex gap-3">
          <button
            onClick={() => { setGender("male"); setError(""); setResult(null); }}
            className={`flex-1 py-2 rounded-lg border font-medium text-sm transition-colors ${gender === "male" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"}`}
          >
            남성
          </button>
          <button
            onClick={() => { setGender("female"); setError(""); setResult(null); }}
            className={`flex-1 py-2 rounded-lg border font-medium text-sm transition-colors ${gender === "female" ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"}`}
          >
            여성
          </button>
        </div>

        {/* 체중 / 경과시간 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">체중 (kg)</label>
            <input
              type="number"
              value={weightKg}
              onChange={(e) => { setWeightKg(e.target.value); setError(""); setResult(null); }}
              placeholder="예: 70"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">마신 뒤 시간 (h)</label>
            <input
              type="number"
              value={hoursElapsed}
              onChange={(e) => { setHoursElapsed(e.target.value); setError(""); setResult(null); }}
              placeholder="0"
              step="0.5"
              min="0"
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* 음료 프리셋 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">음료 추가</label>
          <p className="mb-2 text-xs text-gray-600">제품별 실제 도수가 다를 수 있어요. 선택한 항목을 다시 누르면 수량이 늘어요.</p>
          <div className="flex flex-wrap gap-2">
            {PRESET_DRINKS.map((p) => (
              <button
                key={p.name}
                onClick={() => addPreset(p)}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-blue-50 hover:border-blue-400 transition-colors"
              >
                + {p.name} · {p.alcoholPct}%
              </button>
            ))}
          </div>
        </div>

        {/* 음료 목록 */}
        {drinks.length > 0 && (
          <div className="space-y-2">
            {drinks.map((drink, idx) => (
              <div key={idx} className="flex items-center gap-3 text-sm">
                <span className="flex-1 text-gray-700">{drink.name}<small className="block">{drink.volumeMl}mL · {drink.alcoholPct}%</small></span>
                <div className="flex items-center gap-1">
                  <button
                    aria-label={drink.name+" 수량 줄이기"}
                    onClick={() => drink.count > 1 ? updateDrinkCount(idx, drink.count - 1) : removeDrink(idx)}
                    className="w-7 h-7 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                  >
                    -
                  </button>
                  <span className="w-6 text-center font-semibold">{drink.count}</span>
                  <button
                    aria-label={drink.name+" 수량 늘리기"}
                    onClick={() => updateDrinkCount(idx, drink.count + 1)}
                    className="w-7 h-7 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-100"
                  >
                    +
                  </button>
                </div>
                <button aria-label={drink.name+" 삭제"} onClick={() => removeDrink(idx)} className="text-gray-400 hover:text-red-500 text-xs">삭제</button>
              </div>
            ))}
          </div>
        )}

        {error && <p role="alert" className="text-red-700 text-sm">{error}</p>}

        <button
          onClick={handleCalculate}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors"
        >
          추정치 계산하기
        </button>
      </div>

      {result && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
          <div className="rounded-xl p-4 text-center bg-amber-50 text-amber-950" role="status">
            <p className="text-sm font-medium mb-1">혈중알코올농도 추정치 (BAC)</p>
            <p className="text-4xl font-bold">{result.currentBac.toFixed(3)}%</p>
            <p className="text-sm font-semibold mt-2">{result.warning}</p>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">총 알코올 섭취량</span>
              <span className="font-semibold">{result.totalAlcoholGrams}g</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100">
              <span className="text-gray-600">이론상 최고 BAC</span>
              <span className="font-semibold">{result.peakBac.toFixed(3)}%</span>
            </div>
          </div>

          <p className="text-sm text-gray-600">
            Widmark 공식 기반 추정치. 개인 대사 능력·음식 섭취·건강 상태에 따라 실제 수치가 크게 다를 수 있습니다.
            도로교통법 제44조의 0.03% 기준은 실제 측정값에 관한 것입니다. 이동할 때는 대중교통이나 대리운전을 이용하세요.
          </p>
        </div>
      )}
    </div>
  );
}
