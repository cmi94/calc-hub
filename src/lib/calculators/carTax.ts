// 자동차세 계산기
// 지방세법 제127조 (과세표준 및 세율)
// 출처: 위택스 https://www.wetax.go.kr
//       지방세법 https://www.law.go.kr/법령/지방세법

export type CarType =
  | "passenger"    // 승용차 (비영업용)
  | "passenger-business" // 승용차 (영업용)
  | "van"          // 승합차 (비영업용)
  | "van-business" // 승합차 (영업용)
  | "truck"        // 화물차
  | "special";     // 특수차

export type CarTaxInput = {
  carType: CarType;
  displacement: number;  // 배기량 (cc), 전기차는 0
  vehicleAge: number;    // 차령 (년수, 1년차 = 1)
  size?: "small" | "large"; // 일반버스 및 비영업용 특수차
  loadKg?: number; // 비영업용 화물차의 적재정량
  isElectric?: boolean;  // 전기차 여부
};

export type CarTaxResult = {
  annualTax: number;         // 연간 자동차세
  educationTax: number;      // 지방교육세 (자동차세의 30%)
  totalTax: number;          // 자동차세 + 지방교육세
  baseRate: number;          // 기본 cc당 세액 (원/cc)
  baseTax: number;           // 차령 경감 전 세액
  reductionRate: number;     // 차령 경감율 (0~0.5)
  reductionAmount: number;   // 경감액
  firstHalf: number;         // 1기분 (1~6월분, 6월 납부)
  secondHalf: number;        // 2기분 (7~12월분, 12월 납부)
};

// 비영업용 승용차 cc당 세액 (지방세법 제127조 별표)
// 1000cc 이하: 80원/cc, 1600cc 이하: 140원/cc, 초과: 200원/cc
function getPassengerRate(cc: number): number {
  if (cc <= 1000) return 80;
  if (cc <= 1600) return 140;
  return 200;
}

// 영업용 승용차 (택시 등)
function getPassengerBusinessRate(cc: number): number {
  if (cc <= 1600) return 18;
  if (cc <= 2000) return 19;
  if (cc <= 2500) return 19;
  return 24;
}

// 비영업용 화물차, 적재정량별 연세액
function truckTax(kg:number) {
  if (!Number.isSafeInteger(kg) || kg<=0 || kg>10_000) throw new RangeError("적재정량은 1~10,000kg입니다.");
  return [[1000,28500],[2000,34500],[3000,48000],[4000,63000],[5000,79500],[8000,130500],[10000,157500]]
    .find(([limit])=>kg<=limit)![1];
}

// 차령 경감율: 3년차부터 매년 5% 감, 최대 50%
// (지방세법 시행령 제125조)
export function getReductionRate(vehicleAge: number): number {
  if (vehicleAge <= 2) return 0;
  const years = vehicleAge - 2; // 3년차부터 카운트
  return Math.min(Math.round(years * 5) / 100, 0.50);
}

export function calculateCarTax(input: CarTaxInput): CarTaxResult {
  const { carType, displacement, vehicleAge, isElectric = false } = input;

  let baseTax: number;
  let baseRate: number = 0;

  const passenger = carType==="passenger" || carType==="passenger-business";
  if (isElectric && !passenger) throw new RangeError("전기 승용차를 선택해 주세요.");
  if (passenger && !isElectric) {
    if (!Number.isSafeInteger(displacement) || displacement<=0 || displacement>100000) throw new RangeError("배기량을 확인하세요.");
    baseRate=carType==="passenger" ? getPassengerRate(displacement) : getPassengerBusinessRate(displacement);
    baseTax=baseRate*displacement;
  } else if (isElectric) {
    baseTax=carType==="passenger" ? 100_000 : 20_000;
  } else if(carType==="van"){
    baseTax=input.size==="large" ? 115_000 : 65_000;
  } else if(carType==="van-business"){
    baseTax=input.size==="large" ? 42_000 : 25_000;
  } else if(carType==="truck") {
    baseTax=truckTax(input.loadKg ?? 0);
  } else if(carType==="special"){
    baseTax=input.size==="large" ? 157_500 : 58_500;
  } else throw new RangeError("차종을 확인해 주세요.");

  const ageApplies=carType==="passenger"&&!isElectric;
  if(ageApplies&&(!Number.isSafeInteger(vehicleAge)||vehicleAge<1)) throw new RangeError("차령을 확인하세요.");
  const reductionRate = ageApplies ? getReductionRate(vehicleAge) : 0;
  const reductionAmount = Math.floor(baseTax*Math.round(reductionRate*100)/100);
  const annualTax = baseTax - reductionAmount;
  const educationTax = carType==="passenger" ? Math.floor(annualTax*3/10) : 0;
  const totalTax = annualTax + educationTax;
  // 자동차세 본세가 10만 원 이하면 1기 일괄 부과를 가정. 연납 공제는 별도.
  const firstHalf = annualTax<=100_000 ? totalTax : Math.round(totalTax / 2);
  const secondHalf = totalTax - firstHalf;

  return {
    annualTax,
    educationTax,
    totalTax,
    baseRate,
    baseTax,
    reductionRate,
    reductionAmount,
    firstHalf,
    secondHalf,
  };
}
