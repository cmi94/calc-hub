"use client";

import { useEffect, useState } from "react";
import { Minus, Plus, ArrowRight, Store, Bike, ClipboardCheck, Phone, Star } from "lucide-react";
import { type PlayEvents, useSeason } from "../dealer/useSeason";
import {
  type State,
  type Action,
  type Ticket,
  advance,
  colorAt,
  event,
  estimate,
  gear,
  initial,
  isState,
  maxOrder,
  nights,
  priceList,
  recipes,
  rent,
  rush,
  sold,
  start,
  suggest,
  target,
  tier,
  tip,
  unitCost,
  venue,
} from "./engine";
import Stall from "./Stall";
import ui from "./chicken.module.css";

const money = (n: number) => (n * 1000).toLocaleString("ko-KR") + "원";
const profit = (n: number) => (n > 0 ? "+" : "") + money(n);
type Stage = { s: State; act: (a: Action) => void };

function Setup({ s, act, t, set }: Stage & { t: Ticket; set: (ticket: Ticket) => void }) {
  const cost = unitCost(s, t.recipe);
  const fixed = rent(s);
  const day = event(s);
  const predicted = estimate(s, t.recipe, t.price);
  const max = maxOrder(s, t.recipe);
  const spend = t.batch * cost + fixed;
  function adjust(recipe: number, price: number, batch: number) {
    set({ recipe, price, batch: Math.max(1, Math.min(maxOrder(s, recipe), batch)) });
  }
  if (maxOrder(s, 0) < 4)
    return (
      <div className={ui.alert}>
        <p>재료비가 바닥났어요. 하루 쉬면서 옆집 주방에서 돈을 모아 보세요.</p>
        <button data-action="relief" className={ui.primary} onClick={() => act({ kind: "relief" })}>
          옆집 돕기 · {profit(150 - fixed)}
        </button>
      </div>
    );
  return (
    <>
      <div className={ui.news}>
        <b>{day.name}</b>
        <span>인기 메뉴 · {recipes[day.preferred].name}</span>
      </div>
      <small>{day.club}에서 단체 주문을 문의했어요. 매장에 줄 설 손님 몫도 생각해 보세요.</small>
      <div className={ui.columns}>
        <div>
          <div className={ui.label}>
            오늘의 메뉴 <span>마리당 원가 {money(cost)}</span>
          </div>
          <div className={ui.choices} role="group" aria-label="오늘의 메뉴">
            {recipes.map((recipe, i) => (
              <button
                key={recipe.name}
                disabled={recipe.level > tier(s)}
                aria-pressed={t.recipe === i}
                onClick={() => adjust(i, priceList(i)[priceList(t.recipe).indexOf(t.price)], t.batch)}
              >
                {["후라이드", "양념", "마늘 바삭"][i]}
                {recipe.level > tier(s) && <small>{recipe.level === 1 ? 24 : 76}마리 달성 시</small>}
              </button>
            ))}
          </div>
          <div className={ui.label}>
            판매가{" "}
            <span>
              예상 방문 {predicted - 3}~{predicted + 3}명
            </span>
          </div>
          <div className={ui.choices} role="group" aria-label="판매가">
            {priceList(t.recipe).map((price, i) => (
              <button
                key={price}
                aria-pressed={t.price === price}
                onClick={() => adjust(t.recipe, price, t.batch)}
              >
                {["할인", "기본", "고가"][i]}
                <small>{money(price)}</small>
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className={ui.label}>
            재료 주문 <span>최대 {max}마리</span>
          </div>
          <div className={ui.step}>
            <button
              aria-label="주문 한 마리 빼기"
              disabled={t.batch <= 1}
              onClick={() => adjust(t.recipe, t.price, t.batch - 1)}
            >
              <Minus size={18} />
            </button>
            <strong>{t.batch}마리</strong>
            <button
              aria-label="주문 한 마리 더하기"
              disabled={t.batch >= max}
              onClick={() => adjust(t.recipe, t.price, t.batch + 1)}
            >
              <Plus size={18} />
            </button>
            <button onClick={() => adjust(t.recipe, t.price, max)}>최대</button>
          </div>
          <div className={ui.slip}>
            <p>
              재료비 <strong>{money(cost * t.batch)}</strong>
            </p>
            <p>
              하루 고정비 <strong>{money(fixed)}</strong>
            </p>
            <p>
              본전까지 <strong>{Math.ceil(spend / t.price)}마리</strong>
            </p>
          </div>
        </div>
      </div>
      <button className={ui.primary} data-action="open" onClick={() => act({ kind: "open", ticket: t })}>
        {t.batch}마리 준비하고 문 열기 <ArrowRight size={17} />
      </button>
      <small>
        {!s.log.length &&
          "퇴직금으로 연 첫 가게예요. 열흘 안에 역전 직영점까지 키우고 " +
            money(target) +
            "을 모으면 2호점을 열어요. "}
        매장에선 한 명당 한 마리, 단체는 따로 주문해요. 남은 닭은 버려요.
      </small>
    </>
  );
}

function Fryer({ s, act }: Stage) {
  const [position, setPosition] = useState(0);
  const [heating, setHeating] = useState(false);
  const [manual, setManual] = useState(false);
  const speed = 1750 - 200 * tier(s);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) setManual(true);
  }, []);
  useEffect(() => {
    if (!heating || s.crisp || manual) return;
    const start = performance.now();
    let frame: number;
    function animate(time: number) {
      const cycle = (Math.max(time - start, 0) / speed) % 2;
      setPosition(1 - Math.abs(cycle - 1));
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [heating, manual, s.crisp, speed]);
  const color = s.crisp ?? colorAt(position);
  const gold = color === "gold";
  const fill = { pale: "#ffdf94", gold: "#fb9b1e", dark: "#a85732" }[color];
  const result = gold
    ? "바삭! 판매 한 마리당 팁 1,000원"
    : color === "pale"
      ? "조금 일러서 한 번 더 튀겼어요. 다음엔 노릇해질 때까지!"
      : "너무 진해졌어요. 다음엔 한 박자 빨리!";
  return (
    <div className={ui.fryer}>
      <svg viewBox="0 0 100 84" width="85" height="72" aria-hidden="true">
        <path d="M4 42H96L89 78H11Z" fill="#724637" stroke="#582e28" strokeWidth="3" />
        <ellipse cx="50" cy="43" rx="46" ry="19" fill="#ffcd52" stroke="#582e28" strokeWidth="3" />
        <g className={heating && !s.crisp ? ui.sizzle : undefined}>
          <path
            d="M54 35L75 16Q73 4 82 6Q86 7 86 12Q98 11 93 21Q90 24 83 22L65 44Z"
            fill="#fff4d1"
            stroke="#632e28"
            strokeWidth="3"
          />
          <path
            d="M29 25Q41 13 52 22Q72 22 67 38Q65 51 52 51Q42 66 30 57Q16 56 16 43Q14 28 29 25Z"
            fill={fill}
            stroke="#632e28"
            strokeWidth="3"
          />
          <path
            d="M22 39Q23 31 33 31M37 26H43M42 44H47M54 33H58M29 49H34"
            stroke="#fff0a0"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
        {[10, 38, 71, 84].map((x, i) => (
          <circle fill="#fff7c9" key={x} cx={x} cy={i % 2 ? 52 : 43} r={i % 2 ? 3 : 4} />
        ))}
        {gold && (
          <path
            d="M13 6L16 14L22 17L16 20L13 29L10 20L3 17L10 14Z M65 4L67 9L72 11L67 14L65 19L63 14L58 11L63 9Z"
            fill="#fcaf16"
          />
        )}
      </svg>
      <div>
        {s.crisp ? (
          <b role="status">{result}</b>
        ) : (
          <>
            <strong>
              {heating
                ? gold
                  ? "노릇해요! 지금!"
                  : manual
                    ? "불 조절로 노릇하게!"
                    : color === "pale"
                      ? "아직 연해요"
                      : "너무 진해요"
                : "노릇할 때 건지면 팁! 바로 팔아도 돼요."}
            </strong>
            <div className={ui.scale} aria-hidden="true">
              <i style={{ left: position * 100 + "%" }} />
            </div>
            <div className={ui.timing}>
              {!heating ? (
                <button data-action="heat" onClick={() => setHeating(true)}>
                  직접 튀기기
                </button>
              ) : (
                <button data-action="scoop" onClick={() => act({ kind: "scoop", position })}>
                  지금 건지기
                </button>
              )}
              {manual && heating ? (
                <button onClick={() => setPosition((p) => (p + 0.25) % 1)}>불 조절</button>
              ) : (
                <button aria-pressed={manual} onClick={() => setManual(!manual)}>
                  {manual ? "수동 ✓" : "수동"}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
function Serve({ s, act }: Stage) {
  const t = s.ticket!;
  const { regulars, requested, clubPrice, delivery } = rush(s, t);
  const day = event(s);
  const local = Math.min(regulars, t.batch);
  const afterClub = Math.min(regulars, t.batch - requested);
  const spend = t.batch * unitCost(s, t.recipe) + rent(s);
  const fans = (served: number) =>
    regulars - served > 4
      ? s.fans
        ? "단골 이탈"
        : "긴 대기 줄"
      : regulars - served <= 1
        ? s.fans === 7
          ? "단골 가득"
          : "새 단골"
        : "단골 유지";
  const bonus = tip(s);
  return (
    <>
      <div className={ui.news}>
        <b>
          {recipes[t.recipe].name} {t.batch}마리
        </b>
        <span>
          매장 손님 {regulars}명 · 마리당 {money(t.price)}
        </span>
      </div>
      <Fryer s={s} act={act} />
      <div className={ui.speech}>
        <Phone size={19} />
        <div>
          <b>
            {day.club} · {requested}마리 요청
          </b>
          <p>
            “{day.message} 마리당 {money(clubPrice)}에 될까요?”
          </p>
        </div>
      </div>
      <div className={ui.options}>
        <button
          className={ui.order}
          data-action="serve"
          onClick={() => act({ kind: "serve", route: "regular" })}
        >
          <b>줄 선 손님 먼저</b>
          <span>
            {local}명 응대 · 폐기 {t.batch - local}마리 · {fans(local)}
          </span>
          <strong>{profit(local * (t.price + bonus) - spend)}</strong>
        </button>
        <button
          className={ui.order}
          data-action="serve"
          onClick={() => act({ kind: "serve", route: "club" })}
        >
          <b>단체 예약 먼저 받기</b>
          <span>
            단체 {requested}마리 · 매장 {afterClub}명 · {fans(afterClub)}
          </span>
          <strong>{profit(afterClub * (t.price + bonus) + requested * (clubPrice + bonus) - spend)}</strong>
        </button>
        {s.gear.includes(1) && (
          <button
            className={ui.order}
            data-action="serve"
            disabled={!delivery}
            onClick={() => act({ kind: "serve", route: "delivery" })}
          >
            <b>
              <Bike size={17} />
              야식 배달
            </b>
            <span>
              {delivery
                ? "매장 먼저 · " + delivery + "마리 배달 · " + fans(local)
                : "매장 몫을 빼면 남는 닭이 없어요"}
            </span>
            {delivery > 0 && (
              <strong>{profit(local * (t.price + bonus) + delivery * (t.price - 4 + bonus) - spend)}</strong>
            )}
          </button>
        )}
      </div>
      <small>
        버튼에 오늘의 순이익을 표시했어요. 매장에서 놓친 손님이 1명 이하면 단골이 늘고, 5명 이상이면 줄어요.
        단골은 최대 7명이에요.
      </small>
    </>
  );
}

function Receipt({ s, act }: Stage) {
  const entry = s.log[s.log.length - 1];
  const before = tier({ ...s, log: s.log.slice(0, -1) });
  const after = tier(s);
  const reserve = rent(s) + unitCost(s, 0) * 4;
  return (
    <>
      {after > before && (
        <div className={ui.unlock} role="status">
          <Store size={19} />
          <div>
            <b>{venue(after)} 확장 완료!</b>
            <p>
              {after === 1 ? "골목 이웃들" : "역 앞 손님들"}이 간판을 보고 모였어요. {recipes[after].name}{" "}
              출시 · 조리 +5마리 · 기본 방문 +6명
            </p>
          </div>
        </div>
      )}
      <div className={ui.slip} aria-live="polite">
        <p>
          {entry.recipe} · {entry.sold}마리 판매 <strong>{profit(entry.net)}</strong>
        </p>
        <p>
          매출 {money(entry.revenue)} <span>비용 {money(entry.cost + entry.rent)}</span>
        </p>
        <p>
          폐기 {entry.waste}마리 · 놓친 손님 {entry.missed}명{" "}
          <span>단골 {entry.fans > 0 ? "+1" : entry.fans}명</span>
        </p>
        <blockquote>“{entry.review}”</blockquote>
      </div>
      {s.phase === "receipt" && (
        <>
          <div className={ui.label}>
            번 돈으로 투자하기 <span>내일 준비금 {money(reserve)} 확보</span>
          </div>
          <div className={ui.shop}>
            {gear.map((item, i) => {
              const has = s.gear.includes(i);
              return (
                <button
                  key={item.name}
                  data-action="upgrade"
                  disabled={has || item.price + reserve > s.cash}
                  onClick={() => act({ kind: "upgrade", i })}
                >
                  <b>
                    {item.name} · {has ? "보유" : money(item.price)}
                  </b>
                  <span>
                    {item.detail}
                    {!has && item.price + reserve > s.cash && " · 준비금 부족"}
                  </span>
                </button>
              );
            })}
          </div>
          <button data-action="next" className={ui.primary} onClick={() => act({ kind: "next" })}>
            {s.log.length + 1}일 차 영업 준비
            <ArrowRight size={17} />
          </button>
        </>
      )}
    </>
  );
}

export default function Game(events: PlayEvents) {
  const {
    state: s,
    ready,
    act,
    replay,
    warning,
    best,
    previous,
  } = useSeason("dagyesan.chicken.v1", start, isState, advance, events);
  const [draft, setDraft] = useState<Ticket | null>(null);
  const t = s.ticket ?? draft ?? suggest(s);
  const end = s.phase === "end";
  const done = s.phase === "receipt" || end;
  const served = sold(s);
  const level = tier(s);
  const shift = s.log.length + Number(!done);
  const goods = done ? s.log[s.log.length - 1] : null;
  const visitors = goods
    ? goods.sold + goods.missed
    : s.ticket
      ? rush(s, s.ticket).regulars
      : estimate(s, t.recipe, t.price);
  const won = s.cash >= target && level === 2;
  const lastRecipe = goods ? recipes.findIndex((r) => r.name === goods.recipe) : t.recipe;
  const dispatch = (a: Action) => {
    act(a);
    setDraft(null);
  };
  return (
    <section className={ui.game} data-game="chicken" data-phase={s.phase} aria-label="달밤 치킨 경영">
      <div className={ui.belt}>
        <div>
          <Store size={17} />
          <b>{venue(level)}</b>
          <span>
            {shift} / {nights}일
          </span>
        </div>
        <div>
          <Star size={14} fill="currentColor" /> 단골 {s.fans}명
        </div>
      </div>
      <Stall
        key={level}
        level={level}
        visitors={visitors}
        recipe={Math.max(0, lastRecipe)}
        equipment={s.gear}
        busy={s.phase === "sale"}
      />
      <div className={ui.wallet}>
        <div>
          <b>{s.phase === "sale" ? "정산 전 잔액" : "가게 잔액"}</b>
          <strong>{money(s.cash)}</strong>
        </div>
        <div>
          <b>누적 판매</b>
          <strong>{served}마리</strong>
        </div>
      </div>
      <div className={ui.mission}>
        <ClipboardCheck size={16} />
        {end
          ? won
            ? "2호점 계약 성사!"
            : "10일 영업 마감"
          : level < 2
            ? (level === 0 ? 24 - served : 76 - served) +
              "마리 더 팔면 " +
              venue(level + 1) +
              " 확장 · " +
              recipes[level + 1].name +
              " 출시"
            : "10일 마감까지 " + money(target) + "을 모아 2호점 열기"}
      </div>
      <fieldset className={ui.floor} disabled={!ready}>
        {s.phase === "market" ? (
          <Setup s={s} act={dispatch} t={t} set={setDraft} />
        ) : s.phase === "sale" ? (
          <Serve s={s} act={dispatch} />
        ) : (
          <Receipt s={s} act={dispatch} />
        )}
        {end && (
          <div className={ui.finish}>
            <h3>개업 자금 대비 {profit(s.cash - initial)}</h3>
            <p>
              {won
                ? "시장 포장마차에서 쓰던 집게를 2호점 벽에 걸었어요. " +
                  (s.log.every((d) => d.waste === 0)
                    ? "열흘 내내 한 마리도 버리지 않았어요. 동네 신문에 그 비결을 묻는 기사가 실렸어요."
                    : "첫 손님이 간판을 가리키며 웃어요. ‘여기도 달밤이네요!’ 다음엔 폐기 없이 열흘을 보내 볼까요?")
                : level < 2
                  ? "역전 직영점까지 " +
                    (76 - served) +
                    "마리 부족했어요. " +
                    (s.gear.includes(0)
                      ? "인기 메뉴를 할인해 손님을 더 모아 보세요."
                      : "쌍둥이 튀김기로 조리량을 늘려 보세요.")
                  : "2호점까지 " +
                    money(target - s.cash) +
                    " 부족했어요. " +
                    (s.log.some((d) => d.waste > 2)
                      ? "닭이 남았던 날은 주문량을 줄여 보세요."
                      : "매장 판매가와 단체 주문 단가를 비교해 보세요.")}
            </p>
            <p>
              최고 {money(best ?? s.cash)}{" "}
              {previous !== null && " · 직전 판 대비 " + profit(s.cash - previous)}
            </p>
            <button data-action="replay" className={ui.primary} onClick={() => replay(true)}>
              같은 상권으로 다시 도전
            </button>
            <button data-action="reshuffle" onClick={() => replay(false)}>
              다른 상권에서 개업
            </button>
          </div>
        )}
        {s.log.length > 0 && (
          <details className={ui.book}>
            <summary>장사 수첩 · {s.log.length}일치</summary>
            {s.log.map((d, i) => (
              <p key={i}>
                {i + 1}일 · {d.recipe} {d.sold}마리 <b>{profit(d.net)}</b>
              </p>
            ))}
            <p>
              투자비 <b>−{money(s.gear.reduce((sum, i) => sum + gear[i].price, 0))}</b>
            </p>
          </details>
        )}
        <small>{warning || "이 기기에 자동 저장 · 가상의 퇴직금과 시장 가격으로 진행됩니다."}</small>
      </fieldset>
    </section>
  );
}
