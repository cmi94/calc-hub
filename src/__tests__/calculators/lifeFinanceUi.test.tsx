import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import BacCalculator from "@/components/calculators/BacCalculator";
import DueDateCalculator from "@/components/calculators/DueDateCalculator";
import MortgageCalculator from "@/components/calculators/MortgageCalculator";
import JeonseLoanCalculator from "@/components/calculators/JeonseLoanCalculator";
import UsedCarTaxCalculator from "@/components/calculators/UsedCarTaxCalculator";
import CarTaxCalculator from "@/components/calculators/CarTaxCalculator";
import ElectricityBillCalculator from "@/components/calculators/ElectricityBillCalculator";

afterEach(() => { cleanup(); vi.useRealTimers(); });
const fill = (input: HTMLElement,value: string) => fireEvent.change(input,{target:{value}});
const click = (name: string | RegExp = "계산하기") => fireEvent.click(screen.getByRole("button",{name}));

describe("생활·금융 입력과 표시", ()=>{
  it("미리 음료가 들어가 있지 않으며 %를 한 번만 표시하고 운전 허용 여부를 말하지 않는다",()=>{
    render(<BacCalculator/>);
    fill(screen.getAllByRole("spinbutton")[0],"70");
    click("추정치 계산하기");
    expect(screen.getByRole("alert")).toHaveTextContent("음료");
    click(/소주.*19%/);
    click("추정치 계산하기");
    expect(screen.getByRole("status")).toHaveTextContent("0.110%");
    fill(screen.getAllByRole("spinbutton")[1],"30");
    click("추정치 계산하기");
    expect(screen.getByRole("status")).toHaveTextContent("0.000%");
    expect(screen.getByRole("status")).toHaveTextContent("운전하지 마세요");
    expect(document.body).not.toHaveTextContent(/안전|완전 해소/);
  });

  it("출산예정일 아침에도 바로 오늘로 표시하고 불가능한 날짜를 거절한다",()=>{
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-10-08T00:10:00+09:00"));
    render(<DueDateCalculator/>);
    const input=screen.getByRole("textbox");
    fill(input,"20260229");
    click();
    expect(input).toHaveAttribute("aria-invalid","true");
    expect(input).toHaveAccessibleDescription(/실제 날짜/);
    fill(input,"20260101");
    click();
    expect(screen.getByText("오늘이 출산예정일입니다")).toBeVisible();
    expect(screen.getByText("40주 0일")).toBeVisible();
  });

  it.each([MortgageCalculator,JeonseLoanCalculator])("빈 금리는 거부하고 0%는 허용하며 금액 변경 후 이전 결과를 숨긴다",Calculator=>{
    render(<Calculator/>);
    fill(screen.getByRole("textbox"),"300000000");
    click();
    expect(screen.getByText(/금리를/)).toBeVisible();
    const rate=screen.getAllByRole("spinbutton")[0];
    fill(rate,"0");
    click();
    expect(screen.getAllByText("0원").length).toBeGreaterThan(0);
    fill(screen.getByRole("textbox"),"-250000000");
    expect(screen.queryByText("0원")).toBeNull();
    click();
    expect(screen.getByText(/대출금액을/)).toBeVisible();
  });

  it("중고차 취득세의 과세표준 변경은 과거 금액을 지운다",()=>{
    render(<UsedCarTaxCalculator/>);
    fill(screen.getByRole("textbox"),"20000000");
    click();
    expect(screen.getAllByText("1,400,000원").length).toBeGreaterThan(0);
    fill(screen.getByRole("combobox"),"electric");
    expect(screen.queryByText("1,400,000원")).toBeNull();
    click();
    expect(screen.getByText(/최대 140만 원/)).toBeVisible();
  });

  it("전기차와 승합차 간 이동 시 승용차 전용 조건을 적용하지 않는다",()=>{
    render(<CarTaxCalculator/>);
    click("전기 승용차");
    click();
    expect(screen.getAllByText("130,000원").length).toBeGreaterThan(0);
    click("일반버스 (영업용)");
    expect(screen.queryByText("130,000원")).toBeNull();
    click();
    expect(screen.getAllByText("25,000원").length).toBeGreaterThan(0);
  });

  it("같은 전력량도 계절에 따라 누진 안내와 예상 금액을 다시 계산한다",()=>{
    render(<ElectricityBillCalculator/>);
    fill(screen.getByRole("spinbutton"),"300");
    click();
    expect(screen.getByText("45,460원")).toBeVisible();
    fill(screen.getByRole("combobox"),"8");
    click();
    expect(screen.getByText("36,000원")).toBeVisible();
    expect(screen.getByText("300kWh 이하")).toBeVisible();
  });
});
