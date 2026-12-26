import { chapters, postmark } from "./walk";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render } from "@testing-library/react";
import Game from "./Game";
import {
  ages,
  arrive,
  chooseLife,
  destinations,
  finale,
  lifeState,
  makeJourney,
  nextStop,
  readLife,
} from "./journey";

import { walker, moveOne, walkPlan, signboards, type StepReport } from "./walk";

vi.mock("./junction", async (importActual) => ({
  ...(await importActual<typeof import("./junction")>()),
  stationSwitch: (_step: number, done: (v: number) => void) => () => done(1),
}));
it("장터 화물은 급행과 달리 여윳돈을 남긴다. 소인은 별도다", () => {
  const prior = workshop.slice(0, 3).reduce((s, i) => chooseLife(s, i), readLife(null));
  const fast = chooseLife(prior, 2, 5),
    paid = chooseLife(prior, 2, 9);
  expect(paid.mail).toEqual(fast.mail);
  expect(readLife(JSON.stringify(paid)).sidings).toEqual([0, 0, 0, 2]);
  expect(lifeState(paid).stats[0]).toBe(lifeState(fast).stats[0] + 2);
});
vi.mock("./street", () => ({
  streetScene: (o: { report: (r: StepReport) => void; begin: () => void }) => (gate: number) => {
    o.begin();
    o.report({ ...walker(), gate });
  },
}));
vi.mock("../PhaserStage", () => ({
  default: ({ create }: { create: (n: number) => void }) => (
    <>
      {[0, 1, 2, 3, 4].map((n) => (
        <button key={n} data-goto={n} onClick={() => create(n)}>
          문 {n}
        </button>
      ))}
    </>
  ),
}));

const workshop = [1, 0, 1, 2, 0, 0, 2];
const run = (path: number[]) => path.reduce(arrive, makeJourney(0));

