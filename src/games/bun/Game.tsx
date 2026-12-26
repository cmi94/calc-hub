"use client";
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import type { PlayEvents } from "../catalog";
import {
  ShoppingBasket,
  ChevronRight,
  ChevronLeft,
  Coins,
  BookOpen,
  Store,
  Target,
  Menu,
  Pause,
  Play,
  Timer,
  Tag,
  Trash2,
  Package,
  Flame,
  ThermometerSun,
  FastForward,
} from "lucide-react";
import Stock from "./Stock";
import { Ledger, DebtLine } from "./Ledger";
import {
  availableCash,
  spendingLimit,
  backToPrep,
  morningWork,
  partners,
  principal,
  outstanding,
  payments,
  satisfactionOf,
  reputation,
  trafficBonus,
} from "./engine";
import Panel, { type PanelKey } from "./Panel";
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
  packGuest,
  streetTime,
  streetNews,
  patience,
  waiting,
  exhausted,
  closeEarly,
  clearTray,
  shelve,
  menuIds,
  playRate,
  soldOut,
  turnAway,
  pack,
  available,
  hands,
  sweep,
  wrapping,
  buy,
  challenge,
  callNext,
  market,
  lostTeams,
  changeSign,
  duration,
  storyFor,
  stories,
  requiresPan,
  offerBulk,
  answerBulk,
  bulkTip,
  setHeat,
  patienceLimit,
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
  empty: "기름칠",
  oiled: "반죽 넣기",
  fill: "속 넣기",
  front: "앞면 굽는 중",
  back: "뒷면 굽는 중",
  flip: "뒤집기!",
  ready: "매대에 놓기",
  burn: "탄 빵 치우기",
};
function Ratings({ score, before }: { score: number; before?: number }) {
  const bonus = trafficBonus(score);
  return (
    <section
      className={css.ratings}
      data-satisfaction={score}
      data-reputation={reputation(score)}
      data-traffic={bonus}
    >
      <div>
        <b>
          만족도 {before !== undefined && before !== score ? before + " → " : ""}
          {score}점
        </b>
        <span>유명세 {reputation(score)}단계</span>
      </div>
      <meter min={0} max={100} value={score} aria-label="손님 만족도" />
      <small>
        {bonus === 0 ? "기본 방문 확률 적용" : "방문 확률 변화 " + (bonus > 0 ? "+" : "") + bonus + "%"}
        {score < 100 ? " · 다음 단계까지 " + (10 - (score % 10)) + "점" : " · 최고 단계"}
      </small>
    </section>
  );
}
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
    if (validShop(data))
      return {
        ...data,
        satisfaction: satisfactionOf(data),
        debt: outstanding(data),
        district: data.district ?? 0,
      } as Shop;
  } catch {}
  return initial();
}
type Mode = "ledger" | "resume" | "setup" | "live" | "result" | "shop" | "profit";
const lessons = {
  price: "가격표를 눌러 팥붕 한 마리 값을 정해 보세요.",
  goals: "목표를 눌러 오늘 도장을 받는 조건을 확인하세요.",
  ledger: "상환 장부를 눌러 빚을 갚는 방법을 살펴보세요.",
  shop: "가게 키우기를 눌러 새 틀을 어디서 사는지 확인하세요.",
  stock: "장보기를 눌러 반죽과 팥을 사세요. 기본 수량은 12마리분이에요.",
  bake: "미리 굽기를 눌러 첫 손님이 오기 전에 연습해 보세요.",
};
type Lesson = keyof typeof lessons;
export default function Game({ onStart, onFinish }: PlayEvents) {
  const [, repaint] = useReducer((n) => n + 1, 0);
  const m = useRef({
    s: prepareDay(initial()),
    shop: initial(),
    mode: "setup" as Mode,
    paused: false,
    incident: false,
    lesson: null as Lesson | null,
    coaching: false,
    panel: null as PanelKey | null,
    slow: false,
    fast: false,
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
  const [details, setDetails] = useState(false);
  function finishIntro() {
    state.lesson = null;
    state.panel = null;
    state.shop = { ...state.shop, introDone: true };
    state.s.shop = { ...state.s.shop, introDone: true };
    save();
    repaint();
  }
  function showPanel(name: PanelKey | null) {
    if (!name && state.panel === "intro") {
      finishIntro();
      return;
    }
    if (!name && state.lesson === state.panel && state.lesson) {
      if (state.lesson === "price") state.lesson = "goals";
      else if (state.lesson === "goals") state.lesson = "ledger";
    }
    if (state.incident) return;
    if (!name) state.msg = "";
    state.panel = name;
    setTools(false);
    repaint();
  }
  const live = mode === "live",
    done = mode === "result",
    setup = mode === "setup",
    calc = mode === "profit";
  const stall = stops[p.level],
    idx = indexOfGuest(s),
    order = s.orders.at(idx);
  const budgetLeft = availableCash(p, s.invoice),
    investable = spendingLimit(p, s.invoice);
  const work = setup && !s.ordered ? morningWork(p) : p;
  const display = mode === "result" ? s.shop : p;
  const level = display.level;
  const auto = p.tools.includes(3),
    finished = !!order && need(s) === 0;
  const newStories = s.orders.flatMap((o, i) => {
    const story = s.hotOrders[i] && storyFor(s, i);
    return story ? [{ who: o.who, story }] : [];
  });
  const reply = order
    ? s.hotOrders[idx]
      ? ["동생이랑 먹을게요!", "별 보러 갈게요!", "공연 때 또 봐요!", "고맙다냥!"][order.who]
      : "다음엔 따끈하게요!"
    : "";
  const bulk = s.bulk,
    group = bulk?.ticket === idx ? bulk : undefined,
    bulkReady = bulk ? s.tray.filter((b) => b?.menu === bulk.menu).length : 0,
    bulkLeft = bulk ? Math.max(0, bulk.count - bulkReady) : 0;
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
  const lower = !!order && !finished && patience(s) < 3000;
  const seconds = Math.ceil((duration(s) - s.elapsed) / 1000);
  const readyToPack = !!order && !finished && rackReady > 0 && !state.paused;
  const give = () => {
    if (readyToPack && !state.paused && packGuest(s, idx)) {
      fx("sale");
      setMarkdown(false);
      repaint();
    }
  };
  const review = s.review && s.review.buyer === idx && s.elapsed - s.review.at < 1700 ? s.review : null;
  const packed = s.lastPack?.buyer === idx && s.elapsed - s.lastPack.at < 1000;
  const packLabel =
    finished && order
      ? guests[order.who] + "에게 전달 완료"
      : order && !rackReady
        ? guests[order.who] + " · " + menus[order.menu].name + " 준비 중"
        : order
          ? guests[order.who] +
            "에게 " +
            menus[order.menu].name +
            " " +
            Math.min(rackReady, need(s)) +
            "마리 포장해 주기"
          : "";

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
    lostTeams(s) === 3 ? "속이 아쉽다는 소문이 나고 있어요" : "속을 계속 적게 담으면 내일 발길이 뜸해져요";
  function nextAction() {
    if (stages.some((p) => p.name === "burn")) return "까맣게 탄 빵을 눌러 틀을 비워요";
    if (s.preparing && s.tray.every(Boolean)) return "매대가 가득 찼어요 · 영업을 시작해요";
    if (packed && s.until > s.elapsed) return s.hint;
    if (markdown) return "매대에서 버릴 빵을 눌러요 · 돈은 받지 못해요";
    if (s.preparing && s.until > s.elapsed) return s.hint;
    if (!order) {
      if (!s.preparing && s.until > s.elapsed) return s.hint;
      if (s.tray.every(Boolean)) return "매대가 가득 찼어요 · 손님을 기다려요";
      if (poured)
        return flavorLeft < s.portion
          ? "속이 부족해요 · 양을 줄이거나 맛을 바꿔요"
          : "분홍 틀에 " + menus[s.selected].name + " " + s.portion + "g을 넣어요";
      if (stages.some((p) => p.name === "ready")) return "초록 틀을 눌러 매대에 올려요";
      if (stages.some((p) => p.name === "flip")) return "노란 틀을 눌러 뒤집어요";
      if (!auto && stages.some((p) => p.name === "front")) return "노란색이 되면 틀을 눌러 뒤집어요";
      if (s.slot.some(Boolean)) return "굽고 있어요 · 초록색이 되면 매대에 올려요";
      if (noFlour || !s.stock.slice(1).some((g) => g >= 10))
        return s.preparing
          ? "더 구울 재료가 없어요 · 영업을 시작해요"
          : exhausted(s)
            ? "모두 팔렸어요 · 일찍 마감할 수 있어요"
            : "남은 빵을 팔며 손님을 기다려요";
      return s.oiled.some(Boolean)
        ? "기름칠한 틀에 반죽을 부어요"
        : "빈 틀을 쓸어 기름칠해요. 아래 불은 2가 기본, 1은 약불, 3은 강불이에요.";
    }
    if (shortage) return missing + " 품절 · 손님에게 알려 주세요";
    if (readyToPack)
      return (
        guests[order.who] +
        " 또는 말풍선을 눌러 " +
        menus[order.menu].name +
        " " +
        Math.min(rackReady, need(s)) +
        "마리를 포장해요"
      );
    if (s.tray.every(Boolean)) return "매대가 꽉 찼어요 · 자리를 비워 주세요";
    if (!finished && !poured && (noFlour || s.stock[order.menu + 1] < 10) && cooking)
      return "틀에 남은 빵부터 마저 구워요";
    if (!finished && (leftToMake > 0 || poured) && s.selected !== order.menu && s.stock[order.menu + 1] >= 10)
      return menus[order.menu].name + " 버튼을 눌러 맛을 바꿔요";
    if (poured && flavorLeft < 10) return "다른 속을 골라 분홍 틀에 넣어요";
    if ((poured || cooking < need(s)) && flavorLeft < s.portion && flavorLeft >= 10)
      return "속이 조금 남았어요 · 양을 줄여 봐요";
    if (poured) return "분홍 틀을 다시 눌러 " + menus[s.selected].name + " " + s.portion + "g을 넣어요";
    if (s.until > s.elapsed) return s.hint;
    if (skim && cooking < need(s)) return skimWarning;
    if (finished) return "포장 완료! · " + (waiting(s) ? "다음 손님이 기다려요" : "인사를 건네 보세요");
    if (
      order.prefer !== 15 &&
      s.portion !== order.prefer &&
      s.stock[order.menu + 1] >= order.prefer &&
      cooking < need(s)
    )
      return "♥ " + order.prefer + "g을 담으면 팁이 더 붙어요";
    if (need(s) > s.slot.length && available(s, "oven")) return "틀이 부족해요! 진우에게 한 마리를 맡겨요";
    return auto
      ? "기름칠 → 반죽 → 속 넣기 · 뒤집기는 자동 · 초록 매대에 놓기"
      : "기름칠 → 반죽 → 속 넣기 → 노랑 뒤집기 → 초록 매대에 놓기";
  }
  const tip = nextAction();
  const choices = menuIds(level, display.day);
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
  function resolveBulk(accept: boolean) {
    if (!answerBulk(s, accept)) return;
    state.paused = false;
    repaint();
  }
  function go(nextMode: Mode) {
    if (nextMode === "setup" && state.lesson === state.mode) {
      if (state.mode === "ledger") state.lesson = "shop";
      else if (state.mode === "shop") state.lesson = s.ordered ? "bake" : "stock";
    }
    if (state.mode === "result" || state.mode === "resume") {
      state.coaching = false;
      state.shop = { ...state.shop, receipt: undefined };
      state.s = prepareDay(state.shop, state.s.tier, state.s.festival);
      save();
    }
    state.msg = "";
    state.panel = null;
    setDetails(false);
    state.mode = nextMode;
    state.paused = false;
    setMarkdown(false);
    setTools(false);
    repaint();
  }
  const drag = useRef<{ pointer: number; from: number; action: Phase; customer: number } | null>(null);
  const suppress = useRef(false);
  const [across, showAcross] = useState<number[]>([]);
  const ingredientDrag = useRef<{ pointer: number; menu: number; x: number; y: number } | null>(null);
  const [dropPan, setDropPan] = useState(-1);
  const [dragMenu, setDragMenu] = useState(0);
  const ignoreClick = useRef(false);
  function dropIngredient(e: React.PointerEvent<HTMLButtonElement>, release = false) {
    const d = ingredientDrag.current;
    if (!d || e.pointerId !== d.pointer) return;
    const moved = Math.hypot(d.x - e.clientX, d.y - e.clientY) > 8;
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLButtonElement>("[data-pan]");
    const pan = target && counter.current?.contains(target) ? Number(target.dataset.pan) : -1;
    const eligible =
      moved &&
      pan >= 0 &&
      !state.panel &&
      !state.paused &&
      state.mode === "live" &&
      phase(s, pan).name === "fill";
    setDropPan(!release && eligible ? pan : -1);
    if (!release) return;
    ingredientDrag.current = null;
    ignoreClick.current = moved;
    if (eligible) {
      s.selected = d.menu;
      act(pan);
    }
  }
  // Chromium can swallow the first synthetic click following a quick swipe.
  // Only activate a single touch released over the same control, never a drag away.
  function finishTap(e: React.TouchEvent<HTMLButtonElement>) {
    if (!e.cancelable || e.touches.length || e.changedTouches.length !== 1) return;
    const button = e.currentTarget;
    const touch = e.changedTouches[0];
    if (!button.contains(document.elementFromPoint(touch.clientX, touch.clientY))) return;
    if (button.hasAttribute("data-menu") && ignoreClick.current) return;
    e.preventDefault();
    button.click();
  }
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
    // Some touch browsers omit the click immediately after a drag. Consume the release once.
    if (e.pointerType === "touch" && to === d.from && d.customer === idx) {
      suppress.current = true;
      act(to);
      return;
    }
    suppress.current = to !== d.from || d.customer !== idx;
    if (to < 0 || d.customer !== idx || to === d.from || state.paused || !live) return;
    if (!sweep(s, d.from, to, d.action)) return;
    fx(d.action === "empty" ? "pour" : d.action === "ready" ? "sale" : "flip");
    repaint();
  }
  function act(i: number) {
    if (state.panel || state.s.bulk?.status === "offered") return;
    if (!state.ready || state.incident) return;
    if (i === -1 && state.mode === "live") {
      state.paused = !state.paused;
      repaint();
      return;
    }
    if (state.paused || i < 0 || i >= state.s.slot.length) return;
    if (state.mode !== "live") return;
    state.fast = false;
    const sound = tap(state.s, i);
    if (sound) fx(sound);
    repaint();
  }
  function updateBooks(shop: Shop) {
    if (state.shop === shop) return;
    state.shop = shop;
    state.s = replan(state.s, shop, state.s.tier);
    state.msg = "";
    save();
    repaint();
  }
  function invest(i: number) {
    const old = state.shop;
    state.shop = buy(old, i, s.invoice);
    if (state.shop === old) return;
    state.s = replan(s, state.shop, s.tier);
    state.msg =
      i === -1
        ? stops[state.shop.level].name +
          " 이전 완료! " +
          (state.shop.level === 1 ? "보온 장비 입고" : menus[state.shop.level].name + " 출시")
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
    else if (state.shop.day === 1 && !state.shop.introDone) state.panel = "intro";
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
          paused: () => state.paused || !!state.panel,
          read: () => state.s,
          key: act,
          ready: () => {
            state.ready = true;
            repaint();
          },
          advance: (delta) => {
            if (state.mode !== "live" || state.paused || state.panel) return;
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
            if (offerBulk(day)) {
              state.paused = true;
              state.fast = false;
              repaint();
              return;
            }
            if (day.preparing || day.orders[indexOfGuest(day)] || day.slot.some(Boolean)) state.fast = false;
            tick(day, Math.min(delta, 120) * playRate(state.slow, state.fast));
            if (day.closed || day.orders[indexOfGuest(day)]) state.fast = false;
            budget += delta;
            if (day.closed) {
              setMarkdown(false);
              state.shop = {
                ...settle(day),
                receipt: {
                  income: net(day),
                  sold: day.sold,
                  teams: day.perfect,
                  personal: payments(day).fromCounter,
                  network: payments(day).fromPartners,
                },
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
    const game = counter.current?.closest("section");
    if (!game || state.incident) return;
    function align() {
      if (!game) return;
      const rect = game.getBoundingClientRect();
      if (rect.top < 0 || rect.bottom > innerHeight || rect.top > innerHeight / 2)
        game.scrollIntoView({ block: "start", behavior: "instant" });
    }
    align();
    window.addEventListener("resize", align);
    return () => window.removeEventListener("resize", align);
  }, [mode, s.preparing, state.incident]);
  const priceBoard = (
    <div className={css.market} data-market data-cost={s.supply.costs[0]}>
      {live && !s.preparing && coming && !state.incident && (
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
        <label htmlFor="bun-sign">{live ? "새로 오는 손님부터" : "붕어빵 판매가"}</label>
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
      {live && (
        <p className={css.voice}>
          {weather[(s.shop.day - 1) % 4]} · {streetNews(s)} · 22시 마감
        </p>
      )}
      {!live && (
        <p className={css.voice} role="status">
          {state.msg || "17시~22시 영업 · 날씨와 가격에 따라 손님이 달라져요."}
        </p>
      )}
      {setup && choices.length === 1 && <p>첫날은 팥붕으로 연습해요. 내일은 슈크림이 들어와요.</p>}
      {setup && s.tier === 0 && s.supply.costs[0] >= prices[0] && (
        <p>팥 한 마리를 팔아도 재료비가 안 나와요.</p>
      )}
      {setup && choices.length > 1 && (
        <p>
          팥 기준 가격이에요.{" "}
          {choices
            .slice(1)
            .map((id) => menus[id].name + " +" + menus[id].extra + "원")
            .join(" · ")}
        </p>
      )}
    </div>
  );
  const nums = amounts.map(Number);
  const valid = amounts.every(
    (v, i) => v !== "" && Number.isInteger(nums[i]) && nums[i] >= 0 && nums[i] <= 99999999,
  );
  return (
    <section
      data-game="bun"
      data-mode={mode}
      data-preparing={s.preparing}
      data-lesson={state.lesson || undefined}
      className={css.game}
      aria-label="막차 붕어빵"
    >
      {(calc || mode === "shop") && (
        <div className={css.tabs}>
          <button onClick={() => go("setup")}>장사</button>
          <button aria-pressed={mode === "shop"} onClick={() => go("shop")}>
            가게 키우기
          </button>
        </div>
      )}
      {live && (
        <div
          className={css.hud}
          data-turn={s.preparing ? "prep" : "play"}
          data-round={p.day}
          data-counter-status
          data-rate={playRate(state.slow, state.fast)}
          data-seconds={seconds}
          data-queue={waiting(s)}
          data-sold={s.sold}
          data-cash={p.cash}
          data-available={budgetLeft}
        >
          {s.preparing ? (
            <button
              data-prep-back
              onTouchEnd={finishTap}
              onClick={() => {
                if (backToPrep(s)) go("setup");
              }}
            >
              <ChevronLeft size={18} />
              준비로
            </button>
          ) : (
            <b data-ending-soon={seconds <= 10} aria-label={"마감까지 " + seconds + "초"}>
              <Timer size={19} />
              {seconds}초
            </b>
          )}
          <div>
            {!s.preparing && (
              <button
                data-open-panel="price"
                onTouchEnd={finishTap}
                aria-label="가격표"
                title="가격표"
                onClick={() => showPanel("price")}
              >
                <Tag />
              </button>
            )}
            <button
              data-open-panel="stock"
              data-reserved={(bulk?.ticket !== undefined && bulk.ticket > idx) || undefined}
              onTouchEnd={finishTap}
              aria-label="재료와 매대"
              title="재료와 매대"
              onClick={() => showPanel("stock")}
            >
              <Package />
            </button>
            <button
              data-open-panel="goals"
              onTouchEnd={finishTap}
              aria-label="오늘의 목표"
              title="오늘의 목표"
              onClick={() => showPanel("goals")}
            >
              <Target />
            </button>
            <button
              data-open-panel="menu"
              onTouchEnd={finishTap}
              aria-label="장사 메뉴"
              title="장사 메뉴"
              onClick={() => showPanel("menu")}
            >
              <Menu />
            </button>
            <button
              data-pause
              onTouchEnd={finishTap}
              title={state.paused ? "계속" : "일시정지"}
              aria-label={state.paused ? "계속" : "일시정지"}
              onClick={() => act(-1)}
            >
              {state.paused ? <Play /> : <Pause />}
            </button>
          </div>
        </div>
      )}
      {!live && (
        <div className={css.awning} data-level={level}>
          <strong>
            <Fish state="ready" />
            {p.star ? "★ " : ""}
            {s.festival ? "별빛 야시장" : stops[level].name}
            <Fish state="ready" />
          </strong>
        </div>
      )}
      <div className={css.lane} hidden={!live && !setup}>
        <div className={css.stage} ref={host} aria-hidden />
        {setup && (
          <>
            <div className={css.stop}>
              <span>{weather[(display.day - 1) % 4]}</span>
              <b>{display.day}일째</b>
            </div>
            <button
              className={css.setupMenu}
              aria-label="장사 메뉴"
              title="장사 메뉴"
              data-open-panel="menu"
              onTouchEnd={finishTap}
              onClick={() => showPanel("menu")}
            >
              <Menu />
            </button>
          </>
        )}
        {setup && state.lesson && (
          <div className={css.coach} data-intro-step={state.lesson}>
            <span aria-live="polite">{lessons[state.lesson]}</span>
            <button data-intro-skip onClick={finishIntro}>
              건너뛰기
            </button>
          </div>
        )}
        {live && state.coaching && !order && !s.sold && !state.paused && (
          <div className={css.coach}>
            <span>
              {s.tray.some(Boolean) && s.preparing
                ? "영업 시작을 누르고 손님이 오면 손님을 눌러 포장해요."
                : nextAction()}
            </span>
            <button
              onClick={() => {
                state.coaching = false;
                repaint();
              }}
            >
              닫기
            </button>
          </div>
        )}
        {live && order && review && (
          <span
            className={css.reaction}
            role="status"
            data-service-change={review.change}
            data-cold={review.cold}
          >
            {review.cold ? "식음" : review.change ? "만족" : s.satisfaction === 100 ? "최고" : "그대로"}{" "}
            {review.change > 0 ? "+" : ""}
            {review.change === 0 ? s.satisfaction + "점" : review.change}
            {reputation(s.satisfaction) !== reputation(s.satisfaction - review.change) && (
              <small>유명세 {review.change > 0 ? "↑" : "↓"}</small>
            )}
          </span>
        )}
        {live && order ? (
          <>
            <button
              type="button"
              key={idx}
              data-pack-guest
              onTouchEnd={finishTap}
              data-packed={packed || finished}
              aria-label={packLabel}
              disabled={!readyToPack}
              className={css.customer}
              onClick={give}
            >
              {(readyToPack || packed || finished) && (
                <span>{finished ? "✓ 전달" : packed ? need(s) + "마리 남음" : "포장 ↓"}</span>
              )}
            </button>
            <button
              type="button"
              className={css.talk}
              onClick={give}
              disabled={!readyToPack}
              data-guest={idx}
              data-group={!!group || undefined}
              onTouchEnd={finishTap}
              data-flavor={menus[order.menu].name}
              data-price={price(order.tier, order.menu)}
              data-left={need(s)}
              data-who={order.who}
            >
              <b>
                {state.paused
                  ? "잠깐 쉬어요"
                  : need(s)
                    ? (group ? "단체 · " : "") +
                      menus[order.menu].name +
                      " " +
                      need(s) +
                      "마리 " +
                      (group ? "포장이요!" : ["주세요!", "부탁해요!", "포장이요!", "달라냥!"][order.who])
                    : group
                      ? "단체 주문 완료!"
                      : reply}
              </b>
              {order.prefer !== 15 && !finished && <small>♥ {order.prefer}g</small>}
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
                  value={patience(s) / patienceLimit(s)}
                  max="1"
                />
              )}
            </button>
          </>
        ) : live && !s.preparing ? (
          <div className={css.quiet} data-quiet>
            {seconds <= 5 ? "곧 마감" : "손님 대기 중"}
          </div>
        ) : null}
        {live && state.paused && !state.incident && (
          <button className={css.resume} onClick={() => act(-1)}>
            <Play size={17} />
            계속
          </button>
        )}
      </div>
      <div className={css.desk} ref={counter}>
        {state.memory && <div role="alert">이 브라우저에서는 기록을 저장할 수 없어요.</div>}
        {state.error && (
          <button onClick={() => location.reload()}>게임을 불러오지 못했습니다. 다시 불러오기</button>
        )}
        {mode === "ledger" && state.lesson === "ledger" && (
          <p className={css.lessonNote}>
            장사가 끝나면 순이익의 10%를 자동으로 갚아요. 가게로 돌아가서 틀을 늘리는 법을 알아봐요.
          </p>
        )}
        {mode === "shop" && state.lesson === "shop" && (
          <p className={css.lessonNote}>
            처음엔 틀 세 개로 충분해요. 수익을 모아 네 번째 틀을 사면 한 번에 더 많이 구울 수 있어요.{" "}
            <button onClick={() => go("setup")}>장보러 가기</button>
          </p>
        )}
        {mode === "ledger" && (
          <Ledger shop={p} invoice={s.invoice} update={updateBooks} close={() => go("setup")} />
        )}
        {mode === "shop" && <DebtLine shop={p} open={() => go("ledger")} />}
        {(setup || live) && (
          <>
            {setup && (
              <div
                className={css.balanceLine}
                data-turn="prep"
                data-round={p.day}
                data-counter-status
                data-cash={p.cash}
                data-available={budgetLeft}
              >
                <b>
                  <Coins aria-hidden size={20} />
                  {s.ordered ? "잔액 " : ""}
                  {won(budgetLeft)}
                </b>
                {s.ordered && (
                  <button data-stock-open onClick={() => setShopping(true)}>
                    <ShoppingBasket size={17} />
                    {s.made ? "추가 장보기" : "장보기 수정"}
                  </button>
                )}
              </div>
            )}
            {setup && work !== p && (
              <button
                className={css.work}
                data-work
                onClick={() => {
                  updateBooks(work);
                }}
              >
                새벽 시장 짐 나르기 · +{won(work.cash - p.cash)}
                <small>오늘 한 번, 다시 장볼 수 있을 만큼 벌어요.</small>
              </button>
            )}
            {setup && !s.ordered && (
              <button data-stock-open className={css.procure} onClick={() => setShopping(true)}>
                <ShoppingBasket aria-hidden size={21} />
                장보기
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
                    if (state.lesson) {
                      state.coaching = true;
                      finishIntro();
                    }
                    state.mode = "live";
                    state.msg = "";
                    onStart();
                    repaint();
                  }}
                >
                  영업 시작
                </button>
                <button
                  data-bake-ahead
                  disabled={!state.ready}
                  className={css.ahead}
                  onClick={() => {
                    if (beginPrep(s)) {
                      if (state.lesson) state.coaching = true;
                      state.mode = "live";
                      state.msg = "";
                      onStart();
                      repaint();
                    }
                  }}
                >
                  {s.made ? "이어서 굽기" : "미리 굽기"}
                </button>
              </div>
            )}
            {setup && (
              <nav aria-label="가게 관리" className={css.dock}>
                <button data-open-panel="price" onClick={() => showPanel("price")}>
                  <Tag />
                  가격표
                </button>
                <button data-open-panel="goals" onClick={() => showPanel("goals")}>
                  <Target />
                  목표
                </button>
                <button data-ledger-open data-debt={outstanding(p)} onClick={() => go("ledger")}>
                  <BookOpen />
                  상환 장부
                </button>
                <button data-shop-open onClick={() => go("shop")}>
                  <Store />
                  가게 키우기
                </button>
              </nav>
            )}
            {live && s.ordered && (
              <div className={css.prep}>
                <div className={css.tiers} role="group" aria-label="속재료 고르기" data-filling={poured}>
                  {choices.map((i) => {
                    const menu = menus[i];
                    return (
                      <button
                        key={menu.name}
                        data-menu={i}
                        onTouchEnd={finishTap}
                        data-grams={s.stock[i + 1]}
                        aria-label={menu.name + " " + s.stock[i + 1] + "g"}
                        data-short={s.stock[i + 1] < 10}
                        disabled={state.paused || s.stock[i + 1] < 10}
                        aria-pressed={s.selected === i}
                        title={
                          menu.name +
                          (s.stock[i + 1] < 10
                            ? " · 속 재료 부족"
                            : " · 골라서 틀을 누르거나 반죽에 끌어 넣기")
                        }
                        onPointerDown={(e) => {
                          if (!e.isPrimary || e.button !== 0) return;
                          ignoreClick.current = false;
                          setDragMenu(i);
                          ingredientDrag.current = {
                            menu: i,
                            pointer: e.pointerId,
                            x: e.clientX,
                            y: e.clientY,
                          };
                          e.currentTarget.setPointerCapture(e.pointerId);
                        }}
                        onPointerMove={(e) => dropIngredient(e)}
                        onPointerUp={(e) => dropIngredient(e, true)}
                        onPointerCancel={() => {
                          ingredientDrag.current = null;
                          setDropPan(-1);
                        }}
                        onClick={(e) => {
                          if (ignoreClick.current && e.detail !== 0) {
                            ignoreClick.current = false;
                            return;
                          }
                          s.selected = i;
                          repaint();
                        }}
                      >
                        {menu.name}
                      </button>
                    );
                  })}
                </div>
                <div className={css.portions} role="group" aria-label="한 마리에 넣을 속의 양">
                  <span data-batter={s.stock[0]}>
                    <b aria-label={"반죽 " + Math.floor(s.stock[0] / 50) + "회분"}>
                      {s.stock[0] < 150 ? "반죽 " + Math.floor(s.stock[0] / 50) : null}
                    </b>
                  </span>
                  {[10, 15, 20].map((g) => (
                    <button
                      key={g}
                      data-portion={g}
                      onTouchEnd={finishTap}
                      title={"속 " + g + "g"}
                      disabled={state.paused || s.stock[s.selected + 1] < g}
                      aria-pressed={s.portion === g}
                      data-liked={g === order?.prefer && g !== 15 && !finished}
                      onClick={() => {
                        s.portion = g;
                        repaint();
                      }}
                    >
                      {g}g
                    </button>
                  ))}
                </div>
              </div>
            )}
            {live && (
              <div className={css.reader} role="status" aria-live="polite">
                {tip}
              </div>
            )}
            {live && (
              <div
                data-tray
                data-heated={p.tools.includes(4)}
                data-count={s.tray.filter(Boolean).length}
                className={css.shelf}
                aria-label="구운 빵 매대"
              >
                {s.preparing && (
                  <div className={css.shelfHead}>
                    <span>
                      {p.tools.includes(4) ? (
                        <ThermometerSun aria-label="보온 중" />
                      ) : (
                        <Flame size={17} aria-hidden />
                      )}
                      {s.tray.filter(Boolean).length}/{s.tray.length}
                    </span>
                    <button
                      data-open-shop
                      onTouchEnd={finishTap}
                      disabled={state.paused}
                      onClick={() => {
                        if (!startServing(s)) return;
                        if (state.lesson) finishIntro();
                        repaint();
                      }}
                    >
                      영업 시작 <Play size={15} />
                    </button>
                  </div>
                )}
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
                        disabled={state.paused || !b || s.preparing || !markdown}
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
                              (markdown ? " · 버리기" : fit ? " · 주문한 맛" : "")
                            : i + 1 + "번 빈 매대"
                        }
                        onClick={() => {
                          if (state.paused) return;
                          if (markdown && clearTray(s, i)) {
                            fx("flip");
                            setMarkdown(false);
                            repaint();
                          }
                        }}
                      >
                        {b ? (
                          <>
                            <small>{menus[b.menu].name}</small>
                            {b.early && s.pledged && coming?.goal === "pre" && (
                              <i className={css.star} aria-hidden>
                                ★
                              </i>
                            )}
                            <Fish state="ready" />
                            {(markdown || heat <= 0) && <span>{markdown ? "버리기" : "−200"}</span>}
                            <i style={{ width: heat * 100 + "%" }} />
                          </>
                        ) : (
                          <>
                            <span aria-hidden />
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {live && (
              <div className={css.grill} data-pans={s.slot.length}>
                {s.slot.map((item, i) => {
                  const stage = stages[i],
                    filling = dropPan === i ? dragMenu : s.selected,
                    gramsLeft = s.stock[filling + 1],
                    nearBurn =
                      (stage.name === "flip" || stage.name === "ready" || stage.name === "fill") &&
                      stage.fill < 0.28,
                    suggested =
                      (stage.name === "empty" || stage.name === "oiled") &&
                      s.ordered &&
                      s.stock[0] >= 50 &&
                      s.stock[s.selected + 1] >= s.portion &&
                      live &&
                      !!order &&
                      s.selected === order.menu &&
                      stages.slice(0, i).filter((p) => p.name === "empty" || p.name === "oiled").length <
                        leftToMake,
                    word =
                      stage.name === "ready"
                        ? "매대에 놓기"
                        : stage.name === "fill"
                          ? gramsLeft < 10
                            ? "맛 바꾸기"
                            : gramsLeft < s.portion
                              ? "양 줄이기"
                              : menus[filling].name + " 넣기"
                          : (stage.name === "empty" || stage.name === "oiled") && s.ordered && emptyPanMessage
                            ? emptyPanMessage
                            : actions[stage.name];
                  return (
                    <button
                      key={i}
                      data-pan={i}
                      data-drop={dropPan === i || undefined}
                      data-flavor={item ? menus[item.menu].name : undefined}
                      data-pour={suggested || undefined}
                      data-hot={nearBurn || undefined}
                      data-stage={stage.name}
                      disabled={
                        !state.ready ||
                        state.paused ||
                        ((stage.name === "empty" || stage.name === "oiled") && s.ordered && !!emptyPanMessage)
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
                      {nearBurn && <small>곧 타요!</small>}
                      <Fish state={stage.name} menu={item?.menu} grams={item?.grams} />
                      <b>
                        {stage.name === "oiled" && !emptyPanMessage
                          ? "반죽"
                          : stage.name === "front" || stage.name === "back"
                            ? "굽는 중"
                            : stage.name === "ready"
                              ? "꺼내기"
                              : word}
                      </b>
                      <progress value={stage.fill} max="1" aria-label="익힘 상태" />
                    </button>
                  );
                })}
              </div>
            )}
            {live && (
              <div className={css.fire} role="group" aria-label="틀 불 조절">
                {([1, 2, 3] as const).map((n) => (
                  <button
                    key={n}
                    data-heat={n}
                    aria-pressed={s.heat === n}
                    disabled={state.paused}
                    aria-label={
                      "불 " +
                      n +
                      "단계 · " +
                      ["약불 · 굽는 시간 1.2배", "중불 · 기본", "강불 · 굽는 시간 0.8배"][n - 1]
                    }
                    title={["약불 · 천천히 익어요", "중불 · 기본 속도", "강불 · 빨리 익고 빨리 타요"][n - 1]}
                    onTouchEnd={finishTap}
                    onClick={() => {
                      if (setHeat(s, n)) {
                        fx("flip");
                        repaint();
                      }
                    }}
                  >
                    <Flame size={16} aria-hidden />
                    {n}
                  </button>
                ))}
              </div>
            )}
            {live && !s.preparing && (
              <div className={css.crew} data-hands={hands(s)}>
                {s.tray.some(Boolean) && (
                  <button
                    data-clear-mode
                    title={markdown ? "버리기 취소" : "빵 버리기"}
                    aria-label={markdown ? "버리기 취소" : "빵 버리기"}
                    aria-pressed={markdown}
                    disabled={state.paused}
                    onClick={() => setMarkdown(markdown ? false : idx)}
                  >
                    {markdown ? "취소" : <Trash2 size={18} />}
                  </button>
                )}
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
                    {missing} 품절 알리고 {exhausted(s) ? "마감하기" : "보내기"}
                  </button>
                ) : !finished && exhausted(s) ? (
                  <button
                    className={css.call}
                    data-close-early
                    disabled={state.paused}
                    onClick={() => {
                      closeEarly(s);
                      repaint();
                    }}
                  >
                    재료 소진 · 조기 마감
                  </button>
                ) : finished ? (
                  <button
                    disabled={state.paused}
                    className={css.call}
                    data-next-guest
                    onClick={() => {
                      callNext(s);
                      repaint();
                    }}
                  >
                    {waiting(s) ? "다음 손님" : "배웅하기"}
                  </button>
                ) : !order ? (
                  <button
                    className={css.call}
                    data-fast-wait
                    disabled={state.paused || s.slot.some(Boolean)}
                    aria-pressed={state.fast}
                    onClick={() => {
                      state.fast = !state.fast;
                      repaint();
                    }}
                  >
                    <FastForward size={16} /> {state.fast ? "기본 속도" : "3배속"}
                  </button>
                ) : wrapping(s) ? (
                  <span>나래가 옮기는 중</span>
                ) : hands(s) > 0 ? (
                  <>
                    <button
                      data-assist="oven"
                      disabled={state.paused || !available(s, "oven")}
                      onClick={() => {
                        if (assist(s, "oven")) fx("flip");
                        repaint();
                      }}
                    >
                      한 마리 부탁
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
                        진열 부탁
                      </button>
                    )}
                  </>
                ) : null}
              </div>
            )}
          </>
        )}
        {calc && priceBoard}
        {state.panel && (
          <Panel name={state.panel} close={() => showPanel(null)}>
            {state.panel === "intro" && (
              <div className={css.intro} data-intro>
                <div className={css.noteHead}>
                  <BookOpen size={19} />
                  폐업 다음 날 · 첫 장사
                </div>
                <h3>
                  남은 빚 <strong>{outstanding(p) === principal ? "10억 원" : won(outstanding(p))}</strong>
                </h3>
                <p>
                  사업을 접고 손에 남은 건 리어카 한 대와 {won(p.cash)}. 오늘은 학교 앞에서 팥붕부터 팔아
                  봐요.
                </p>
                <div className={css.firstGoal}>
                  <b>첫 목표 · 1,000원 갚기</b>
                  <p>마감할 때 순이익의 10%가 빚에서 빠져요. 남은 돈으로 틀을 늘리고 가게를 키워요.</p>
                </div>
                <button
                  data-intro-start
                  className={css.ahead}
                  onClick={() => {
                    state.panel = null;
                    state.lesson = "price";
                    repaint();
                  }}
                >
                  가격표부터 배우기 <ChevronRight size={17} />
                </button>
                <button data-intro-skip onClick={finishIntro}>
                  안내 건너뛰기
                </button>
              </div>
            )}
            {state.panel === "price" && (
              <>
                {state.lesson === "price" && (
                  <p className={css.lessonNote}>
                    ＋와 −로 가격을 바꿔 보세요. 비싸면 한 마리당 더 남지만 손님이 줄 수 있어요. 처음엔
                    1,000원을 추천해요. 정했다면 위의 ×를 누르세요.
                  </p>
                )}
                {priceBoard}
                {live && order && (
                  <p>
                    현재 주문 · {menus[order.menu].name} 한 마리 {won(price(order.tier, order.menu))}
                  </p>
                )}
              </>
            )}
            {state.panel === "goals" && (
              <>
                {state.lesson === "goals" && (
                  <p className={css.lessonNote}>
                    첫날엔 팥붕만 팔아요. 오늘 목표를 채우면 상금 700원을 받아요. 확인했다면 위의 ×를 눌러요.
                  </p>
                )}
                <p>1일 팥붕 · 2일 슈붕 · 3일 피붕 · 4일부터 단체 주문</p>
                <p data-environment>
                  {display.day}일째 · {forecast(display)}
                </p>
                <b>
                  {live && !p.total && s.sold > 0
                    ? "첫 판매 성공! 마감 후 가게 이전을 확인해요."
                    : goal(p, s.invoice)}
                </b>
                <Ratings score={s.satisfaction} />
                <details className={css.ratingInfo}>
                  <summary>만족도와 유명세는 어떻게 오르나요?</summary>
                  <p>
                    손님이 주문한 뒤 마지막 빵까지 2초 안에 건네면 +3점, 4초 안이면 +2점, 7초 안이면
                    +1점이에요. 더 걸리면 그대로예요.
                  </p>
                  <p>
                    식은 빵을 하나라도 건네면 그 팀은 바로 −4점이에요. 나눠 줘도 한 팀당 한 번만 평가해요.
                  </p>
                  <p>
                    70점에서 시작해 0~100점 사이로 바뀌어요. 10점마다 유명세가 한 단계 바뀌고 70점을 기준으로
                    방문 확률이 10%씩 달라져요. 날씨와 가격도 영향을 줘요.
                  </p>
                </details>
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
                      {mission.night === 3 ? "겨울장 도장 결승" : mission.title} · {mission.what}
                    </span>
                    <b>
                      {mission.pass && mission.done > mission.target
                        ? mission.done + " ✓"
                        : mission.done + "/" + mission.target}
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
                      나흘 중 사흘 성공하면 상금 2,500원
                      {!p.badges ? "과 황동 화구 해금" : " · 황동 화구 가동 중"}
                    </small>
                  )}
                </div>
                {mission.night === 3 && (
                  <p className={css.note}>
                    {mission.clean
                      ? "오늘 하루 할인과 폐기가 모두 0마리여야 도장을 받아요."
                      : "할인 " + s.cold + "마리 · 폐기 " + mission.waste + "마리로 오늘은 도장을 놓쳤어요."}
                  </p>
                )}

                {setup && (
                  <>
                    {" "}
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
                  </>
                )}
                {live && (
                  <>
                    <p>
                      {s.preparing
                        ? "개점 전"
                        : streetTime(s) + " · " + streetNews(s) + " · 대기 " + waiting(s) + "팀"}
                    </p>
                    {!s.preparing && (
                      <p>
                        판매 {s.sold}마리 · 완판 {s.perfect}팀 · 팁 포함 매출 {won(s.gross + s.tips)}
                      </p>
                    )}
                    {!s.preparing && coming && (
                      <p>
                        {coming.title} · {coming.rule}
                      </p>
                    )}
                  </>
                )}
              </>
            )}
            {state.panel === "stock" && (
              <>
                <b>
                  반죽 {s.stock[0]}g · {Math.floor(s.stock[0] / 50)}마리분
                </b>
                {choices.map((i) => (
                  <p key={i}>
                    {menus[i].name} {s.stock[i + 1]}g · 매대 {s.tray.filter((b) => b?.menu === i).length}마리
                  </p>
                ))}
                <p>
                  매대 {s.tray.filter(Boolean).length}/{s.tray.length} ·{" "}
                  {p.tools.includes(4) ? "온열 매대 가동 중" : "보온 " + warmMs(s) / 1000 + "초"}
                </p>
                {bulk?.ticket !== undefined && need(s, bulk.ticket) > 0 && bulk.ticket >= idx && (
                  <p>
                    단체 예약 · {bulk.customer} · {menus[bulk.menu].name} {need(s, bulk.ticket)}마리 남음
                  </p>
                )}
              </>
            )}
            {state.panel === "menu" && (
              <>
                {setup && p.day === 1 && (
                  <button
                    onClick={() => {
                      state.lesson = null;
                      showPanel("intro");
                    }}
                  >
                    첫 장사 안내 다시 보기
                  </button>
                )}
                {live && <p>{tip}</p>}
                {setup && s.made > 0 && (
                  <p>
                    준비 중에는 굽기와 보온 시간이 멈춰요. 매대 {s.tray.filter(Boolean).length}마리 · 틀{" "}
                    {s.slot.filter(Boolean).length}개 사용 중
                  </p>
                )}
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

                {setup && (
                  <>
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
                    <button className={css.more} onClick={() => go("profit")}>
                      순이익 계산기 열기
                    </button>
                  </>
                )}
                <button className={css.more} aria-expanded={tools} onClick={() => setTools(!tools)}>
                  장사 요령 {tools ? "닫기" : "보기"}{" "}
                </button>
                {tools && (
                  <p className={css.help}>
                    오후 5시부터 밤 10시까지 장사해요. 날씨와 가격에 따라 손님이 몰리거나 골목이 조용해져요.
                    초록 틀을 누르거나 매대로 끌어 구운 빵을 쌓아요. 손님을 누르면 주문한 맛만 먼저 구운
                    순서로 포장해요. 모자라면 더 구워서 다시 손님을 눌러요. 한 번에 두 마리 이상 담아 완판하면
                    한 마리당 50원씩 더 받아요. 기본 12초가 지나 식으면 200원을 깎아 줘요. 보온 덮개로 10초를
                    늘리고 온열 매대를 사면 마감까지 따뜻해요. 가로로 그으면 같은 색 틀이 한 번에 움직여요.
                    진우는 한 마리를 더 굽고 나래는 다 익은 빵을 매대로 옮겨요. 한 팀당 한 번, 기본으로 가게
                    단계만큼 도와줘요. 빈 틀을 한 번 누르면 기름칠, 한 번 더 누르면 반죽이에요. 양을 정하고
                    원하는 속을 반죽 위로 끌어 놓거나, 맛을 고른 뒤 반죽을 누르세요. 노란 테두리가 뜨면 뒤집고
                    초록색이면 매대로 옮겨요. 불은 2단계가 기본이에요. 1단계는 굽는 시간이 1.2배, 3단계는
                    0.8배예요. 센 불일수록 빨리 타니 주의하세요. 숫자키 1~
                    {s.slot.length}으로 각 틀을 눌러요. 손님이 떠나기 전에 주문을 모두 채우면 단골 팁이
                    붙어요. 맛은 직접 바꿔요. ♥ 표시대로 속을 넣으면 한 마리에 150원씩 더 받고 세 번 맞추면
                    소문이 나요. 10g을 원하지 않는 손님에게 두 마리 이상 적게 담으면 평판이 내려가요. 세
                    마리마다 다음 날 손님도 한 팀씩 줄어요. 따뜻한 빵으로 한 팀 주문을 모두 채우면 단골 수첩에
                    추억이 남아요. 주문과 다른 맛이나 여분은 매대에 올려요. 타거나 남은 빵도 재료비가 들어요.
                    마감을 확정하면 게임마스터가 다음 날 장터 사정을 알려 줘요. 일감은 선택이고 날씨나 행사
                    영향은 모두에게 적용돼요. 아침마다 반죽과 속의 도매가가 바뀌어요. 간판값을 바꾸면 지금
                    주문은 그대로 두고 새로 오는 손님부터 새 값을 받아요. 도장을 따는 날마다 700원, 나흘 중
                    사흘 성공하면 추가로 2,500원과 첫 우승 때 굽는 시간이 줄어드는 황동 화구를 받아요. 손님을
                    많이 챙기면 입소문을 듣고 골목이 더 북적여요. 마감하면 자동 저장돼요. 재료비는 장볼 때
                    따로 빼 두고 마감 때 한 번만 계산해요. 남은 순익의 10%는 빚을 갚는 데 써요.
                  </p>
                )}
              </>
            )}
          </Panel>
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
          <div
            className={css.paper}
            data-ending
            data-turn="close"
            data-round={p.day - 1}
            data-income={p.receipt.income}
          >
            <h2>{p.day - 1}일째 마감 영수증</h2>
            <p>
              판매 {p.receipt.sold}마리 · 완판 {p.receipt.teams}팀
            </p>
            <strong>영업 순이익 {won(p.receipt.income)}</strong>
            <Ratings score={satisfactionOf(p)} />
            {p.receipt.personal !== undefined && (
              <p>
                내 상환 {won(p.receipt.personal)} · 가맹점 상환 {won(p.receipt.network ?? 0)}
              </p>
            )}
            <p data-debt={outstanding(p)}>
              {outstanding(p) ? "남은 빚 " + won(outstanding(p)) : "10억 원 전액 상환 완료!"}
            </p>
            <p>
              내 지갑 {won(p.cash)} · {goal(p)}
            </p>
            <button className={css.ahead} data-confirm-close onClick={() => go("setup")}>
              마감 확정 · 내일 준비하기
            </button>
          </div>
        )}
        {done && (
          <div
            className={css.paper}
            data-ending
            data-turn="close"
            data-round={p.day - 1}
            data-income={net(s)}
          >
            <h2>
              {!s.shop.star && p.star
                ? "본점 간판에 별이 떴어요!"
                : !s.shop.stamp && p.stamp
                  ? "단골 명점 달성!"
                  : s.shop.day + "일째 마감 영수증"}
            </h2>
            {!details && (
              <>
                <strong>순이익 {won(net(s))}</strong>
                <p>
                  판매 {s.sold}마리 · {mission.pass ? "도장 획득" : "도장 실패"}
                </p>
                <p>
                  지갑 {won(p.cash)} ·{" "}
                  {outstanding(p) ? "상환 " + won(outstanding(s.shop) - outstanding(p)) : "10억 원 완납!"}
                </p>
                {mission.win && <p className={css.letter}>겨울장 우승! +{won(mission.prize)}</p>}
                {!outstanding(p) && !!outstanding(s.shop) && (
                  <p className={css.letter}>완납 도장을 받았다. 내일은 온전히 나를 위해 굽는 첫날이다.</p>
                )}
              </>
            )}
            <button data-receipt-details aria-expanded={details} onClick={() => setDetails(!details)}>
              {details ? "상세 접기" : "상세 내역"}
            </button>
            {details && (
              <>
                {coming && !s.pledged && <p>영업 중 있었던 일 · {coming.title}</p>}
                <p className={css.letter} data-verdict>
                  {mission.title} {mission.pass ? "도장 획득!" : "아쉽게 실패"} · {mission.what}{" "}
                  {mission.done}/{mission.target}
                  {!mission.clean && (
                    <>
                      <br />
                      하루 할인·폐기 0마리 조건을 놓쳤어요. 할인 {s.cold}마리 · 폐기 {mission.waste}마리
                    </>
                  )}
                  <br />
                  {mission.night < 3
                    ? "겨울장 도장 " + mission.punches + "/3 · " + (3 - mission.night) + "일 남았어요"
                    : mission.win
                      ? "겨울장 우승! " +
                        (!s.shop.badges ? "황동 화구로 더 빨리 구워요." : "우승 훈장이 늘었어요.")
                      : "겨울장 종료 · 내일 새 대회가 시작돼요."}
                </p>
                <p>
                  줄 선 손님 {s.orders.length}팀 · 가격을 보고 지나간 손님 {s.street?.refused ?? 0}팀 · 줄이
                  길어 돌아간 손님 {s.street?.crowded ?? 0}팀 · 품절로 놓친 손님 {s.shortages}팀 · 기다리다
                  떠난 손님 {s.orders.length - s.perfect - s.shortages}팀
                </p>
                <div>
                  판매 {s.sold}마리 · 매대에서 버린 빵 {s.late}마리 <b>{won(s.gross)}</b>
                </div>
                <div>
                  팁 합계 {s.perfect}팀 <b>+{won(s.tips)}</b>
                </div>
                <div>
                  오늘 산 재료 <b>−{won(s.invoice)}</b>
                </div>
                <div>
                  자리·봉투 {s.served.filter(Boolean).length}장 <b>−{won(fee(s))}</b>
                </div>
                {(s.bundleTips > 0 || s.sweeps > 0 || s.assists.length > 0) && (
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
                {bulk && (
                  <p data-bulk-result>
                    {bulk.customer} 단체 주문 ·{" "}
                    {bulk.ticket === undefined
                      ? "거절"
                      : s.served[bulk.ticket] +
                        "/" +
                        bulk.count +
                        "마리" +
                        (need(s, bulk.ticket) === 0 ? " · 팁에 " + won(bulkTip) + " 포함" : "")}
                  </p>
                )}
                <p data-tray-report>
                  매대 판매 {s.traySales}마리 · 식어서 할인 {s.cold}마리 · 매대에 남은 빵{" "}
                  {s.tray.filter(Boolean).length}마리 폐기
                </p>
                <strong>영업 순이익 {won(net(s))}</strong>
                <section className={css.payout} data-debt={outstanding(p)}>
                  {outstanding(s.shop) > 0 && (
                    <>
                      <p>
                        내 상환{" "}
                        <b data-personal={p.receipt?.personal}>
                          {p.receipt?.personal ? "−" : ""}
                          {won(p.receipt?.personal ?? 0)}
                        </b>{" "}
                        ·{" "}
                        {net(s) < 0
                          ? "적자라 상환 없음"
                          : !p.receipt?.personal
                            ? "상환할 순익 없음"
                            : p.receipt.personal === outstanding(s.shop)
                              ? "남은 빚 전액"
                              : "순익의 10%"}
                      </p>
                      {!!partners(p) && (
                        <p>
                          가맹점 {partners(p)}곳 상환 <b>+{won(p.receipt?.network ?? 0)}</b>
                        </p>
                      )}
                    </>
                  )}
                  <b>{outstanding(p) ? "남은 빚 " + won(outstanding(p)) : "10억 원 완납 · 다시 내 가게"}</b>
                  {outstanding(s.shop) === principal && outstanding(p) < principal && (
                    <p>첫 송금을 마쳤다. 드디어 빚이 줄기 시작했다.</p>
                  )}
                  {!outstanding(p) && !!outstanding(s.shop) && (
                    <p>완납 도장을 받았다. 내일은 온전히 나를 위해 굽는 첫날이다.</p>
                  )}
                </section>
                {mission.prize > 0 && <p>겨울장 상금 +{won(mission.prize)} · 지갑에 따로 넣었어요.</p>}
                <Ratings score={s.satisfaction} before={satisfactionOf(s.shop)} />
                <p data-portion-report>
                  취향 적중 {s.matches}마리 · 양이 아쉬웠던 빵 {s.thin}마리 · 단골 평판 {s.shop.fame ?? 0} →{" "}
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
                    “속이 좀 적었어.” 내일은 발길이 뜸하겠어요. 요청이 없으면 15g 이상 담아 봐요.
                  </p>
                )}

                <p>
                  {s.made - s.sold ? "총 폐기 " + (s.made - s.sold) + "마리 · " : ""}
                  {s.shortages > 0
                    ? (outOfStock.join("·") || "재료") + " 부족 · 내일 장볼 때 조금 더 담아 보세요."
                    : s.burns
                      ? "탄 빵을 치웠어요. 바쁘면 영업 전에 느긋한 속도를 골라 보세요."
                      : s.late
                        ? "한 번에 조금씩 구우면 버리는 빵을 줄일 수 있어요."
                        : !s.orders.length
                          ? "손님이 없었어요. 내일은 간판값을 낮춰 봐요."
                          : s.perfect === s.orders.length
                            ? "모든 손님이 빵을 받았어요! 다음엔 가격을 바꿔 봐요."
                            : s.made > s.sold
                              ? "빵이 남았어요. 마감 직전엔 주문받은 만큼만 구워 봐요."
                              : "다음 손님 몫을 미리 구워 봐요."}
                </p>
                {s.festival && !p.star && (
                  <p>다음에는 7팀 이상 모은 뒤 맛을 직접 골라 할인과 폐기 없이 모두 팔아 보세요.</p>
                )}
                {p.star && sum(p.memories) === 12 && (
                  <p className={css.letter}>
                    막차가 떠난 강변. 나래가 눈사람 사진을 찍고 진우는 간판 별을 따라 그려요. 소라가 ‘겨울
                    골목’을 연주하자 담요 속 보리가 귀를 쫑긋해요. 내일도 이 자리예요.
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
              </>
            )}
            <button className={css.ahead} data-confirm-close onClick={() => go("setup")}>
              마감 확정 · 내일 준비하기
            </button>
          </div>
        )}
        {mode === "shop" && (
          <div className={css.paper}>
            <h2>내 가게 · {won(p.cash)}</h2>
            <p>장볼 돈과 외상을 빼고 {won(investable)}까지 쓸 수 있어요.</p>
            {p.level === 3 && !!outstanding(p) && (
              <button onClick={() => go("ledger")}>상환 장부에서 가맹점 늘리기</button>
            )}
            <p>{stall.story}</p>
            <strong>{goal(p, s.invoice)}</strong>
            {!!stall.goal && (
              <>
                <p>더 붐비는 자리로 이전 · {stall.open} 구입 가능</p>
                <button data-expand disabled={!p.total || investable < stall.goal} onClick={() => invest(-1)}>
                  가게 이전 · {won(stall.goal)}
                </button>
              </>
            )}
            {state.msg && (
              <p className={css.shopNotice} role="status">
                {state.msg}
              </p>
            )}
            {upgrades.map((u, i) => (
              <div key={u.name} className={css.upgrade}>
                <span>
                  <b>{u.name}</b>
                  <small>{u.info}</small>
                </span>
                <button
                  data-upgrade={i}
                  disabled={
                    u.level > p.level ||
                    u.price > investable ||
                    p.tools.includes(i) ||
                    (requiresPan(i) !== undefined && !p.tools.includes(requiresPan(i)!))
                  }
                  onClick={() => invest(i)}
                >
                  {p.tools.includes(i)
                    ? "설치됨"
                    : u.level > p.level
                      ? u.level + 1 + "단계부터"
                      : requiresPan(i) !== undefined && !p.tools.includes(requiresPan(i)!)
                        ? upgrades[requiresPan(i)!].name + "부터"
                        : won(u.price)}
                </button>
              </div>
            ))}
            <button onClick={() => go("setup")}>가게로 돌아가기</button>
            <h3 className={css.diary}>단골 수첩 · {sum(p.memories)}/12</h3>
            <p>따뜻한 빵으로 주문을 다 채우면 이야기가 열려요. 한 사람당 세 가지 추억이 남아요.</p>
            {guests.map((name, i) => (
              <details key={name}>
                <summary>
                  {name}　{"♥".repeat(p.memories[i])}
                  {"♡".repeat(3 - p.memories[i])}
                </summary>
                {p.memories[i] ? (
                  stories[i].slice(0, p.memories[i]).map((a, j) => (
                    <p className={css.letter} key={j}>
                      {a}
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
      {bulk?.status === "offered" && (
        <Panel name="bulk" close={() => resolveBulk(false)}>
          <section data-bulk-offer className={css.bulk}>
            <div className={css.call}>
              <strong>{bulk.customer}에서 전화가 왔어요</strong>
              <h3>
                {menus[bulk.menu].name} 붕어빵 {bulk.count}마리
              </h3>
              <p>“여럿이 나눠 먹을 거예요. 두 봉지로 주셔도 돼요.”</p>
            </div>
            <div className={css.firstGoal}>
              <b>
                매대 {bulkReady}마리 · 반죽 {Math.floor(s.stock[0] / 50)}마리분 · {menus[bulk.menu].name}{" "}
                {s.stock[bulk.menu + 1]}g
              </b>
              <p>
                {bulkLeft
                  ? "매대 기준 " + bulkLeft + "마리 더 필요 · 기본 속 " + bulkLeft * 15 + "g"
                  : "매대에 주문량이 다 있어요."}
              </p>
              {s.orders.some((o, i) => i >= idx && o.menu === bulk.menu && need(s, i) > 0) && (
                <p>앞 손님 몫도 남겨 주세요.</p>
              )}
            </div>
            <div className={css.terms}>
              <p>줄 맨 뒤에 합류 · 차례가 오면 7초 더 기다려요.</p>
              <b>완판 팁 +{won(bulkTip)}</b> · 시간 정지 · 창을 닫으면 거절
            </div>
            <button className={css.ahead} data-bulk-accept onClick={() => resolveBulk(true)}>
              주문 받기 · 한 마리 {won(price(s.tier, bulk.menu))}
            </button>
            <button data-bulk-decline onClick={() => resolveBulk(false)}>
              이번엔 거절하기
            </button>
          </section>
        </Panel>
      )}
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
            next.heat = s.heat;
            next.oiled = s.oiled.slice();
            state.s = next;
            if (state.lesson) state.lesson = "bake";
            setShopping(false);
            repaint();
          }}
        />
      )}
    </section>
  );
}
