import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render } from "@testing-library/react";
import Game from "./Game";
import { cast, chooseLove, endings, freshLove, loveState, readLove, turnCount } from "./story";

describe("영사실의 여름", () => {
  beforeEach(() => localStorage.clear());

  it("동료 선택에 따라 다음 사건과 인물이 달라진다", () => {
    const locations = new Set(cast.map((_, i) => loveState([i]).current?.place));
    expect(locations.size).toBe(3);
    expect(loveState([0, 1, 2]).current?.place).toBe("빨래방");
    expect(loveState([0, 1, 0]).current?.place).toBe("편집실");
  });

  it("신뢰와 기념품으로 세 가지 특별 행동을 열고 조건에 맞지 않는 입력은 거부한다", () => {
    const loyal = [0, 1, 0, 0];
    const distant = [0, 2, 1, 2];
    expect(loveState(loyal).crew).toBe(true);
    expect(loveState(loyal).current?.replies[3].label).toContain("린 감독");
    expect(loveState(distant).current?.replies).toHaveLength(3);
    const locked = { ...freshLove, history: distant };
    expect(chooseLove(locked, 3)).toBe(locked);
    expect(loveState([...loyal, 3]).current?.replies[3].label).toContain("필름 보관실");
    expect(loveState([...loyal, 3, 3]).current?.replies[3].label).toContain("옥상");
    expect(loveState([...loyal, 3, 3, 3, 0]).ending?.id).toBe(0);
    expect(loveState([...distant, 0, 0]).previous?.label).toContain("기억이 안 나요");
  });

  it("옥상에 초대해야 특별 결말이 열리며 인물마다 다섯 결말을 볼 수 있다", () => {
    const ids = new Set<number>();
    for (let person = 0; person < cast.length; person++) {
      const regular = loveState([person, 0, 0, 0, 0, 0, 0, 0]).ending;
      expect(regular?.title).toBe("다음 계절의 연인");
      const special = loveState([person, 1, 0, 0, 3, 3, 3, 0]).ending;
      expect(special?.title).toBe("우리만의 시사회");
      if (special) ids.add(special.id);
      for (let n = 0; n < 3 ** 6; n++) {
        const path = [person, ...Array.from({ length: 6 }, (_, i) => Math.floor(n / 3 ** i) % 3)];
        for (let last = 0; last < 4; last++) {
          const end = loveState([...path, last]).ending;
          if (!end || end.score < 0 || end.score > 100 || !end.story) throw Error("invalid epilogue");
          ids.add(end.id);
        }
      }
    }
    expect(ids.size).toBe(cast.length * endings.length);
  });

  it("점수를 가려도 숨은 쪽지를 읽을 수 있고 장면은 넘어가지 않는다", () => {
    const ui = render(<Game onStart={vi.fn()} onFinish={vi.fn()} />);
    fireEvent.click(ui.container.querySelector("[data-story-mode]")!);
    for (const i of [0, 1]) fireEvent.click(ui.container.querySelector('[data-choice="' + i + '"]')!);
    expect(ui.container).not.toHaveTextContent("신뢰 4");
    fireEvent.click(ui.getByText(/숨은 쪽지/));
    expect(ui.container.querySelector("details[open]")).toHaveTextContent("가리킨 건 나였다");
    expect(readLove(localStorage.getItem("dagyesan.love.v1")).history).toEqual([0, 1]);
  });

  it("잠금 우회와 잘못된 기록은 새 이야기로 복구한다", () => {
    expect(readLove("{bad")).toEqual(freshLove);
    expect(readLove(JSON.stringify({ ...freshLove, history: [0, 2, 1, 2, 3] }))).toEqual(freshLove);
    expect(readLove(JSON.stringify({ ...freshLove, history: [1, 3] }))).toEqual(freshLove);
  });

  it("저장된 이야기를 이어서 마치고 다시 시작해도 시작과 종료는 각 한 번만 기록한다", () => {
    const props = { onStart: vi.fn(), onFinish: vi.fn() };
    let ui = render(<Game {...props} />);
    const choose = (i: number) => fireEvent.click(ui.container.querySelector(`[data-choice="${i}"]`)!);
    [0, 1, 0, 0].forEach(choose);
    ui.unmount();
    ui = render(<Game {...props} />);
    expect(ui.container.querySelector("[data-unlocked]")).toHaveTextContent("린 감독");
    [3, 3, 3, 0].forEach(choose);
    expect(ui.container.querySelector("[data-ending]")).toHaveTextContent("우리만의 시사회");
    expect(props.onStart).toHaveBeenCalledTimes(1);
    expect(props.onFinish).toHaveBeenCalledTimes(1);
    ui.unmount();
    ui = render(<Game {...props} />);
    fireEvent.click(ui.container.querySelector("[data-replay]")!);
    expect(props.onStart).toHaveBeenCalledTimes(1);
    Array.from({ length: turnCount }, () => 0).forEach(choose);
    expect(props.onStart).toHaveBeenCalledTimes(2);
    expect(props.onFinish).toHaveBeenCalledTimes(2);
    expect(readLove(localStorage.getItem("dagyesan.love.v1")).runs).toBe(2);
  });
});
