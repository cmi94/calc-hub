import { afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import SalaryCalculator from "@/components/calculators/SalaryCalculator";
import SeveranceCalculator from "@/components/calculators/SeveranceCalculator";
import HourlyWageCalculator from "@/components/calculators/HourlyWageCalculator";
import WeeklyHolidayPayCalculator from "@/components/calculators/WeeklyHolidayPayCalculator";
import UnemploymentBenefitCalculator from "@/components/calculators/UnemploymentBenefitCalculator";

afterEach(cleanup);
const run = () => fireEvent.click(screen.getByRole("button", { name: "계산하기" }));
const fill = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

it("한 자리씩 입력한 급여를 계산하고 쉼표가 들어간 금액도 다시 편집한다", () => {
  render(<SalaryCalculator />);
  const label = "연봉 (세전)";
  const input = screen.getByLabelText<HTMLInputElement>(label);
  fireEvent.focus(input);
  for (const digit of "120000000") fill(label, input.value + digit);
  fireEvent.blur(input);
  expect(input).toHaveValue("120,000,000");
  run();
  expect(screen.getByText("7,645,350원")).toBeVisible();
  fireEvent.focus(input);
  expect(input).toHaveValue("120000000");
  fill(label, input.value.slice(0, -1));
  fireEvent.blur(input);
  expect(input).toHaveValue("12,000,000");
  expect(screen.queryByText("7,645,350원")).toBeNull();
});

it("음수·소수를 양수로 변환하지 않으며 급여 변경 직후 예전 결과를 지운다", () => {
  render(<SalaryCalculator />);
  for (const value of ["-40000000", "4000000.5", "40,00,000", "999999999999999999"]) {
    fill("연봉 (세전)", value);
    run();
    expect(screen.getByRole("alert")).toBeVisible();
  }
  fill("연봉 (세전)", "40000000");
  run();
  expect(screen.getByText("예상 월 실수령액")).toBeVisible();
  fill("월 비과세액 (선택)", "200000");
  expect(screen.queryByText("예상 월 실수령액")).toBeNull();
});
it("없는 날짜를 거부하고 입력한 퇴직일에 맞춰 실제 일수를 표시한다", () => {
  render(<SeveranceCalculator />);
  fill("입사일", "20250101");
  fill("퇴직일", "20260229");
  fill("퇴직 전 3개월 임금 합계 (세전)", "9000000");
  run();
  expect(screen.getByText(/실제 달력에 있는 날짜/)).toBeVisible();
  fill("퇴직일", "20260101");
  run();
  expect(screen.getByText("365일")).toBeVisible();
  fill("주간 소정근로시간", "10");
  run();
  expect(screen.getByText("기본 요건 미충족")).toBeVisible();
});
it.each([HourlyWageCalculator, WeeklyHolidayPayCalculator])(
  "시급과 주휴의 결과에 같은 월급을 쓰고 개근을 해제하면 즉시 지운다",
  (Form) => {
    render(<Form />);
    fill("시급", "10320");
    run();
    expect(screen.getAllByText("2,156,880원").length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole("checkbox"));
    expect(screen.queryByText("2,156,880원")).toBeNull();
    run();
    expect(screen.getByText(/주휴수당을 제외했어요/)).toBeVisible();
  },
);
it("실업급여 일액의 상한과 시간을 구분한다", () => {
  render(<UnemploymentBenefitCalculator />);
  fill("퇴직 전 3개월 월평균 급여 (세전)", "5000000");
  run();
  expect(screen.getByText(/상한액을 적용/)).toBeVisible();
  fill("퇴직 전 3개월 월평균 급여 (세전)", "1300000");
  fireEvent.change(screen.getByRole("combobox", { name: /소정근로시간/ }), { target: { value: "4" } });
  run();
  expect(screen.getAllByText("33,024원").length).toBeGreaterThan(0);
});
