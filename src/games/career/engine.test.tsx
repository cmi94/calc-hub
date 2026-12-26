import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Game from "./Game";
import { career, jobs, offices, options, problem } from "./engine";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});

describe("모눈문구", () => {
  it.each(["0001211221", "1001202201", "2001201201"])("각 재능으로 사장에 오를 수 있다 (%s)", (path) => {
    let s = career.create(1);
    const posts = new Set([offices[s.rank].name]);
    for (const digit of path) {
      const next = career.advance(s, Number(digit));
      expect(next.year).toBe(s.year + 1);
      expect(next.income - s.income).toBe(jobs[s.rank].salary);
      expect(next.stamina).toBeGreaterThanOrEqual(0);
      expect(next.stamina).toBeLessThanOrEqual(10);
      if (next.rank > s.rank && next.rank < 5) {
        expect(options(next)[3].title).toBe(offices[next.rank].project);
        expect(offices[next.rank].staff).toBeGreaterThan(offices[s.rank].staff);
        expect(offices[next.rank].shops).toBeGreaterThan(offices[s.rank].shops);
      }
      posts.add(offices[next.rank].name);
      s = next;
    }
    expect(posts.size).toBe(6);
    expect(s.rank).toBe(5);
    expect(career.done(s)).toBe(true);
    expect(career.advance(s, 2)).toBe(s);
  });
  it("소진되면 쉬어야 하고 특별 프로젝트는 직급별 한 번이다", () => {
    const entry = career.create(1);
    expect(career.advance(entry, 3)).toBe(entry);
    const exhausted = [0, 0, 0].reduce(career.advance, entry);
    expect(career.advance(exhausted, 0)).toBe(exhausted);
    const deputy = [2, 0, 1].reduce(career.advance, entry);
    const result = career.advance(deputy, 3);
    expect(result.income - deputy.income).toBe(3900 + 200);
    expect(career.advance(result, 3)).toBe(result);
  });
  it("다른 시작은 다음 업무를 바꾸며, 승진 목표에 실패한 결말도 닫힌다", () => {
    expect(problem(career.advance(career.create(1), 0)).topic).not.toBe(
      problem(career.advance(career.create(2), 0)).topic,
    );
    const outcome = Array.from({ length: 12 }, () => 2).reduce(career.advance, career.create(2));
    expect(outcome.rank).toBeLessThan(5);
    expect(career.done(outcome)).toBe(true);
  });
  it("새로고침 시 같은 업무를 보여 주며 결말 이벤트를 중복 전송하지 않는다", () => {
    const onStart = vi.fn(),
      onFinish = vi.fn();
    const mount = () => render(<Game onStart={onStart} onFinish={onFinish} />);
    const click = (i: number) => fireEvent.click(document.querySelector('[data-action="' + i + '"]')!);
    mount();
    click(0);
    const title = document.querySelector("h3")!.textContent;
    cleanup();
    mount();
    expect(screen.getByText(title!)).toBeVisible();
    for (const ch of "001211221") click(Number(ch));
    fireEvent.click(document.querySelector("[data-speech]")!);
    expect(document.querySelector("[data-ceremony] p")).toBeVisible();
    expect(onStart).toHaveBeenCalledTimes(1);
    expect(onFinish).toHaveBeenCalledTimes(1);
    cleanup();
    mount();
    expect(onFinish).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText("같은 사건으로 재도전"));
    expect(onStart).toHaveBeenCalledTimes(1);
    click(2);
    expect(onStart).toHaveBeenCalledTimes(2);
  });
});
