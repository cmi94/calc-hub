import { amortize } from "./mortgage";

// 자동차 할부 계산기
// 공식: 원리금균등상환 (PMT 공식)

export type CarInstallmentInput = {
  vehiclePrice: number;   // 차량 가격 (원)
  downPaymentPct: number; // 선수금 비율 (%, 예: 20)
  annualRate: number;     // 연 금리 (%, 예: 6.5)
  termMonths: number;     // 할부 기간 (개월, 예: 36)
};

export type CarInstallmentResult = {
  vehiclePrice: number;
  downPayment: number;  // 선수금
  loanAmount: number;     // 할부원금
  monthlyPayment: number; // 월납입금
  totalPayment: number;   // 총납입금 (할부만)
  totalInterest: number;  // 총이자
  totalCost: number;      // 선수금 + 총납입금
};

export function calculateCarInstallment(input: CarInstallmentInput): CarInstallmentResult {
  const { vehiclePrice, downPaymentPct, annualRate, termMonths } = input;

  if (!Number.isSafeInteger(vehiclePrice) || vehiclePrice<=0 || vehiclePrice>100_000_000_000_000 ||
      !Number.isFinite(downPaymentPct) || downPaymentPct<0 || downPaymentPct>100 ||
      !Number.isInteger(termMonths) || termMonths<1 || termMonths>120) {
    throw new RangeError("차량 가격, 선수금 비율과 할부 개월 수를 확인해 주세요.");
  }
  // 선수금
  const downPayment = Math.round(vehiclePrice * (downPaymentPct / 100));

  // 할부원금
  const loanAmount = vehiclePrice - downPayment;

  const {monthlyPayment,totalPayment,totalInterest}=amortize(loanAmount,annualRate,termMonths);
  const totalCost = downPayment + totalPayment;

  return {
    vehiclePrice,
    downPayment,
    loanAmount,
    monthlyPayment,
    totalPayment,
    totalInterest,
    totalCost,
  };
}
