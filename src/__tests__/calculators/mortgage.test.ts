import { describe, it, expect } from "vitest";
import { calculateMortgage, yearlySchedule } from "@/lib/calculators/mortgage";

describe("calculateMortgage", () => {
  it("총 상환액 = 총 이자 + 대출원금 (마지막 회차 보정 포함)", () => {
    const result = calculateMortgage({ loanAmount: 300_000_000, annualRate: 4.5, termYears: 30 });
    // 마지막 회차에서 반올림 오차를 보정하므로 총 상환액은 스케줄 합계와 일치해야 한다
    const scheduleTotal = result.schedule.reduce((sum, m) => sum + m.payment, 0);
    expect(result.totalPayment).toBe(scheduleTotal);
    // 총 이자 검증
    expect(result.totalInterest).toBe(result.totalPayment - 300_000_000);
  });

  it("총 이자 = 총 상환액 - 대출금액", () => {
    const result = calculateMortgage({ loanAmount: 300_000_000, annualRate: 4.5, termYears: 30 });
    expect(result.totalInterest).toBe(result.totalPayment - 300_000_000);
  });

  it("금리가 높을수록 월 상환액이 크다", () => {
    const low = calculateMortgage({ loanAmount: 300_000_000, annualRate: 3.0, termYears: 30 });
    const high = calculateMortgage({ loanAmount: 300_000_000, annualRate: 5.0, termYears: 30 });
    expect(high.monthlyPayment).toBeGreaterThan(low.monthlyPayment);
  });

  it("기간이 길수록 월 상환액이 작다", () => {
    const short = calculateMortgage({ loanAmount: 300_000_000, annualRate: 4.5, termYears: 20 });
    const long = calculateMortgage({ loanAmount: 300_000_000, annualRate: 4.5, termYears: 30 });
    expect(long.monthlyPayment).toBeLessThan(short.monthlyPayment);
  });

  it("월별 스케줄 개수가 기간(개월)과 일치한다", () => {
    const result = calculateMortgage({ loanAmount: 300_000_000, annualRate: 4.5, termYears: 30 });
    expect(result.schedule.length).toBe(360);
  });

  it("마지막 달 잔금은 0이어야 한다", () => {
    const result = calculateMortgage({ loanAmount: 300_000_000, annualRate: 4.5, termYears: 30 });
    expect(result.schedule[result.schedule.length - 1].remainingBalance).toBe(0);
  });

  it("금리 0% — 월 상환액이 원금 ÷ 개월수", () => {
    const result = calculateMortgage({ loanAmount: 120_000_000, annualRate: 0, termYears: 10 });
    expect(result.monthlyPayment).toBe(1_000_000);
  });
});

it("각 연도는 12개월 합계와 마지막 달 잔액을 보여 준다",()=>{
  const r=calculateMortgage({loanAmount:300000000,annualRate:4.5,termYears:30});
  const yearly=yearlySchedule(r.schedule);
  expect(yearly).toHaveLength(30);
  expect(yearly[0].principal).toBe(300000000-r.schedule[11].remainingBalance);
  expect(yearly.at(-1)?.remainingBalance).toBe(0);
  expect(yearly.reduce((n,row)=>n+row.interest,0)).toBe(r.totalInterest);
});
it("극소 금리와 높은 금리에서도 원금과 이자를 보존한다",()=>{
  for(const annualRate of [0,1e-14,30]){
    const r=calculateMortgage({loanAmount:1000001,annualRate,termYears:50});
    expect(r.schedule.every(row=>row.interest>=0&&row.principal>=0&&row.remainingBalance>=0)).toBe(true);
    expect(r.schedule.reduce((n,row)=>n+row.principal,0)).toBe(1000001);
  }
});
