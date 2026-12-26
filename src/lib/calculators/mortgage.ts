// 주택담보대출 이자 계산기 — 원리금균등상환 방식
// 출처: 금융감독원 https://www.fss.or.kr
//       한국은행 금융용어사전 https://www.bok.or.kr

export type MortgageInput = {
  loanAmount: number;   // 대출금액 (원)
  annualRate: number;   // 연 금리 (%, 예: 4.5)
  termYears: number;    // 대출 기간 (년)
};

export type MonthlySchedule = {
  month: number;
  payment: number;       // 월 상환액
  principal: number;     // 원금
  interest: number;      // 이자
  remainingBalance: number; // 잔금
};

export type MortgageResult = {
  monthlyPayment: number;    // 월 상환액
  totalPayment: number;      // 총 상환액
  totalInterest: number;     // 총 이자
  schedule: MonthlySchedule[]; // 월별 상환 스케줄
};

// The theoretical balance for the months still due keeps rounded amounts
// from compounding into a large final balloon on a long, high-rate loan.
export function amortize(loanAmount:number,annualRate:number,totalMonths:number):MortgageResult {
  if(!Number.isSafeInteger(loanAmount)||loanAmount<0||loanAmount>100_000_000_000_000||
      !Number.isFinite(annualRate)||annualRate<0||annualRate>100||
      !Number.isInteger(totalMonths)||totalMonths<1||totalMonths>600) throw new RangeError("원금, 금리, 기간을 확인해 주세요.");
  const rate=annualRate/1200;
  const factor=(months:number)=> rate===0 ? months : -Math.expm1(-months*Math.log1p(rate))/rate;
  const exactPayment=loanAmount/factor(totalMonths);
  const monthlyPayment=Math.round(exactPayment);
  let remainingBalance=loanAmount;
  const schedule:MonthlySchedule[]=[];
  for(let month=1;month<=totalMonths;month++){
    const balance=Math.min(remainingBalance, Math.round(exactPayment*factor(totalMonths-month)));
    const principal=remainingBalance-balance;
    const interest=Math.round(rate*remainingBalance);
    remainingBalance=balance;
    schedule.push({month,payment:principal+interest,principal,interest,remainingBalance});
  }
  const totalInterest=schedule.reduce((sum,row)=>sum+row.interest,0);
  return {monthlyPayment,totalPayment:loanAmount+totalInterest,totalInterest,schedule};
}

export function calculateMortgage({loanAmount,annualRate,termYears}:MortgageInput):MortgageResult {
  if(loanAmount<=0 || !Number.isInteger(termYears)) throw new RangeError("대출액과 기간을 확인해 주세요.");
  return amortize(loanAmount,annualRate,termYears*12);
}

export function yearlySchedule(schedule:MonthlySchedule[]) {
  return schedule.filter(row=>row.month%12===0).map(last=>{
    const year = schedule.slice(last.month-12,last.month);
    return {
      month:last.month,
      principal:year.reduce((sum,row)=>sum+row.principal,0),
      interest:year.reduce((sum,row)=>sum+row.interest,0),
      remainingBalance:last.remainingBalance,
    };
  });
}
