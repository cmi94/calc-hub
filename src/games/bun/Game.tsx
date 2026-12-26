"use client";
import { useEffect, useReducer, useRef, useState } from "react";
import type { PlayEvents } from "../catalog";
import { pastry } from "./art";
import {
  buy,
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
  price,
  prices,
  settle,
  shift,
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
  front: "앞면 굽는 중",
  back: "뒷면 굽는 중",
  flip: "뒤집기!",
  ready: "팔기!",
  burn: "탄 빵 치우기",
};
function Fish({ state }: { state: Phase }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (ref.current)
      pastry(
        ref.current,
        state === "front" ? "cooking" : state === "flip" || state === "back" ? "ready" : state,
      );
  }, [state]);
  return <canvas width={58} height={34} ref={ref} aria-hidden />;
}
function safeLoad() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "null");
    if (validShop(data)) return data as Shop;
  } catch {}
  return initial();
}
type Mode = "setup" | "live" | "result" | "shop" | "profit";
export default function Game({ onStart, onFinish }: PlayEvents) {
  const [, repaint] = useReducer((n) => n + 1, 0);
  const m = useRef({
    s: shift(initial(), 1),
    shop: initial(),
    mode: "setup" as Mode,
    paused: false,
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
  const host = useRef<HTMLDivElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const [amounts, setAmounts] = useState(["10", "1", "0"]);
  const [tools, setTools] = useState(false);
  const live = mode === "live",
    done = mode === "result",
    setup = mode === "setup",
    calc = mode === "profit";
  const stall = stops[p.level],
    idx = indexOfGuest(s),
    order = s.orders[idx],
    next = s.orders[idx + 1];
  const display = mode === "result" ? s.shop : p;
  const level = display.level;
  const q = request(s),
    auto = p.tools.includes(3),
    finished = need(s) === 0;
  const newStories = s.orders.flatMap((o, i) =>
    s.gifts[i] === 1 && request(s, i).chapter < 3 ? [{ who: o.who, story: request(s, i).story }] : [],
  );
  const reply =
    s.gifts[idx] === 1
      ? q.reply
      : s.gifts[idx] === 0
        ? ["앗, 다음에 부탁할게요!", "흠, 다른 게 필요해요.", "마음만 받을게요!", "이건 됐다냥…"][order.who]
        : q.chapter < 3
          ? q.prompt
          : ["동생이랑 먹을게요!", "별 보러 갈게요!", "공연 때 또 봐요!", "고맙다냥!"][order.who];
  const tip =
    s.festival && need(s) > 0 && s.selected !== order.menu
      ? menus[order.menu].name + " 버튼을 눌러 맛을 바꿔요"
      : s.until > s.elapsed
        ? s.hint
        : need(s) === 0
          ? next
            ? "다음 주문은 " + menus[next.menu].name + " " + next.count + "마리"
            : "마지막 주문까지 끝났어요!"
          : auto
            ? "뒤집기는 자동! 초록 틀을 눌러 팔아요"
            : "반죽 → 뒤집기 → 팔기";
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
    if (nextMode !== "result" && nextMode !== "live") {
      state.s = shift(state.shop, state.s.tier, state.s.festival);
      state.msg = "";
    }
    state.mode = nextMode;
    state.paused = false;
    setTools(false);
    repaint();
  }
  function act(i: number) {
    if (!state.ready) return;
    if (i === -1 && state.mode === "live") {
      state.paused = !state.paused;
      repaint();
      return;
    }
    if (state.paused || i < 0 || i >= state.s.slot.length) return;
    if (state.mode === "setup") {
      state.mode = "live";
      state.msg = "";
      onStart();
    }
    if (state.mode !== "live") return;
    const sound = tap(state.s, i);
    if (sound) fx(sound);
    repaint();
  }
  function invest(i: number) {
    const old = state.shop;
    state.shop = buy(old, i);
    if (state.shop === old) return;
    state.s = shift(state.shop, s.tier, s.festival);
    state.msg =
      i === -1
        ? stops[state.shop.level].name + " 이전 완료! " + menus[state.shop.level].name + " 출시"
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
    state.s = shift(state.shop, 1);
    if (new URLSearchParams(location.search).get("mode") === "profit") state.mode = "profit";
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
    if (host.current) observer.observe(host.current);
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
            tick(day, Math.min(delta, 120) * (state.slow ? 0.65 : 1));
            budget += delta;
            if (day.closed) {
              state.shop = settle(day);
              state.mode = "result";
              save();
              setAmounts([String(day.sold), String(day.made - day.sold), "0"]);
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
  const nums = amounts.map(Number);
  const valid = amounts.every(
    (v, i) => v !== "" && Number.isInteger(nums[i]) && nums[i] >= 0 && nums[i] <= 99999999,
  );
  return (
    <section data-game="bun" data-mode={mode} className={css.game} aria-label="막차 붕어빵">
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
        <button disabled={live} aria-pressed={calc} onClick={() => go("profit")}>
          순이익 계산기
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
      <div className={css.awning} data-level={level}>
        <strong>
          <Fish state="ready" />
          {p.star ? "★ " : ""}
          {s.festival ? "별빛 야시장" : stops[level].name}
          <Fish state="ready" />
        </strong>
      </div>
      <div className={css.lane}>
        <div className={css.stage} ref={host} aria-hidden />
        <div className={css.stop}>
          <span>{live ? "막차까지" : weather[(display.day - 1) % 4]}</span>
          <b>{live ? Math.ceil((duration(s) - s.elapsed) / 1000) + "초" : display.day + "일째"}</b>
        </div>
        <div className={css.talk} data-guest={idx} data-left={need(s)} data-who={order.who}>
          <b>
            {state.paused
              ? "잠깐 쉬어요"
              : done
                ? s.perfect === s.orders.length
                  ? "모두 받았네요!"
                  : "막차가 떠났어요"
                : calc
                  ? "얼마가 남을까?"
                  : mode === "shop"
                    ? "더 큰 가게로!"
                    : need(s)
                      ? menus[order.menu].name +
                        " " +
                        need(s) +
                        "마리 " +
                        ["주세요!", "부탁해요!", "포장이요!", "달라냥!"][order.who]
                      : reply}
          </b>
          <small>
            {live || setup
              ? guests[order.who] + " · " + (idx + 1) + "/" + s.orders.length + "팀"
              : done
                ? "주문 완성 " + s.perfect + "팀"
                : mode === "shop"
                  ? "누적 판매 " + p.total + "마리"
                  : "팥 한 마리 기준"}
          </small>
          {live && (
            <progress aria-label="손님 대기 시간" value={1 - (s.elapsed % s.period) / s.period} max="1" />
          )}
        </div>
      </div>
      <div className={css.desk}>
        {state.memory && <div role="alert">이 브라우저에서는 기록을 저장할 수 없어요.</div>}
        {state.error && (
          <button onClick={() => location.reload()}>게임을 불러오지 못했습니다. 다시 불러오기</button>
        )}
        {(setup || live) && (
          <>
            <div className={css.status}>
              <b>{live ? "판매 " + s.sold + "마리" : "보유 " + won(p.cash)}</b>
              <b>{live ? "순익 " + won(net(s)) : "최고 " + won(p.best)}</b>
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
            <div className={css.message} role="status">
              {!state.ready
                ? "화구에 불을 붙이는 중…"
                : setup
                  ? s.festival
                    ? "맛을 직접 골라요 · 폐기나 할인 없이 7팀 완판!"
                    : auto
                      ? "틀을 누르면 시작 · 자동으로 뒤집힌 뒤 초록 틀을 눌러요"
                      : "틀을 눌러 시작 → 노란 틀 뒤집기 → 초록 틀 팔기"
                  : state.paused
                    ? "계속을 눌러 이어서 장사하세요"
                    : tip}
            </div>
            {p.level > 0 && (
              <div className={css.tiers}>
                {menus.slice(0, p.level + 1).map((menu, i) => (
                  <button
                    disabled={state.paused}
                    key={menu.name}
                    data-menu={i}
                    aria-pressed={s.selected === i}
                    onClick={() => {
                      s.selected = i;
                      repaint();
                    }}
                  >
                    {menu.name} <small>{price(s.tier, i)}</small>
                  </button>
                ))}
              </div>
            )}
            <div className={css.grill}>
              {s.slot.map((item, i) => {
                const stage = phase(s, i),
                  word = actions[stage.name];
                return (
                  <button
                    key={i}
                    data-pan={i}
                    data-stage={stage.name}
                    disabled={!state.ready || state.paused}
                    aria-label={i + 1 + "번 틀 " + word}
                    onClick={() => act(i)}
                  >
                    <small>{item ? menus[item.menu].name : i + 1 + "번 틀"}</small>
                    <Fish state={stage.name} />
                    <b>{word}</b>
                    <progress value={stage.fill} max="1" aria-label="익힘 상태" />
                  </button>
                );
              })}
            </div>
            {live && finished && s.gifts[idx] === -1 && q.chapter < 3 && !state.paused ? (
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
              live && (
                <div className={css.note}>
                  {next ? "다음 · " + menus[next.menu].name + " " + next.count + "마리" : "마지막 손님"}　·　
                  {menus[s.selected].name} 원가 {menus[s.selected].cost}원
                </div>
              )
            )}
          </>
        )}
        {(setup || calc) && (
          <div className={css.tiers}>
            <span>팥 가격</span>
            {prices.map((v, i) => (
              <button
                data-price={i}
                key={v}
                aria-pressed={s.tier === i}
                onClick={() => {
                  state.s = shift(p, i, s.festival);
                  repaint();
                }}
              >
                {won(v)}
              </button>
            ))}
          </div>
        )}
        {setup && (
          <>
            <div className={css.note}>
              총 주문 {sum(s.orders.map((o) => o.count))}마리 · 가격을 높이면 주문이 줄어요
            </div>
            {p.stamp && (
              <button
                data-festival
                aria-pressed={s.festival}
                className={css.festival}
                onClick={() => {
                  state.s = shift(p, s.tier, !s.festival);
                  repaint();
                }}
              >
                {s.festival ? "★ 야시장 도전 중 · 일반 영업으로" : "☆ 별빛 야시장 도전 · 맛 직접 선택"}
              </button>
            )}
            <button className={css.target} onClick={() => go("shop")}>
              <span>다음 목표</span>
              <b>{goal(p)} →</b>
            </button>
            <button className={css.more} aria-expanded={tools} onClick={() => setTools(!tools)}>
              장사 요령 {tools ? "닫기" : "보기"}{" "}
            </button>
            {tools && (
              <p className={css.help}>
                틀을 눌러 반죽을 부어요. 노란 테두리가 뜨면 뒤집고 초록색이면 팔아요. 숫자키 1~{s.slot.length}
                도 돼요. 손님이 떠나기 전에 주문을 모두 채우면 단골 팁이 붙어요. 일반 영업에선 주문에 맞춰
                맛이 자동으로 바뀌고, 야시장에선 직접 골라요. 말풍선을 보고 어울리는 선물을 건네면 단골 수첩에
                추억이 남아요. 주문과 다른 맛이나 여분은 할인해서 200원에 팔아요. 타거나 남은 빵도 재료비가
                들어요. 마감하면 자동 저장됩니다. 적자가 나도 보유금은 0원 아래로 떨어지지 않아요.
              </p>
            )}
          </>
        )}
        {calc && (
          <div className={css.paper}>
            <h2>팥 붕어빵 장사 수첩</h2>
            <p>모든 빵을 팥으로 가정해요. 원가는 300원, 팁은 빼고 할인 판매분도 폐기로 계산해요.</p>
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
                ? "예상 순익 " + won((prices[s.tier] - 300) * nums[0] - 300 * nums[1] - nums[2])
                : "0~99,999,999 사이의 정수를 적어주세요"}
            </strong>
            <button onClick={() => go("setup")}>이 가격으로 장사하기</button>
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
            <div>
              판매 {s.sold}마리 · 할인 {s.late}마리 <b>{won(s.gross)}</b>
            </div>
            <div>
              단골 팁 {s.perfect}팀 <b>+{won(s.tips)}</b>
            </div>
            <div>
              재료비 {s.made}개분 <b>−{won(s.cost)}</b>
            </div>
            <strong>순이익 {won(net(s))}</strong>
            <p>
              {s.made - s.sold - s.late ? "폐기 " + (s.made - s.sold - s.late) + "마리 · " : ""}
              {s.burns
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
              <p>다음에는 맛을 직접 고르고, 버리거나 할인한 빵 없이 모든 주문을 완성해 보세요.</p>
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
            <div className={css.row}>
              <button onClick={() => go("shop")}>가게 키우기</button>
              <button onClick={() => go("setup")}>다음 날 장사</button>
            </div>
            <button className={css.link} onClick={() => go("profit")}>
              모두 팥이었다면? 순익 계산하기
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
                <p>
                  손님 {stall.guest} → {stall.guest + 1}팀 · {stall.open} 구입 가능
                </p>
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
    </section>
  );
}
