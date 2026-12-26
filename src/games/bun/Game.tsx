"use client";
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import type { PlayEvents } from "../catalog";
import { ShoppingBasket, ChevronRight } from "lucide-react";
import Stock from "./Stock";
import { TurnBar } from "../TurnBar";
import { RoundCard } from "../RoundCard";
import { current, taskResult, taskFor, taskWarning, blockedTask, goalUnit } from "./events";
import { pastry } from "./art";
import {
  assist,
  fee,
  beginPrep,
  startServing,
  warmth,
  warmMs,
  takeFromTray,
  clearTray,
  shelve,
  menuCount,
  soldOut,
  turnAway,
  canMake,
  pack,
  available,
  hands,
  sweep,
  wrapping,
  buy,
  challenge,
  callNext,
  market,
  passers,
  lostTeams,
  changeSign,
  duration,
  gift,
  request,
  wishes,
  goal,
  guests,
  indexOfGuest,
  initial,
  menus,
  need,
  net,
  phase,
  replan,
  price,
  prices,
  settle,
  prepareDay,
  forecast,
  revealIncident,
  stops,
  sum,
  tap,
  tick,
  upgrades,
  validShop,
  weather,
  type Phase,
  type Shop,
} from "./engine";
import css from "./bun.module.css";
const KEY = "dgy:night-bus:v1";
const won = (n: number) => n.toLocaleString("ko-KR") + "원";
const actions = {
  empty: "반죽 넣기",
  fill: "속 넣기",
  front: "앞면 굽는 중",
  back: "뒷면 굽는 중",
  flip: "뒤집기!",
  ready: "팔기!",
  burn: "탄 빵 치우기",
};
function Fish({ state, menu = 0, grams = 0 }: { state: Phase; menu?: number; grams?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (ref.current)
      pastry(
        ref.current,
        state === "front" || state === "fill"
          ? "cooking"
          : state === "flip" || state === "back"
            ? "ready"
            : state,
        menu,
        grams,
      );
  }, [state, menu, grams]);
  return <canvas width={58} height={34} ref={ref} aria-hidden />;
}
function safeLoad() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "null");
    if (validShop(data)) return data as Shop;
  } catch {}
  return initial();
}
type Mode = "resume" | "setup" | "live" | "result" | "shop" | "profit";
export default function Game({ onStart, onFinish }: PlayEvents) {
  const [, repaint] = useReducer((n) => n + 1, 0);
  const m = useRef({
    s: prepareDay(initial()),
    shop: initial(),
    mode: "setup" as Mode,
    paused: false,
    incident: false,
    slow: false,
    ready: false,
    msg: "",
    memory: false,
    error: false,
    sound: false,
  });
  const state = m.current,
    s = state.s,
    p = state.shop,
    mode = state.mode;
  const interruption = useRef<HTMLDialogElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLDivElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const [amounts, setAmounts] = useState(["10", "1", "0"]);
  const [discountFor, setMarkdown] = useState<number | false>(false);
  const [shopping, setShopping] = useState(false);
  const [tools, setTools] = useState(false);
  const live = mode === "live",
    done = mode === "result",
    setup = mode === "setup",
    calc = mode === "profit";
  const stall = stops[p.level],
    idx = indexOfGuest(s),
    order = s.orders.at(idx),
    next = s.orders[idx + 1];
  const display = mode === "result" ? s.shop : p;
  const level = display.level;
  const q = order ? request(s) : null,
    auto = p.tools.includes(3),
    finished = !!order && need(s) === 0;
  const newStories = s.orders.flatMap((o, i) =>
    s.gifts[i] === 1 && request(s, i).chapter < 3 ? [{ who: o.who, story: request(s, i).story }] : [],
  );
  const reply =
    !order || !q
      ? ""
      : s.gifts[idx] === 1
        ? q.reply
        : s.gifts[idx] === 0
          ? ["앗, 다음에 부탁할게요!", "흠, 다른 게 필요해요.", "마음만 받을게요!", "이건 됐다냥…"][order.who]
          : q.chapter < 3
            ? q.prompt
            : ["동생이랑 먹을게요!", "별 보러 갈게요!", "공연 때 또 봐요!", "고맙다냥!"][order.who];
  const stages = s.slot.map((_, i) => phase(s, i));
  const cooking = s.slot.reduce(
    (n, cake, i) => n + Number(!!order && cake?.menu === order.menu && stages[i].name !== "burn"),
    0,
  );
  const coming = current(s.shop),
    eventTask = taskResult(s);
  const rackReady = s.tray.filter((b) => !!order && b?.menu === order.menu).length;
  const markdown = discountFor === idx && s.tray.some(Boolean);
  const leftToMake = Math.max(0, need(s) - cooking - rackReady);
  const lower = live && !s.preparing && !finished && (s.elapsed % s.period) / s.period >= 0.72;
  const shortage = soldOut(s);
  const poured = stages.some((stage) => stage.name === "fill");
  const noFlour = s.stock[0] < 50 && !poured;
  const emptyPanMessage =
    s.stock[0] < 50 ? "반죽 소진" : s.stock.slice(1).some((g) => g >= 10) ? "" : "속 소진";
  const flavorLeft = s.stock[s.selected + 1];
  const missing = noFlour ? "반죽" : menus[order?.menu ?? s.selected].name;
  const outOfStock = ["반죽", ...menus.map((m) => m.name)].filter(
    (_, i) =>
      s.stock[i] < (i === 0 ? 50 : 10) && s.orders.some((o, k) => need(s, k) > 0 && (!i || i === o.menu + 1)),
  );
  const skim = !!order && s.portion === 10 && order.prefer !== 10 && !finished;
  const skimWarning =
    lostTeams(s) === 3
      ? "속이 아쉬워 내일 3팀이 쉬어 가요"
      : "요청 없이 10g을 준 빵 3마리마다 내일 한 팀 줄어요";
  function nextAction() {
    if (stages.some((p) => p.name === "burn")) return "까맣게 탄 빵을 눌러 틀을 비워요";
    if (s.preparing && s.tray.every(Boolean)) return "매대가 가득 찼어요 · 영업을 시작해요";
    if (markdown) return "떨이할 빵을 골라요 · 한 마리 200원";
    if (s.preparing && s.until > s.elapsed) return s.hint;
    if (!order) {
      if (poured)
        return flavorLeft < s.portion
          ? "속이 부족해요 · 양을 줄이거나 맛을 바꿔요"
          : "분홍 틀에 " + menus[s.selected].name + " " + s.portion + "g을 넣어요";
      if (stages.some((p) => p.name === "ready")) return "초록 틀을 눌러 매대에 올려요";
      if (stages.some((p) => p.name === "flip")) return "노란 틀을 눌러 뒤집어요";
      if (s.slot.some(Boolean)) return "굽고 있어요 · 초록색이 되면 매대에 올려요";
      if (noFlour || !s.stock.slice(1).some((g) => g >= 10)) return "더 구울 재료가 없어요 · 영업을 시작해요";
      return "구워 둘 맛을 고르고 빈 틀에 반죽을 부어요";
    }
    if (shortage) return missing + " 품절 · 손님에게 알려 주세요";
    if (!finished && rackReady > 0 && !poured)
      return "매대에 " + menus[order.menu].name + " " + rackReady + "마리 · 빵을 눌러 담아요";
    if (s.hold && s.tray.every(Boolean)) return "매대가 꽉 찼어요 · 판매로 바꾸거나 한 칸 비워요";
    if (s.hold && !poured && (!finished || next)) return "초록 틀을 누르면 매대로 옮겨요";
    if (!finished && !poured && (noFlour || s.stock[order.menu + 1] < 10) && cooking)
      return "틀에 남은 빵부터 마저 구워요";
    if (
      !finished &&
      !s.hold &&
      (leftToMake > 0 || poured) &&
      s.selected !== order.menu &&
      s.stock[order.menu + 1] >= 10
    )
      return menus[order.menu].name + " 버튼을 눌러 맛을 바꿔요";
    if (poured && flavorLeft < 10) return "다른 속을 골라 분홍 틀에 넣어요";
    if ((poured || cooking < need(s)) && flavorLeft < s.portion && flavorLeft >= 10)
      return "속이 조금 남았어요 · 양을 줄여 봐요";
    if (poured) return "분홍 틀을 다시 눌러 " + menus[s.selected].name + " " + s.portion + "g을 넣어요";
    if (s.until > s.elapsed) return s.hint;
    if (skim && cooking < need(s)) return skimWarning;
    if (finished)
      return next
        ? "다음 주문은 " + menus[next.menu].name + " " + next.count + "마리"
        : "마지막 주문까지 끝났어요!";
    if (
      order.prefer !== 15 &&
      s.portion !== order.prefer &&
      s.stock[order.menu + 1] >= order.prefer &&
      cooking < need(s)
    )
      return "♥ " + order.prefer + "g을 담으면 팁이 더 붙어요";
    if (need(s) > s.slot.length && available(s, "oven")) return "틀이 부족해요! 진우에게 한 마리를 맡겨요";
    return auto
      ? "반죽과 속을 넣어요 · 뒤집기는 자동 · 초록 팔기"
      : "반죽 → 속 넣기 → 노랑 뒤집기 → 초록 팔기";
  }
  const tip = nextAction();
  const mission = challenge(s);
  const change = s.supply.costs[s.selected] - market(Math.max(1, display.day - 1)).costs[s.selected];
  function writeSign(tier: number) {
    if (state.paused || tier === s.tier) return;
    if (live) changeSign(s, tier);
    else {
      state.s = replan(s, p, tier);
      state.msg =
        tier > s.tier
          ? "값을 올리면 한 마리당 더 남지만 발길이 뜸해질 수 있어요."
          : "값을 낮추면 한 번에 많이 사 가는 손님도 있어요.";
    }
    fx("flip");
    repaint();
  }
  function fx(kind: string) {
    const a = audio.current;
    if (!state.sound || !a) return;
    const o = a.createOscillator(),
      g = a.createGain();
    o.frequency.value = kind === "sale" ? 1120 : kind === "pour" ? 155 : kind === "flip" ? 420 : 90;
    o.type = kind === "sale" ? "sine" : "triangle";
    o.frequency.exponentialRampToValueAtTime(
      o.frequency.value * (kind === "sale" ? 1.5 : 0.55),
      a.currentTime + 0.085,
    );
    g.gain.value = 0.07;
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.13);
    o.connect(g).connect(a.destination);
    o.start();
    o.stop(a.currentTime + 0.14);
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state.shop));
      state.memory = false;
    } catch {
      state.memory = true;
    }
  }
  function go(nextMode: Mode) {
    if (state.mode === "result" || state.mode === "resume") {
      state.shop = { ...state.shop, receipt: undefined };
      state.s = prepareDay(state.shop, state.s.tier, state.s.festival);
      save();
      state.msg = "";
    }
    state.mode = nextMode;
    state.paused = false;
    setMarkdown(false);
    setTools(false);
    repaint();
  }
  const drag = useRef<{ pointer: number; from: number; action: Phase; customer: number } | null>(null);
  const suppress = useRef(false);
  const [across, showAcross] = useState<number[]>([]);
  function slide(e: React.PointerEvent<HTMLButtonElement>, release = false) {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    const group = e.currentTarget.parentElement!;
    const pans = Array.from(group.querySelectorAll("button"));
    const to = pans.findIndex((b) => {
      const r = b.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    });
    if (!release) {
      showAcross(
        to < 0 || to === d.from
          ? []
          : pans.map((_, i) => i).filter((i) => i >= Math.min(d.from, to) && i <= Math.max(d.from, to)),
      );
      return;
    }
    showAcross([]);
    drag.current = null;
    const tray = e.currentTarget.closest("section")?.querySelector("[data-tray]")?.getBoundingClientRect();
    if (
      tray &&
      live &&
      d.action === "ready" &&
      e.clientX >= tray.left &&
      e.clientX <= tray.right &&
      e.clientY >= tray.top &&
      e.clientY <= tray.bottom
    ) {
      suppress.current = true;
      if (!state.paused && d.customer === idx) {
        if (shelve(s, d.from)) fx("flip");
        repaint();
      }
      return;
    }
    suppress.current = to !== d.from || d.customer !== idx;
    if (to < 0 || d.customer !== idx || to === d.from || state.paused || !live) return;
    if (!sweep(s, d.from, to, d.action)) return;
    fx(d.action === "empty" ? "pour" : d.action === "ready" ? "sale" : "flip");
    repaint();
  }
  function act(i: number) {
    if (!state.ready || state.incident) return;
    if (i === -1 && state.mode === "live") {
      state.paused = !state.paused;
      repaint();
      return;
    }
    if (state.paused || i < 0 || i >= state.s.slot.length) return;
    if (state.mode !== "live") return;
    const sound = tap(state.s, i);
    if (sound) fx(sound);
    repaint();
  }
  function invest(i: number) {
    const old = state.shop;
    state.shop = buy(old, i);
    if (state.shop === old) return;
    state.s = replan(s, state.shop, s.tier);
    state.msg =
      i === -1
        ? stops[state.shop.level].name +
          " 이전 완료! " +
          (state.shop.level === 3 ? "치즈·피자" : menus[state.shop.level].name) +
          " 출시"
        : upgrades[i].name + " 설치 완료";
    save();
    fx("sale");
    repaint();
  }
  useEffect(() => {
    let disposed = false,
      stop: (() => void) | undefined,
      budget = 0;
    state.shop = safeLoad();
    state.s = prepareDay(state.shop);
    if (state.shop.receipt) state.mode = "resume";
    else if (new URLSearchParams(location.search).get("mode") === "profit") state.mode = "profit";
    const hide = () => {
      if (state.mode === "live") {
        state.paused = true;
        repaint();
      }
    };
    const hidden = () => {
      if (document.hidden) hide();
    };
    window.addEventListener("blur", hide);
    document.addEventListener("visibilitychange", hidden);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) hide();
    });
    if (counter.current) observer.observe(counter.current);
    import("./stage")
      .then(({ mountStage }) => {
        if (disposed || !host.current) return;
        stop = mountStage(host.current, {
          paused: () => state.paused,
          read: () => state.s,
          key: act,
          ready: () => {
            state.ready = true;
            repaint();
          },
          advance: (delta) => {
            if (state.mode !== "live" || state.paused) return;
            const day = state.s;
            if (
              !day.preparing &&
              !current(day.shop) &&
              (day.elapsed >= 1250 || day.slot.some(Boolean) || day.sold || day.assists.length) &&
              revealIncident(day, state.shop)
            ) {
              state.incident = true;
              state.paused = true;
              repaint();
              return;
            }
            tick(day, Math.min(delta, 120) * (state.slow ? 0.65 : 1));
            budget += delta;
            if (day.closed) {
              setMarkdown(false);
              state.shop = {
                ...settle(day),
                receipt: { income: net(day), sold: day.sold, teams: day.perfect },
              };
              state.mode = "result";
              save();
              setAmounts([String(day.sold), String(day.made - day.sold), String(fee(day))]);
              onFinish(net(day));
              repaint();
            } else if (budget >= 45) {
              budget = 0;
              repaint();
            }
          },
        });
      })
      .catch(() => {
        if (!disposed) {
          state.error = true;
          repaint();
        }
      });
    return () => {
      disposed = true;
      stop?.();
      observer.disconnect();
      window.removeEventListener("blur", hide);
      document.removeEventListener("visibilitychange", hidden);
      void audio.current?.close();
    };
  }, [onStart, onFinish, state]);
  useLayoutEffect(() => {
    if (state.incident) interruption.current?.showModal();
  }, [state.incident]);
  useLayoutEffect(() => {
    if (mode === "result" || mode === "resume" || mode === "setup" || mode === "shop") {
      const receipt = counter.current?.closest("section");
      if (
        receipt &&
        (receipt.getBoundingClientRect().top < 64 || receipt.getBoundingClientRect().top > innerHeight / 2)
      )
        receipt.scrollIntoView({ block: "start", behavior: "instant" });
      return;
    }
    if (mode !== "live") return;
    const street = host.current;
    if (!street) return;
    function frame() {
      if (!street || !counter.current) return;
      const top = innerWidth >= 1024 ? 64 : 0;
      const pans = counter.current.querySelector("[data-pan]");
      const pause = counter.current.querySelector("[data-counter-status]");
      if (mode === "live" && pause && innerHeight <= 630) {
        (counter.current.querySelector("[data-pledge-progress]") || pause).scrollIntoView({
          block: "start",
          behavior: "instant",
        });
      } else {
        const rect = street.getBoundingClientRect();
        if (
          rect.top < top ||
          rect.bottom > innerHeight ||
          (mode === "live" && pans && pans.getBoundingClientRect().bottom > innerHeight - 12)
        )
          street.scrollIntoView({ block: "start", behavior: "instant" });
        if (mode === "live" && pans && pans.getBoundingClientRect().bottom > innerHeight - 12)
          window.scrollBy({
            top: pans.getBoundingClientRect().bottom - innerHeight + 12,
            behavior: "instant",
          });
      }
    }
    frame();
    window.addEventListener("resize", frame);
    return () => window.removeEventListener("resize", frame);
  }, [mode, s.festival, s.preparing, s.pledged, state.incident]);
  const nums = amounts.map(Number);
  const valid = amounts.every(
    (v, i) => v !== "" && Number.isInteger(nums[i]) && nums[i] >= 0 && nums[i] <= 99999999,
  );
  return (
    <section
      data-game="bun"
      data-mode={mode}
      data-preparing={s.preparing}
      className={css.game}
      aria-label="막차 붕어빵"
    >
      <TurnBar
        round={mode === "resume" ? p.day - 1 : display.day}
        step={done || mode === "resume" ? "close" : live && !s.preparing ? "play" : "prep"}
        environment={forecast(display)}
      />
      {!done && mode !== "resume" && !live && (
        <div className={css.tabs}>
          <button
            disabled={live}
            aria-pressed={!calc && mode !== "shop"}
            onClick={() => {
              if (!live) go("setup");
            }}
          >
            장사
          </button>
          <button disabled={live} aria-pressed={mode === "shop"} onClick={() => go("shop")}>
            가게 키우기
          </button>

          <button
            aria-label="효과음"
            aria-pressed={state.sound}
            onClick={() => {
              try {
                audio.current ??= new AudioContext();
                void audio.current.resume();
                state.sound = !state.sound;
                fx("sale");
              } catch {
                state.sound = false;
              }
              repaint();
            }}
          >
            {state.sound ? "소리 켬" : "소리 끔"}
          </button>
        </div>
      )}
      <div className={css.awning} data-level={level}>
        <strong>
          <Fish state="ready" />
          {p.star ? "★ " : ""}
          {s.festival ? "별빛 야시장" : stops[level].name}
          <Fish state="ready" />
        </strong>
      </div>
      <div className={css.lane} hidden={done || mode === "resume"}>
        <div className={css.stage} ref={host} aria-hidden />
        <div className={css.stop}>
          <span>{s.preparing ? "개점 전" : live ? "마감까지" : weather[(display.day - 1) % 4]}</span>
          <b>
            {s.preparing
              ? "미리 굽기"
              : live
                ? Math.ceil((duration(s) - s.elapsed) / 1000) + "초"
                : display.day + "일째"}
          </b>
        </div>
        {live && order ? (
          <div className={css.talk} data-guest={idx} data-left={need(s)} data-who={order.who}>
            <b>
              {state.paused
                ? "잠깐 쉬어요"
                : need(s)
                  ? menus[order.menu].name +
                    " " +
                    need(s) +
                    "마리 " +
                    ["주세요!", "부탁해요!", "포장이요!", "달라냥!"][order.who]
                  : reply}
            </b>
            <small>
              {guests[order.who] +
                " · " +
                won(price(order.tier, order.menu)) +
                (order.prefer !== 15 && !finished ? " · " + order.prefer + "g♥" : "")}
            </small>
            {!finished && !state.paused && (
              <span
                className={css.bag}
                data-order-progress={s.served[idx]}
                aria-label={
                  "주문 " +
                  order.count +
                  "마리 중 " +
                  s.served[idx] +
                  "마리 전달, " +
                  Math.min(need(s), cooking) +
                  "마리 조리 중"
                }
              >
                {Array.from({ length: order.count }, (_, i) => {
                  const filled = i < s.served[idx],
                    inPan = i < s.served[idx] + cooking;
                  return (
                    <svg
                      key={i}
                      viewBox="0 0 28 16"
                      aria-hidden="true"
                      data-state={filled ? "sold" : inPan ? "cooking" : "empty"}
                    >
                      <path
                        d="M2 3 8 6Q16 -4 26 8 16 20 8 10L2 13Z"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                        stroke="currentColor"
                      />
                      {filled ? (
                        <path d="m12 8 3 3 6-6" stroke="#fff" strokeWidth="2" fill="none" />
                      ) : (
                        <circle cx="20" cy="7" r="1.3" fill="currentColor" />
                      )}
                    </svg>
                  );
                })}
                {lower && <b>곧 출발</b>}
              </span>
            )}
            {live && !s.preparing && (
              <progress
                data-impatient={lower}
                aria-label="손님 대기 시간"
                value={1 - (s.elapsed % s.period) / s.period}
                max="1"
              />
            )}
          </div>
        ) : (
          <div className={css.shutter} data-before-open>
            <b>
              {mode === "shop"
                ? "가게 단장 중"
                : calc
                  ? "가격표 점검"
                  : s.preparing
                    ? "미리 굽는 중"
                    : s.ordered
                      ? "재료 준비 완료"
                      : "영업 준비 중"}
            </b>
          </div>
        )}
      </div>
      <div className={css.desk} ref={counter}>
        {state.memory && <div role="alert">이 브라우저에서는 기록을 저장할 수 없어요.</div>}
        {state.error && (
          <button onClick={() => location.reload()}>게임을 불러오지 못했습니다. 다시 불러오기</button>
        )}
        {(setup || live) && (
          <>
            <div className={css.mission} data-mission>
              <div>
                <b>
                  {mission.season}회 겨울장 · {mission.night + 1}/4일
                </b>
                <span>
                  <span className={css.punch} aria-label={"도장 " + mission.punches + "개 · 목표 3개"}>
                    도장{" "}
                    {Array.from({ length: Math.max(3, mission.punches) }, (_, i) => (
                      <i key={i} data-filled={i < mission.punches} aria-hidden="true">
                        {i < mission.punches ? "★" : i + 1}
                      </i>
                    ))}
                  </span>
                  {!!p.badges && " · 우승 " + p.badges + "회"}
                </span>
              </div>
              <div>
                <span>
                  {mission.title} · {mission.what}
                </span>
                <b>
                  {mission.done > mission.target ? mission.done + " ✓" : mission.done + "/" + mission.target}
                </b>
              </div>
              <span
                className={css.meter}
                data-goal-meter
                role="progressbar"
                aria-label={mission.what}
                aria-valuenow={Math.min(mission.done, mission.target)}
                aria-valuemin={0}
                aria-valuemax={mission.target}
              >
                {Array.from({ length: mission.target }, (_, i) => (
                  <i key={i} data-earned={i < mission.done} />
                ))}
              </span>
              {live && eventTask && s.pledged && (
                <small data-pledge-progress>
                  {taskFor(eventTask.card)} · 현재 {eventTask.progress}
                </small>
              )}
              {setup && (
                <small>
                  나흘 중 사흘 성공하면 상금 2,500원{!p.badges ? "과 황동 화구 해금" : " · 황동 화구 가동 중"}
                </small>
              )}
            </div>
            {mission.night === 3 && (
              <p className={css.note}>마감 때 빈 틀로 끝내요. 할인하거나 버리면 도장을 놓쳐요.</p>
            )}
            <div className={css.status} data-counter-status>
              {live && (
                <span className={css.ticket}>
                  <span className={css.shortTurn}>{s.preparing ? "준비" : "운영"} · </span>
                  {!order
                    ? "미리 굽기"
                    : finished
                      ? reply
                      : menus[order.menu].name +
                        " " +
                        need(s) +
                        "마리" +
                        (order.prefer === 15 ? "" : " · " + order.prefer + "g♥")}
                  <b>
                    {s.preparing ? "개점 전" : Math.ceil((s.period - (s.elapsed % s.period)) / 1000) + "초"}
                  </b>
                </span>
              )}
              <b>
                {s.preparing
                  ? "매대 " + s.tray.filter(Boolean).length + "마리"
                  : live
                    ? "판매 " + s.sold + "마리"
                    : p.due
                      ? "외상 " + won(p.due)
                      : "보유 " + won(p.cash)}
              </b>
              {!s.preparing && (
                <b>
                  {live ? "완판 " + s.perfect + "팀" : "단골 " + p.regulars.filter(Boolean).length + "/4"}
                </b>
              )}
              {live ? (
                <button data-pause onClick={() => act(-1)}>
                  {state.paused ? "계속" : "일시정지"}
                </button>
              ) : (
                <button
                  data-speed
                  aria-pressed={state.slow}
                  onClick={() => {
                    state.slow = !state.slow;
                    repaint();
                  }}
                >
                  {state.slow ? "느긋하게 ✓" : "보통 · 눌러서 느리게"}
                </button>
              )}
            </div>
            {setup && (
              <button data-stock-open className={css.procure} onClick={() => setShopping(true)}>
                <ShoppingBasket aria-hidden size={21} />
                {s.ordered ? "재료 준비 완료 · " + won(s.invoice) + " 수정" : "장보기 · 반죽과 속 사기"}
                <ChevronRight aria-hidden size={18} />
              </button>
            )}
            {s.ordered && setup && (
              <div className={css.launch}>
                <button
                  data-begin-day
                  disabled={!state.ready}
                  className={css.ahead}
                  onClick={() => {
                    if (!startServing(s)) return;
                    state.mode = "live";
                    state.msg = "";
                    onStart();
                    repaint();
                  }}
                >
                  운영 시작 · 손님 받기<small>영업 중에는 재료를 더 살 수 없어요</small>
                </button>
                <button
                  data-bake-ahead
                  disabled={!state.ready}
                  className={css.ahead}
                  onClick={() => {
                    if (beginPrep(s)) {
                      state.mode = "live";
                      state.msg = "";
                      onStart();
                      repaint();
                    }
                  }}
                >
                  미리 굽기 · 매대 {s.tray.length}칸 <small>첫 손님이 오기 전에 구워 둬요</small>
                </button>
              </div>
            )}
            {live && s.ordered && (
              <div className={css.prep}>
                <div className={css.tiers}>
                  {menus.slice(0, menuCount(p.level)).map((menu, i) => (
                    <button
                      key={menu.name}
                      data-menu={i}
                      data-short={s.stock[i + 1] < 10}
                      disabled={state.paused || s.stock[i + 1] < 10}
                      aria-pressed={s.selected === i}
                      onClick={() => {
                        s.selected = i;
                        repaint();
                      }}
                    >
                      {menu.name}
                      <small>{s.stock[i + 1] < 10 ? "소진" : s.stock[i + 1] + "g"}</small>
                    </button>
                  ))}
                </div>
                <div className={css.portions}>
                  <span data-batter={s.stock[0]}>
                    반죽 <b>{Math.floor(s.stock[0] / 50)}회</b>
                  </span>
                  {[10, 15, 20].map((g, i) => (
                    <button
                      key={g}
                      data-portion={g}
                      disabled={state.paused || s.stock[s.selected + 1] < g}
                      aria-pressed={s.portion === g}
                      data-liked={g === order?.prefer && g !== 15 && !finished}
                      onClick={() => {
                        s.portion = g;
                        repaint();
                      }}
                    >
                      {["살짝", "기본", "듬뿍"][i]} {g}g
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className={css.message} role="status">
              {!state.ready
                ? "화구에 불을 붙이는 중…"
                : setup
                  ? !s.ordered
                    ? "가격표를 보고 장을 보세요 · 장사 중엔 더 살 수 없어요"
                    : "문을 열면 손님이 와요 · 먼저 구워 둬도 좋아요"
                  : state.paused
                    ? "계속을 눌러 이어서 장사하세요"
                    : tip}
            </div>
            {live && (
              <div
                data-tray
                data-count={s.tray.filter(Boolean).length}
                className={css.shelf}
                aria-label="구운 빵 매대"
              >
                <div className={css.shelfHead}>
                  {s.preparing ? (
                    <button
                      data-open-shop
                      disabled={state.paused}
                      onClick={() => {
                        startServing(s);
                        repaint();
                      }}
                    >
                      운영 시작
                    </button>
                  ) : (
                    <button
                      data-keep
                      disabled={state.paused}
                      aria-pressed={s.hold}
                      onClick={() => {
                        s.hold = !s.hold;
                        setMarkdown(false);
                        repaint();
                      }}
                    >
                      {s.hold ? "쌓기 중 · 판매로" : "매대에 쌓기"}
                    </button>
                  )}
                  <span>
                    매대 {s.tray.filter(Boolean).length}/{s.tray.length}
                  </span>
                  {s.preparing ? (
                    <span>온기 {warmMs(s) / 1000}초</span>
                  ) : (
                    <button
                      data-clear-mode
                      aria-pressed={markdown}
                      disabled={state.paused || !s.tray.some(Boolean)}
                      onClick={() => setMarkdown(markdown ? false : idx)}
                    >
                      {markdown ? "취소" : "떨이 200원"}
                    </button>
                  )}
                </div>
                <div className={css.rack}>
                  {s.tray.map((b, i) => {
                    const heat = b ? warmth(s, b) : 0,
                      fit = b && b.menu === order?.menu && !finished && !s.preparing;
                    return (
                      <button
                        key={i}
                        data-shelf={i}
                        data-fill={b?.menu}
                        data-early={b?.early}
                        data-warm={b ? heat > 0 : undefined}
                        data-wanted={!!fit}
                        disabled={state.paused || !b || s.preparing || (!markdown && !fit)}
                        aria-label={
                          b
                            ? i +
                              1 +
                              "번 " +
                              menus[b.menu].name +
                              " " +
                              b.grams +
                              "g · " +
                              (b.early ? "개점 전 · " : "") +
                              (heat > 0 ? "따뜻함" : "식음 200원 할인") +
                              (markdown ? " · 200원 떨이" : fit ? " · 주문에 담기" : "")
                            : i + 1 + "번 빈 매대"
                        }
                        onClick={() => {
                          if (state.paused) return;
                          if (markdown ? clearTray(s, i) : takeFromTray(s, i)) {
                            fx("sale");
                            setMarkdown(false);
                            repaint();
                          }
                        }}
                      >
                        {b ? (
                          <>
                            <small>
                              {menus[b.menu].name} {b.grams}g
                            </small>
                            {b.early && s.pledged && coming?.goal === "pre" && (
                              <i className={css.star} aria-hidden>
                                ★
                              </i>
                            )}
                            <Fish state="ready" />
                            <span>{markdown ? "떨이" : heat <= 0 ? "−200원" : fit ? "담기" : "보관"}</span>
                            <i style={{ width: heat * 100 + "%" }} />
                          </>
                        ) : (
                          <>
                            <span aria-hidden>﹢</span>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {live && (
              <div className={css.grill}>
                {s.slot.map((item, i) => {
                  const stage = stages[i],
                    nearBurn =
                      (stage.name === "flip" || stage.name === "ready" || stage.name === "fill") &&
                      stage.fill < 0.28,
                    suggested =
                      stage.name === "empty" &&
                      s.ordered &&
                      s.stock[0] >= 50 &&
                      s.stock[s.selected + 1] >= s.portion &&
                      live &&
                      !!order &&
                      s.selected === order.menu &&
                      stages.slice(0, i).filter((p) => p.name === "empty").length < leftToMake,
                    word =
                      stage.name === "ready" && (s.hold || !need(s) || item?.menu !== order?.menu)
                        ? "매대에 놓기"
                        : stage.name === "fill"
                          ? flavorLeft < 10
                            ? "맛 바꾸기"
                            : flavorLeft < s.portion
                              ? "양 줄이기"
                              : menus[s.selected].name + " 넣기"
                          : stage.name === "empty" && s.ordered && emptyPanMessage
                            ? emptyPanMessage
                            : actions[stage.name];
                  return (
                    <button
                      key={i}
                      data-pan={i}
                      data-pour={suggested || undefined}
                      data-hot={nearBurn || undefined}
                      data-stage={stage.name}
                      disabled={
                        !state.ready ||
                        state.paused ||
                        (stage.name === "empty" && s.ordered && !!emptyPanMessage)
                      }
                      aria-label={
                        i +
                        1 +
                        "번 틀 " +
                        word +
                        (suggested ? " · 주문에 필요" : nearBurn ? " · 곧 타요" : "")
                      }
                      data-sweep={across.includes(i) || undefined}
                      onPointerDown={(e) => {
                        if (e.button !== 0 || !e.isPrimary) return;
                        suppress.current = false;
                        drag.current = { pointer: e.pointerId, from: i, action: stage.name, customer: idx };
                        e.currentTarget.setPointerCapture(e.pointerId);
                      }}
                      onPointerMove={(e) => slide(e)}
                      onPointerUp={(e) => slide(e, true)}
                      onPointerCancel={() => {
                        drag.current = null;
                        showAcross([]);
                      }}
                      onClick={(e) => {
                        if (e.detail === 0 || !suppress.current) act(i);
                        suppress.current = false;
                      }}
                    >
                      <small>
                        {nearBurn
                          ? "곧 타요!"
                          : item && !item.grams
                            ? s.portion + "g"
                            : item
                              ? menus[item.menu].name + " " + item.grams + "g"
                              : suggested
                                ? "↓ " + menus[s.selected].name
                                : i + 1 + "번 틀"}
                      </small>
                      <Fish state={stage.name} menu={item?.menu} grams={item?.grams} />
                      <b>{word}</b>
                      <progress value={stage.fill} max="1" aria-label="익힘 상태" />
                    </button>
                  );
                })}
              </div>
            )}
            {live && !s.preparing && (
              <div className={css.crew} data-hands={hands(s)}>
                {shortage ? (
                  <button
                    className={css.call}
                    data-turn-away
                    disabled={state.paused}
                    onClick={() => {
                      turnAway(s);
                      repaint();
                    }}
                  >
                    {missing} 품절 알리고{" "}
                    {s.orders.slice(idx + 1).some((o) => canMake(s, o.menu)) ? "다음 손님 받기" : "마감하기"}
                  </button>
                ) : finished && !s.slot.some(Boolean) ? (
                  <button
                    disabled={state.paused}
                    className={css.call}
                    onClick={() => {
                      callNext(s);
                      repaint();
                    }}
                  >
                    {next ? "다음 손님 바로 부르기" : "막차 보내고 마감하기"}
                  </button>
                ) : wrapping(s) ? (
                  <span>나래가 포장 중 · {auto ? "반죽과 속만 넣어 주세요" : "노란 틀을 뒤집어 주세요"}</span>
                ) : hands(s) > 0 ? (
                  <>
                    <span>일손 {hands(s)}회</span>
                    <button
                      data-assist="oven"
                      disabled={state.paused || !available(s, "oven")}
                      onClick={() => {
                        if (assist(s, "oven")) fx("sale");
                        repaint();
                      }}
                    >
                      진우 · 1마리 굽기
                    </button>
                    {level > 0 && (
                      <button
                        data-assist="wrap"
                        disabled={state.paused || !available(s, "wrap")}
                        onClick={() => {
                          if (assist(s, "wrap")) fx("flip");
                          repaint();
                        }}
                      >
                        나래 · 포장 맡기기
                      </button>
                    )}
                  </>
                ) : (
                  <span>
                    {next
                      ? "다음은 " + menus[next.menu].name + " " + next.count + "마리"
                      : "이번 팀이 마지막이에요"}{" "}
                    · 일손은 내일 다시 와요
                  </span>
                )}
              </div>
            )}
            {live && order && q && finished && s.gifts[idx] === -1 && q.chapter < 3 && !state.paused ? (
              <div className={css.gift}>
                <span>{guests[order.who]}에게</span>
                {q.options.map((option) => (
                  <button
                    key={option}
                    data-gift={option}
                    onClick={() => {
                      if (gift(s, option)) fx("sale");
                      repaint();
                    }}
                  >
                    {option}
                  </button>
                ))}
              </div>
            ) : (
              live &&
              order && (
                <div className={css.note}>
                  {next ? "다음 · " + menus[next.menu].name + " " + next.count + "마리" : "마지막 손님"}　·　
                  {s.orders.length - idx - 1}팀 대기
                </div>
              )
            )}
          </>
        )}
        {(setup || (live && !s.preparing) || calc) && (
          <div
            className={css.market}
            data-market
            data-teams={live && order ? s.orders.length : undefined}
            data-cost={s.supply.costs[0]}
          >
            {live && coming && !state.incident && (
              <details className={css.remind}>
                <summary>오늘의 사건 · {coming.title}</summary>
                {coming.rule}
              </details>
            )}
            {!live && (
              <div className={css.quote}>
                <span>
                  {menus[s.selected].name} 기본 재료비 <b>{won(s.supply.costs[s.selected])}</b>
                  {display.day > 1 && change !== 0 && (
                    <small>
                      {change > 0 ? " ↑" : " ↓"}
                      {Math.abs(change)}
                    </small>
                  )}
                </span>
                <span>한 마리 · 속 15g 기준</span>
              </div>
            )}
            <div className={css.priceRow}>
              <label htmlFor="bun-sign">{live ? "다음 손님부터" : "붕어빵 판매가"}</label>
              <button
                type="button"
                aria-label="판매가 내리기"
                disabled={state.paused || s.preparing || s.tier === 0}
                onClick={() => writeSign(s.tier - 1)}
              >
                −
              </button>
              <output id="bun-sign" data-sign={s.tier}>
                {won(prices[s.tier])}
              </output>
              <button
                type="button"
                aria-label="판매가 올리기"
                disabled={state.paused || s.preparing || s.tier === prices.length - 1}
                onClick={() => writeSign(s.tier + 1)}
              >
                ＋
              </button>
            </div>
            {live && order && (mission.maximum < mission.target || (s.festival && s.orders.length < 7)) && (
              <p className={css.warning} role="status">
                {s.festival && s.orders.length < 7
                  ? "야시장 별은 적어도 7팀이 필요해요."
                  : "이 줄로는 오늘 도장을 못 받아요."}
                {s.tier > 0 ? " 간판값을 내려 보세요." : " 내일은 더 많은 손님을 모아 봐요."}
              </p>
            )}
            {!live && (
              <p className={css.voice} role="status">
                {state.msg || "오늘 붙인 가격에 따라 손님과 주문량이 달라져요."}
              </p>
            )}
            {setup && s.tier === 0 && s.supply.costs[0] >= prices[0] && (
              <p>팥 한 마리를 팔아도 재료비가 안 나와요.</p>
            )}
            {setup && p.level > 0 && (
              <p>
                팥 기준 가격이에요.{" "}
                {menus
                  .slice(1, menuCount(p.level))
                  .map((m) => m.name + " +" + m.extra + "원")
                  .join(" · ")}
              </p>
            )}
          </div>
        )}
        {setup && (
          <>
            {p.stamp && (
              <button
                data-festival
                aria-pressed={s.festival}
                className={css.festival}
                onClick={() => {
                  s.festival = !s.festival;
                  repaint();
                }}
              >
                {s.festival ? "★ 야시장 도전 중 · 일반 영업으로" : "☆ 별빛 야시장 도전 · 7팀 완판"}
              </button>
            )}
            <button className={css.target} onClick={() => go("shop")}>
              <span>다음 목표</span>
              <b>{goal(p)} →</b>
            </button>
            <button className={css.more} onClick={() => go("profit")}>
              순이익 계산기 열기
            </button>
            <button className={css.more} aria-expanded={tools} onClick={() => setTools(!tools)}>
              장사 요령 {tools ? "닫기" : "보기"}{" "}
            </button>
            {tools && (
              <p className={css.help}>
                장을 보고 문을 열면 손님이 와요. 미리 굽기는 개점 전이라 손님이 없어요. 다 익은 빵을 눌러
                매대에 쌓은 뒤 영업을 시작해요. 영업 중에는 초록 틀에서 매대로 끌거나 쌓기 버튼을 켜세요.
                매대의 빵을 누르면 맞는 주문에 담아요. 미리 굽기 일감을 받으면 개점 전에 쌓은 빵에 별이 떠요.
                기본 12초가 지나 식으면 200원을 깎아 줘요. 보온 덮개로 10초를 늘릴 수 있어요. 떨이 버튼을
                누르고 빵을 고르면 200원에 따로 팔아요. 마감 때 매대에 남은 빵은 버려요. 가로로 그으면 같은 색
                틀이 한 번에 움직여요. 초록 틀 두 개 이상을 모아 완판하면 한 마리당 50원씩 더 받아요. 진우는
                같은 재고를 써서 한 마리를 바로 구워요. 시장부터 나래가 그 손님의 다 익은 빵을 대신 포장해요.
                한 팀당 한 번, 기본으로 가게 단계만큼 도와줘요. 틀을 눌러 반죽을 부어요. 맛과 양을 골라 한 번
                더 누르면 속을 넣어요. 노란 테두리가 뜨면 뒤집고 초록색이면 팔아요. 숫자키 1~
                {s.slot.length}도 돼요. 손님이 떠나기 전에 주문을 모두 채우면 단골 팁이 붙어요. 맛은 직접
                바꿔요. ♥ 표시대로 속을 넣으면 한 마리에 150원씩 더 받고 세 번 맞추면 소문이 나요. 10g을
                원하지 않는 손님에게 두 마리 이상 적게 담으면 평판이 내려가요. 이런 빵 세 마리마다 다음 날만
                손님이 한 팀씩, 최대 세 팀 줄어요. 말풍선을 보고 어울리는 선물을 건네면 단골 수첩에 추억이
                남아요. 주문과 다른 맛이나 여분은 매대에 올려요. 타거나 남은 빵도 재료비가 들어요. 마감을
                확정하면 게임마스터가 다음 날 장터 사정을 알려 줘요. 일감은 선택이고 날씨나 행사 영향은
                모두에게 적용돼요. 아침마다 반죽과 속의 도매가가 바뀌어요. 간판값을 바꾸면 지금 주문은 그대로
                두고 다음 손님부터 새 값을 받아요. 도장을 따는 날마다 700원, 나흘 중 사흘 성공하면 추가로
                2,500원과 첫 우승 때 굽는 시간이 줄어드는 황동 화구를 받아요. 손님을 많이 챙기면 입소문을 듣고
                다음에 한 팀 더 찾아와요. 마감하면 자동 저장됩니다. 재료 대금과 자리·포장비는 마감 때 내고,
                모자란 돈은 다음 날 갚아요.
              </p>
            )}
          </>
        )}
        {calc && (
          <div className={css.paper}>
            <h2>팥 붕어빵 장사 수첩</h2>
            <p>
              모든 빵을 팥으로 가정해요. 기본 15g일 때 한 마리 {won(s.supply.costs[0])}, 팁은 빼고 할인
              판매분도 폐기로 계산해요. 사 둔 재고는 무시하고 자리·봉투 비용은 추가 비용에 직접 넣어요.
            </p>
            {["판매 수량", "폐기 수량", "추가 비용"].map((label, i) => (
              <label key={label}>
                {label}
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={99999999}
                  step={1}
                  value={amounts[i]}
                  onChange={(e) => {
                    const a = amounts.slice();
                    a[i] = e.target.value;
                    setAmounts(a);
                  }}
                />
                {i < 2 ? "마리" : "원"}
              </label>
            ))}
            <strong aria-live="polite">
              {valid
                ? "예상 순익 " +
                  won((prices[s.tier] - s.supply.costs[0]) * nums[0] - s.supply.costs[0] * nums[1] - nums[2])
                : "0~99,999,999 사이의 정수를 적어주세요"}
            </strong>
            <button onClick={() => go("setup")}>이 가격으로 장사하기</button>
          </div>
        )}
        {mode === "resume" && p.receipt && (
          <div className={css.paper} data-ending>
            <h2>{p.day - 1}일째 마감 영수증</h2>
            <p>
              판매 {p.receipt.sold}마리 · 완판 {p.receipt.teams}팀
            </p>
            <strong>영업 순이익 {won(p.receipt.income)}</strong>
            <p>
              내 지갑 {won(p.cash)} · {goal(p)}
            </p>
            <button className={css.ahead} data-confirm-close onClick={() => go("setup")}>
              마감 확정 · 내일 준비하기
            </button>
          </div>
        )}
        {done && (
          <div className={css.paper} data-ending>
            <h2>
              {!s.shop.star && p.star
                ? "본점 간판에 별이 떴어요!"
                : !s.shop.stamp && p.stamp
                  ? "단골 명점 달성!"
                  : s.shop.day + "일째 마감 영수증"}
            </h2>
            {coming && !s.pledged && <p>영업 중 있었던 일 · {coming.title}</p>}
            <p className={css.letter} data-verdict>
              {mission.title} {mission.pass ? "도장 획득!" : "아쉽게 실패"} · {mission.what} {mission.done}/
              {mission.target}
              <br />
              {mission.night < 3
                ? "겨울장 도장 " + mission.punches + "/3 · " + (3 - mission.night) + "일 남았어요"
                : mission.win
                  ? "겨울장 우승! " +
                    (!s.shop.badges ? "황동 화구로 더 빨리 구워요." : "우승 훈장이 늘었어요.")
                  : "겨울장 종료 · 내일 새 대회가 시작돼요."}
            </p>
            <p>
              줄 선 손님 {s.orders.length}팀 · 가격을 보고 지나간 손님 {passers(s.shop) - s.orders.length}팀 ·
              품절로 놓친 손님 {s.shortages}팀 · 기다리다 떠난 손님{" "}
              {s.orders.length - s.perfect - s.shortages}팀
            </p>
            <div>
              판매 {s.sold}마리 · 할인 {s.late}마리 <b>{won(s.gross)}</b>
            </div>
            <div>
              팁 합계 {s.perfect}팀 <b>+{won(s.tips)}</b>
            </div>
            <div>
              오늘 산 재료 <b>−{won(s.invoice)}</b>
            </div>
            <div>
              자리·봉투 {s.served.filter(Boolean).length + s.late}장 <b>−{won(fee(s))}</b>
            </div>
            {(s.sweeps > 0 || s.assists.length > 0) && (
              <p data-crew-result>
                한 줄 긋기 {s.sweeps}번 · 단골 도움 {s.assists.length}번
                {s.bundleTips > 0 ? " · 팁 중 묶음 " + won(s.bundleTips) : ""}
              </p>
            )}
            {eventTask && s.pledged && (
              <div data-event-result>
                {eventTask.card.title} · {eventTask.met ? "약속 성공" : "약속 미달"} <br />
                {eventTask.progress}
                {goalUnit(eventTask.card)} · 목표 {eventTask.card.target}
                {goalUnit(eventTask.card)}
                <b>{eventTask.met ? "+1,600원" : "−400원"}</b>
              </div>
            )}
            <p data-tray-report>
              매대 판매 {s.traySales}마리 · 식어서 할인 {s.cold}마리 · 매대에 남은 빵{" "}
              {s.tray.filter(Boolean).length}마리 폐기
            </p>
            <strong>영업 순이익 {won(net(s))}</strong>
            {mission.prize > 0 && <p>겨울장 상금 +{won(mission.prize)} · 지갑에 따로 넣었어요.</p>}
            <p data-portion-report>
              취향 적중 {s.matches}마리 · 양이 아쉬웠던 빵 {s.thin}마리 · 입소문 {s.shop.fame ?? 0} →{" "}
              {p.fame ?? 0}
            </p>
            <p>
              미개봉 {sum((p.pantry ?? []).map((g, i) => g / pack(i)))}봉 보관 · 개봉 후 남은{" "}
              {sum(s.stock) - sum(p.pantry ?? [])}g 정리
            </p>
            {((p.due ?? 0) > 0 || (s.shop.due ?? 0) > 0) && (
              <p>
                지난 외상 {won(s.shop.due ?? 0)} · 내일 갚을 돈 {won(p.due ?? 0)}
              </p>
            )}
            {!!p.away && (
              <p data-away={p.away}>
                “속이 좀 적었어.” 내일은 {p.away}팀이 쉬어 가요. 요청이 없으면 15g 이상 담아 봐요.
              </p>
            )}

            <p>
              {s.made - s.sold - s.late ? "폐기 " + (s.made - s.sold - s.late) + "마리 · " : ""}
              {s.shortages > 0
                ? (outOfStock.join("·") || "재료") + " 부족 · 내일 장볼 때 조금 더 담아 보세요."
                : s.burns
                  ? "탄 빵을 치웠어요. 바쁘면 영업 전에 느긋한 속도를 골라 보세요."
                  : s.late
                    ? "맛과 남은 주문을 확인하면 할인 판매를 줄일 수 있어요."
                    : s.perfect === s.orders.length
                      ? "모든 손님이 빵을 받았어요! 다음엔 가격을 바꿔 봐요."
                      : s.made > s.sold + 2
                        ? "과하게 구웠어요. 말풍선의 남은 수량만큼 반죽해 보세요."
                        : "다음 손님 몫을 미리 구워 봐요."}
            </p>
            {s.festival && !p.star && (
              <p>다음에는 7팀 이상 모은 뒤 맛을 직접 골라 할인과 폐기 없이 모두 팔아 보세요.</p>
            )}
            {p.star && sum(p.memories) === 12 && (
              <p className={css.letter}>
                막차가 떠난 강변. 나래가 눈사람 사진을 찍고 진우는 간판 별을 따라 그려요. 소라가 ‘겨울 골목’을
                연주하자 담요 속 보리가 귀를 쫑긋해요. 내일도 이 자리예요.
              </p>
            )}
            {newStories.map((m, i) => (
              <p className={css.letter} key={i}>
                ♥ {m.story}
              </p>
            ))}
            <p>
              내 지갑 {won(p.cash)} · {goal(p)}
            </p>
            <button className={css.ahead} data-confirm-close onClick={() => go("setup")}>
              마감 확정 · 내일 준비하기
            </button>
          </div>
        )}
        {mode === "shop" && (
          <div className={css.paper}>
            <h2>내 가게 · {won(p.cash)}</h2>
            <p>{stall.story}</p>
            <strong>{goal(p)}</strong>
            {!!stall.goal && (
              <>
                <p>더 붐비는 자리로 이전 · {stall.open} 구입 가능</p>
                <button data-expand disabled={p.cash < stall.goal} onClick={() => invest(-1)}>
                  가게 이전 · {won(stall.goal)}
                </button>
              </>
            )}
            <p role="status">{state.msg}</p>
            {upgrades.map((u, i) => (
              <div key={u.name} className={css.upgrade}>
                <span>
                  <b>{u.name}</b>
                  <small>{u.info}</small>
                </span>
                <button
                  data-upgrade={i}
                  disabled={u.level > p.level || u.price > p.cash || p.tools.includes(i)}
                  onClick={() => invest(i)}
                >
                  {p.tools.includes(i)
                    ? "설치됨"
                    : u.level > p.level
                      ? u.level + 1 + "단계부터"
                      : won(u.price)}
                </button>
              </div>
            ))}
            <button onClick={() => go("setup")}>가게로 돌아가기</button>
            <h3 className={css.diary}>단골 수첩 · {sum(p.memories)}/12</h3>
            <p>주문을 마치면 떠나기 전에 선물을 골라요. 한 사람당 세 가지 추억이 남아요.</p>
            {guests.map((name, i) => (
              <details key={name}>
                <summary>
                  {name}　{"♥".repeat(p.memories[i])}
                  {"♡".repeat(3 - p.memories[i])}
                </summary>
                {p.memories[i] ? (
                  wishes[i].slice(0, p.memories[i]).map((a, j) => (
                    <p className={css.letter} key={j}>
                      {a[4]}
                    </p>
                  ))
                ) : (
                  <p>아직 남긴 이야기가 없어요.</p>
                )}
              </details>
            ))}
          </div>
        )}
      </div>
      {state.incident && coming && (
        <dialog
          className={css.news}
          ref={interruption}
          aria-label="영업 중 사건"
          onCancel={(e) => e.preventDefault()}
        >
          <RoundCard event={coming} when="영업 중" />
          <p>고르는 동안 빵은 식거나 타지 않고 손님도 기다려 줘요.</p>
          <button
            className={css.ahead}
            data-continue
            onClick={() => {
              state.incident = false;
              state.paused = false;
              repaint();
            }}
          >
            이대로 장사하기
          </button>
          <div className={css.eventBox}>
            <button
              data-pledge
              disabled={!!blockedTask(s)}
              onClick={() => {
                s.pledged = true;
                state.incident = false;
                state.paused = false;
                repaint();
              }}
            >
              추가 일감 받기 · {taskFor(coming)}
              <small>성공 +1,600원 · 실패 −400원</small>
            </button>
            {taskWarning(s) && <p data-pledge-warning>{taskWarning(s)}</p>}
          </div>
        </dialog>
      )}
      {shopping && setup && (
        <Stock
          s={s}
          close={() => setShopping(false)}
          confirm={(next) => {
            next.pledged = s.pledged;
            state.s = next;
            setShopping(false);
            repaint();
          }}
        />
      )}
    </section>
  );
}