describe("인생 급행열차", () => {
  beforeEach(() => localStorage.clear());
  it("모든 역의 간판이 선택지 수와 맞고 개업 여부에 따라 달라진다", () => {
    for (let seed = 0; seed < 3; seed++) {
      let s = makeJourney(seed);
      for (let i = 0; i < ages.length; i++) {
        const labels = signboards(i, s.owned);
        const { actions } = nextStop(s);
        expect(labels).toHaveLength(actions.length);
        expect(new Set(labels).size).toBe(labels.length);
        s = arrive(
          s,
          actions.findIndex((a) => !a.locked),
        );
      }
    }
    expect(signboards(8, false)[2]).toBe("개업");
    expect(signboards(8, true)[2]).toBe("확장");
  });
  it("문 앞에 도착하면 실제 행동만 예고하고 선택 전에는 저장하지 않는다", () => {
    const { container } = render(<Game onStart={vi.fn()} onFinish={vi.fn()} />);
    expect(container.querySelector("[data-turn=prep]")).toBeInTheDocument();
    expect(container.querySelector("[data-round-event]")).toBeNull();
    fireEvent.click(container.querySelector("[data-kit='0']")!);
    expect(container.querySelector("[data-turn=play]")).toBeInTheDocument();
    expect(container.querySelector("[data-round-event]")).toBeNull();
    fireEvent.click(container.querySelector("[data-goto='1']")!);
    expect(container.querySelector("[data-round-event]")).toHaveAttribute("data-round-event", "life-school");
    expect(container.querySelector("[data-arrival]")).toHaveTextContent("B · 대전 중앙시장");
    fireEvent.click(container.querySelector("[data-goto='0']")!);
    expect(container.querySelector("[data-arrival]")).toHaveTextContent("A · 목포 선창");
    expect(readLife(localStorage.getItem("dagyesan.life.v1")).history).toEqual([]);
  });
  it("소포·건널목·친구 순서를 지켜야 문이 열린다", () => {
    const m = walker(),
      p = walkPlan(9, 0, 1, 3, 0);
    const go = (x: number, y: number, train = false) => {
      for (let i = 0; i < 20 && (x !== m.x || y !== m.y); i++) if (!moveOne(m, p, { x, y }, train)) break;
    };
    go(p.bridge, 3);
    expect(m.blocked).toContain("소포");
    go(p.pickup.x, 5);
    expect(m.carrying).toBe(true);
    go(p.bridge, 3, true);
    expect(m.blocked).toContain("기차");
    go(p.bridge, 3);
    go(p.doors[1].x, 0);
    expect(m.gate).toBe(-1);
    go(p.friend.x, 2);
    go(p.doors[1].x, 0);
    expect(m.gate).toBe(1);
  });
  it("완주 뒤에는 두 번째 다리와 다른 순서의 문이 열린다", () => {
    const p = walkPlan(2, 1, 0, 3, 1, true),
      m = walker();
    for (let i = 0; i < 10 && m.y > 3; i++) moveOne(m, p, { x: p.alternate, y: 3 }, false);
    expect(m.y).toBe(3);
    expect(p.doors[0].x).toBe(4);
  });
  it("첫 차표와 소중한 물건, 직업이 다음 역의 사람과 보상에 반영된다", () => {
    expect(nextStop(run([0])).place).not.toBe(nextStop(run([1])).place);
    expect(run([0]).people).toContain("뱃사람 유리");
    const change = (toy: number) => nextStop(run([0, toy, 0, 1])).actions[0].change[0];
    expect(change(0)).toBeGreaterThan(change(1));
    expect(run([0, 0, 0, 1, 2]).people).toContain("기획자 강산");
  });
  it("재주와 여윳돈을 모아 가게를 열면 동행과 전용 업무가 늘어난다", () => {
    const open = run(workshop);
    const delayed = run([...workshop.slice(0, -1), 0]);
    expect(open.owned).toBe(true);
    expect(open.people.length).toBeGreaterThan(delayed.people.length);
    expect(nextStop(open).place).toBe("기찻길 수리소");
    expect(nextStop(open).actions[2].locked).toBeUndefined();
    expect(nextStop(delayed).actions[2].locked).toBeTruthy();
    expect(arrive(delayed, 2)).toBe(delayed);
  });
  it("무리한 선택으로 막히지 않으며 여섯 결말 모두 도달할 수 있다", () => {
    const found = new Set<number>();
    let random = 147;
    for (let i = 0; i < 500; i++) {
      let t = makeJourney(i % 3);
      for (let j = 0; j < ages.length; j++) {
        const options = nextStop(t).actions.flatMap((a, id) => (a.locked ? [] : [id]));
        random = (random * 16807) % 2147483647;
        t = arrive(t, options[random % options.length]);
        if (t.log.length !== j + 1 || t.stats.some((s) => s < 0)) throw Error("invalid journey");
      }
      const end = finale(t);
      if (!end || end.score < 0 || end.score > 100) throw Error("invalid destination");
      found.add(end.id);
      expect(arrive(t, 0)).toBe(t);
    }
    expect(found.size).toBe(destinations.length);
  });
  it("저장된 기록을 재생할 때 잠금 우회와 잘못된 값은 거부한다", () => {
    const fresh = readLife(null);
    const active = workshop.reduce((s, i) => chooseLife(s, i), fresh);
    expect(lifeState(readLife(JSON.stringify(active)))).toEqual(run(workshop));
    expect(readLife(JSON.stringify({ ...active, history: [1, 2, 2, 2] }))).toEqual(fresh);
    expect(readLife(JSON.stringify({ ...active, seed: -1 }))).toEqual(fresh);
    expect(readLife("{bad")).toEqual(fresh);
  });
  it("점수를 가린 채 동행과 대화해도 시간이 흐르지 않는다", () => {
    const ui = render(<Game onStart={vi.fn()} onFinish={vi.fn()} />);
    fireEvent.click(ui.container.querySelector("[data-story-mode]")!);
    fireEvent.click(ui.container.querySelector("[data-kit='0']")!);
    expect(ui.container.querySelector('[data-choice="0"]')).toBeDisabled();
    fireEvent.click(ui.container.querySelector('[data-goto="0"]')!);
    fireEvent.click(ui.container.querySelector('[data-choice="0"]')!);
    expect(ui.container.querySelector("[data-turn=close]")).toBeInTheDocument();
    expect(ui.container.querySelector("[data-round-event]")).toBeNull();
    fireEvent.click(ui.container.querySelector("[data-close-turn]")!);
    fireEvent.click(ui.container.querySelector("[data-kit='1']")!);
    fireEvent.click(ui.container.querySelector("[data-companion]")!);
    expect(ui.container).toHaveTextContent("나랑 수평선을 보자");
    expect(ui.container).not.toHaveTextContent(/여윳돈\s*[+-]?[0-9]/);
    expect(readLife(localStorage.getItem("dagyesan.life.v1")).history).toEqual([0]);
  });
  it("이어서 멘토가 되고, 재도전 때 결말과 최고 기록이 남는다", () => {
    const props = { onStart: vi.fn(), onFinish: vi.fn() };
    let ui = render(<Game {...props} />);
    const choose = (i: number) => {
      const kit = ui.container.querySelector("[data-kit='0']");
      if (kit) fireEvent.click(kit);
      if (ui.container.querySelector("[data-switch]"))
        fireEvent.click(ui.container.querySelector("[data-goto]")!);
      fireEvent.click(ui.container.querySelector('[data-goto="' + i + '"]')!);
      fireEvent.click(ui.container.querySelector(`[data-choice="${i}"]`)!);
      fireEvent.click(ui.container.querySelector("[data-close-turn]")!);
    };
    workshop.forEach(choose);
    ui.unmount();
    ui = render(<Game {...props} />);
    fireEvent.click(ui.container.querySelector("[data-kit='0']")!);
    expect(ui.container.querySelector("[data-unlocked]")).toHaveTextContent("골목 무료 수리");
    [2, 1, 2, 2, 4, 0].forEach(choose);
    expect(ui.container.querySelector("[data-ending]")).toHaveTextContent("세대를 잇는 플랫폼");
    expect(props.onStart).toHaveBeenCalledTimes(1);
    expect(props.onFinish).toHaveBeenCalledTimes(1);
    fireEvent.click(ui.container.querySelector("[data-replay]")!);
    expect(props.onStart).toHaveBeenCalledTimes(1);
    choose(0);
    const save = readLife(localStorage.getItem("dagyesan.life.v1"));
    expect(save.seed).toBe(1);
    expect(save.album).toEqual([0]);
    expect(save.best).toBeGreaterThan(0);
    expect(props.onStart).toHaveBeenCalledTimes(2);
  });
});

it("같은 시절의 편지 세 개와 세 시절의 편지를 구별한다", () => {
  expect(chapters([1, 1, 1, 2, 2])).toEqual([true, false, false]);
  expect(chapters([1, 0, 0, 1, 0, 0, 0, 2, 3])).toEqual([true, true, true]);
  expect(new Set(Array.from({ length: 13 }, (_, i) => postmark(i, 1))).size).toBe(13);
});
