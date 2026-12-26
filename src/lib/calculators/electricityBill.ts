// 주택용 저압, 2026년 4분기 단가 가정. 자료와 반올림 기준은 docs/calculators/life-finance.md 참조.
export type ElectricityInput = {
  monthlyKwh: number;
  includesTvFee?: boolean;
  month?: number;
};

export function calculateElectricityBill({monthlyKwh:kwh, includesTvFee=false, month=12}:ElectricityInput) {
  if (!Number.isInteger(month) || month<1 || month>12 ||
      !Number.isInteger(kwh) || kwh<0 || kwh>10_000) {
    throw new RangeError("사용 월과 사용량을 확인하세요.");
  }
  const summer=month===7 || month===8;
  const special=summer || month<=2 || month===12;
  const low=summer ? 300 : 200;
  const high=summer ? 450 : 400;
  const tier:1|2|3=kwh<=low ? 1 : kwh<=high ? 2 : 3;
  const basicCharge=[910,1600,7300][tier-1];
  const tier4=special ? Math.max(0,kwh-1000) : 0;
  // Work in tenths of a won to avoid binary rounding at tariff boundaries.
  const usageCharge=Math.floor((
    Math.min(kwh,low)*1200 +
    Math.max(0,Math.min(kwh,high)-low)*2146 +
    Math.max(0,kwh-high-tier4)*3073 +
    tier4*7362
  )/10);
  const climateCharge=kwh*9;
  const fuelAdjustment=kwh*5;
  const subtotal=basicCharge+usageCharge+climateCharge+fuelAdjustment;
  const vat=Math.round(subtotal/10);
  const powerFundLevy=Math.floor(subtotal*27/10_000)*10;
  const tvFee=includesTvFee?2500:0;
  const totalBill=Math.floor((subtotal+vat+powerFundLevy)/10)*10+tvFee;
  const avgUnitPrice=kwh ? Math.round((totalBill-tvFee)/kwh) : 0;
  return {monthlyKwh:kwh,month,tier,tier4,basicCharge,usageCharge,climateCharge,
    fuelAdjustment,subtotal,vat,powerFundLevy,tvFee,totalBill,avgUnitPrice};
}
export type ElectricityResult = ReturnType<typeof calculateElectricityBill>;
