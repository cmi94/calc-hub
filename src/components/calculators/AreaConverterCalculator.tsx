"use client";

import { useState } from "react";
import { calculateAreaConverter, type AreaConverterInput } from "@/lib/calculators/areaConverter";
const units = [
  ["sqm", "제곱미터", "㎡"],
  ["pyeong", "평", "평"],
  ["sqft", "제곱피트", "ft²"],
] as const;
export default function AreaConverterCalculator() {
  const [unit, setUnit] = useState<AreaConverterInput["unit"]>("sqm");
  const [raw, setRaw] = useState("");
  const value = Number(raw);
  const invalid = raw !== "" && (!Number.isFinite(value) || value < 0 || value > Number.MAX_SAFE_INTEGER);
  const result = raw !== "" && !invalid ? calculateAreaConverter({ unit, value }) : null;
  return (
    <div className="space-y-6 max-w-lg mx-auto text-sm text-gray-700">
      <p>칸 하나에 면적을 입력하면 다른 두 단위로 바로 바꿔요. 결과는 소수점 둘째 자리까지 반올림합니다.</p>
      <div className="grid gap-3">
        {units.map(([id, name, label]) => (
          <label key={id} className="block font-medium">
            {name}
            <span className="relative block mt-1">
              <input
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                aria-label={name}
                value={unit === id ? raw : (result?.[id] ?? "")}
                onChange={(e) => {
                  setUnit(id);
                  setRaw(e.target.value);
                }}
                className="w-full rounded-lg border border-gray-300 p-3 pr-14 text-right text-lg"
              />
              <span className="absolute right-4 top-4">{label}</span>
            </span>
          </label>
        ))}
      </div>
      {invalid && (
        <p role="alert" className="text-red-700">
          0 이상의 면적을 입력하세요.
        </p>
      )}
      <div role="status" className="rounded-xl p-4 text-blue-800 bg-blue-50 font-semibold break-words">
        {result
          ? units.map(([id, , label]) => result[id].toLocaleString("ko-KR") + " " + label).join(" ≈ ")
          : "자주 찾는 면적을 아래에서 골라 보세요."}
      </div>
      <div className="flex flex-wrap gap-2">
        {[59, 74, 84, 102, 114].map((n) => (
          <button
            type="button"
            key={n}
            onClick={() => {
              setUnit("sqm");
              setRaw(String(n));
            }}
            className="border p-3 rounded-lg hover:bg-blue-50"
          >
            {n}㎡
          </button>
        ))}
        <button type="button" className="underline p-3" onClick={() => setRaw("")}>
          지우기
        </button>
      </div>
      <p>
        1㎡는 0.3025평입니다. 아파트 전용면적과 공용면적을 포함한 공급면적은 다르니 같은 종류끼리 비교하세요.
      </p>
      <h2 className="font-bold text-lg">자주 찾는 평수</h2>
      <div>
        {[10, 20, 25, 30, 33, 40, 50, 60, 85].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => {
              setUnit("pyeong");
              setRaw(String(n));
            }}
            className="w-full border-b flex justify-between py-3 hover:bg-blue-50"
          >
            <span>{n}평</span>
            <b>{calculateAreaConverter({ unit: "pyeong", value: n }).sqm} ㎡</b>
          </button>
        ))}
      </div>
    </div>
  );
}
