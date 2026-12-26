// 평수 변환기
// 공식: 1 m² = 0.3025평
// 출처: 부산광역시 사상구 면적 환산 안내

export type AreaConverterInput = {
  value: number;
  unit: "pyeong" | "sqm" | "sqft"; // 입력 단위
};

export type AreaConverterResult = {
  inputValue: number;
  inputUnit: AreaConverterInput["unit"];
  pyeong: number; // 평 (소수점 2자리)
  sqm: number; // ㎡ (소수점 2자리)
  sqft: number; // 제곱피트 (1㎡ = 10.7639 sqft)
};

const PYEONG_TO_SQM = 1 / 0.3025;
const SQM_TO_SQFT = 1 / 0.3048 ** 2;

export function calculateAreaConverter(input: AreaConverterInput): AreaConverterResult {
  const { value, unit } = input;

  let pyeong: number;
  let sqm: number;

  if (unit === "pyeong") {
    pyeong = value;
    sqm = value * PYEONG_TO_SQM;
  } else {
    sqm = unit === "sqft" ? value / SQM_TO_SQFT : value;
    pyeong = sqm * 0.3025;
  }

  const sqft = sqm * SQM_TO_SQFT;

  return {
    inputValue: value,
    inputUnit: unit,
    pyeong: Math.round(pyeong * 100) / 100,
    sqm: Math.round(sqm * 100) / 100,
    sqft: Math.round(sqft * 100) / 100,
  };
}
