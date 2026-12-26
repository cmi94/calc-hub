"use client";
import { ShiftRoute } from "../ShiftRoute";
import { RoundCard } from "../RoundCard";
import { TurnBar } from "../TurnBar";
import {
  ShoppingBasket,
  CookingPot,
  HandPlatter,
  ReceiptText,
  UsersRound,
  SlidersHorizontal,
  LockKeyhole,
} from "lucide-react";

import { useEffect, useRef, useLayoutEffect } from "react";
import { Minus, Plus, ArrowRight, Store, Bike, ClipboardCheck, Phone, Star } from "lucide-react";
import { type PlayEvents, useSeason } from "../dealer/useSeason";
import {
  type State,
  guests,
  hats,
  toppings,
  packingList,
  packingTip,
  sides,
  challenge,
  challenges,
  carry,
  stamps,
  type Action,
  type Ticket,
  advance,
  marketShift,
  event,
  environment,
  roundEvent,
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
import PhaserStage from "../PhaserStage";
import { counterScene } from "./counter";
import { packingScene } from "./packing";
import { kitchenScene } from "./kitchen";
import Stall from "./Stall";
import ui from "./chicken.module.css";

const money = (n: number) => (n * 1000).toLocaleString("ko-KR") + "원";
const profit = (n: number) => (n > 0 ? "+" : "") + money(n);
const tasks = [
  ["준비", ShoppingBasket],
  ["조리", CookingPot],
  ["응대", HandPlatter],
  ["마감", ReceiptText],
] as const;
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
          옆집 조리대 맡기 · 고정비 빼고 {profit(150 - fixed)}부터
        </button>
      </div>
    );
  return (
    <>
      <small>{day.club}에서 단체 주문을 문의했어요. 매장에 줄 설 손님 몫도 생각해 보세요.</small>
      <div className={ui.columns}>
        <div>
          <div className={ui.label}>
            오늘의 메뉴{" "}
            <span>
              마리당 {money(cost)} · {["도매가 하락", "보통 시세", "도매가 상승"][marketShift(s) + 1]}
            </span>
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
                {recipe.level > tier(s) && (
                  <small className={ui.lock}>
                    <LockKeyhole aria-hidden size={11} />
                    {recipe.level === 1 ? 24 : 76}마리 달성 시
                  </small>
                )}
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
                <span data-estimate={price}>
                  <UsersRound size={13} aria-hidden />약 {estimate(s, t.recipe, price)}명
                </span>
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
          <div
            role="status"
            className={ui.supply}
            data-supply={t.batch < predicted - 3 ? "short" : t.batch > predicted + 3 ? "extra" : "within"}
          >
            <div>
              <b>매장 손님 몫</b>
              <span>
                {t.batch < predicted - 3
                  ? "기다릴 손님이 많아요"
                  : t.batch > predicted + 3
                    ? "단체 주문도 살펴보세요"
                    : "예상 방문 범위 안이에요"}
              </span>
            </div>
            <div className={ui.stockBar} aria-hidden>
              <i style={{ width: (100 * t.batch) / Math.max(max, predicted + 3) + "%" }} />
              <span
                style={{
                  left: (100 * (predicted - 3)) / Math.max(max, predicted + 3) + "%",
                  width: 600 / Math.max(max, predicted + 3) + "%",
                }}
              />
            </div>
            <small>준비 {t.batch}마리 · 점선은 예상 방문 범위</small>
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
      <button
        className={ui.primary}
        data-action="open"
        disabled={t.batch > max}
        onClick={() => act({ kind: "open", ticket: t })}
      >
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

function Packing({ s, act }: Stage) {
  const read = useRef({ s, submit: (item: number) => act({ kind: "pack", item }) });
  useEffect(() => {
    read.current = { s, submit: (item: number) => act({ kind: "pack", item }) };
  }, [s, act]);
  const pack = s.pack!;
  const queue = packingList(s, pack.route);
  const { requested, delivery } = rush(s, s.ticket!);
  const club = pack.route === "club";
  const count = club ? requested : delivery;
  const canCancel = pack.step === Number(s.gear.includes(3)) && !pack.errors;
  return (
    <div className={ui.kitchen} data-pack={pack.route} data-packed={pack.step} data-errors={pack.errors}>
      <div className={ui.news}>
        <b>
          {club ? event(s).club : "야식 배달팀"} · {count}마리
        </b>
        포장 실수 {pack.errors}회
      </div>
      <strong>{queue.map((item, i) => (i < pack.step ? "✓ " : "") + sides[item]).join(" → ")}</strong>
      <PhaserStage
        id="chicken-pack"
        width={480}
        height={378}
        label="포장대 · 번호로 물건을 고르고 Enter로 상자에 담기"
        create={(scene) => packingScene(scene, () => read.current)}
      />
      <b role="status">포장으로 달라질 금액 {profit(packingTip(count, pack.errors))}</b>
      <p>
        {s.gear.includes(3) && "솔이 첫 물건을 챙겼어요. "}상자에 끌어 놓거나 숫자 1~3으로 고른 뒤 Enter로
        담아요. 마지막 물건을 담으면 바로 정산해요.
      </p>
      <small>
        한 번 틀리면 포장 팁만 사라져요. 두 번 이상 틀리면 이 주문에 마리당 재포장비 1,000원이 붙어요. 처음
        상자에 놓기 전까지만 취소할 수 있어요.
      </small>
      {canCancel && (
        <button data-action="cancel-pack" onClick={() => act({ kind: "cancel" })}>
          포장 취소 · 다른 주문 보기
        </button>
      )}
    </div>
  );
}
function Counter({ s, act }: Stage) {
  const live = useRef({ s, act });
  useEffect(() => {
    live.current = { s, act };
  }, [s, act]);
  const list = guests(s),
    line = s.counter!,
    target = list[line.step];
  return (
    <div className={ui.kitchen} data-counter={line.step}>
      <div className={ui.news}>
        <b>
          매장 소스 주문 · {line.step + 1} / {list.length}
        </b>
        {s.gear.includes(3) && "솔이 첫 주문 담당 · "}
        {line.combo}연속 성공
      </div>
      <strong>
        {hats[target.customer]} · {toppings[target.flavor]} 주세요
      </strong>
      <PhaserStage
        id="chicken-counter"
        width={480}
        height={370}
        label="소스를 끌어 모자 쓴 손님에게 주세요. 1~3으로 소스, 4~6으로 손님을 골라요."
        create={(scene) => counterScene(scene, () => live.current)}
      />
      <b role="status">
        맞힌 주문 {line.hits}개 · 추가 매출 {profit(line.extra)}
      </b>
      <p>소스를 손님에게 끌어 주세요. 키보드는 소스 1~3, 손님 4~6 순서예요.</p>
      <small>
        정답은 2천원, 세 번 연속 맞힌 순간부터 4천원씩 받아요. 틀리면 재료비 1천원이 나가요. 끝나면 매장
        주문으로 정산해요.
      </small>
    </div>
  );
}
function Dispatch({ s, act }: Stage) {
  const t = s.ticket!,
    card = roundEvent(s)!;
  const alternatives: Ticket[] = [];
  const first = priceList(t.recipe).indexOf(t.price);
  if (["spicy", "variety", "train", "crumb", "fair"].includes(card.effect)) {
    recipes.forEach((recipe, i) => {
      if (i !== t.recipe && recipe.level <= tier(s))
        alternatives.push({ ...t, recipe: i, price: priceList(i)[card.effect === "fair" ? 1 : first] });
    });
  }
  if (["matinee", "fair", "rally", "rain"].includes(card.effect)) {
    for (const price of priceList(t.recipe)) if (price !== t.price) alternatives.push({ ...t, price });
  }
  const orders = rush(s, t);
  return (
    <>
      <RoundCard event={card} when="첫 바구니를 담던 중" />
      {s.aid ? (
        <p className={ui.news}>옆집이 재료를 준비했어요. 첫 상자를 정확히 전달해 주세요.</p>
      ) : (
        <p className={ui.news}>
          <b>준비한 닭 {t.batch}마리</b>매장 대기 {orders.regulars}명 · 단체 요청 {orders.requested}마리
        </p>
      )}
      <button
        className={ui.primary}
        data-action="cook"
        onClick={() => act({ kind: "cook", recipe: t.recipe, price: t.price })}
      >
        {s.aid ? "옆집 후라이드 튀기기" : recipes[t.recipe].name + " · " + money(t.price) + "에 튀기기"}
      </button>
      {alternatives.map((alt) => {
        const orders = rush(s, alt);
        const affordable = maxOrder(s, alt.recipe) >= t.batch;
        return (
          <button
            className={ui.order}
            key={alt.recipe + "-" + alt.price}
            data-action="cook"
            disabled={!affordable}
            onClick={() => act({ kind: "cook", recipe: alt.recipe, price: alt.price })}
          >
            <b>
              {recipes[alt.recipe].name} · {money(alt.price)}으로 변경
            </b>
            <span>
              {affordable
                ? "매장 " +
                  orders.regulars +
                  "명 · 단체 " +
                  orders.requested +
                  "마리 · 재료비 " +
                  money(unitCost(s, alt.recipe) * alt.batch)
                : "재료비 부족"}
            </span>
          </button>
        );
      })}
      <small>준비한 수량은 그대로예요. 튀기기를 누르면 온도계가 움직여요.</small>
    </>
  );
}
function Serve({ s, act }: Stage) {
  const t = s.ticket!;
  const card = roundEvent(s);
  const { regulars, requested, clubPrice, delivery } = rush(s, t);
  const day = event(s);
  const local = Math.min(regulars, t.batch);
  const afterClub = Math.min(regulars, t.batch - requested);
  const spend = t.batch * unitCost(s, t.recipe) + rent(s);
  const fans = (served: number) =>
    regulars - served + (s.handoff?.lost ?? 0) > 4
      ? s.fans
        ? "단골 이탈"
        : "긴 대기 줄"
      : regulars - served + (s.handoff?.lost ?? 0) <= 1
        ? s.fans === 7
          ? "단골 가득"
          : "새 단골"
        : "단골 유지";
  const bonus = tip(s);
  if (s.counter) return <Counter s={s} act={act} />;
  if (s.pack) return <Packing s={s} act={act} />;
  if (s.kitchen === "news") return <Dispatch s={s} act={act} />;
  if (!s.handoff)
    return (
      <div className={ui.kitchen}>
        <div className={ui.news}>
          <b>
            {recipes[t.recipe].name} · {t.batch}마리
          </b>
          {s.aid
            ? "옆집 일손 돕기"
            : s.gear.includes(3)
              ? "솔과 함께 조리 중"
              : "첫 상자로 오늘의 팁을 정해요"}
        </div>
        <PhaserStage
          id="chicken"
          width={480}
          height={490}
          label="조리대 · 드래그 또는 스페이스로 집고 방향키로 이동하고 스페이스로 놓기"
          create={(scene) =>
            kitchenScene(
              scene,
              s,
              () => act({ kind: "load" }),
              (position, errors) => act({ kind: "handoff", position, errors }),
            )
          }
        />
        <p>
          물건을 화살표가 가리키는 칸에 놓아요. 흰 눈금이 두 점 사이일 때 집으면 판매한 닭 한 마리당 팁
          1,000원!
        </p>
        <small>
          스페이스로 집고 방향키로 옮긴 뒤 스페이스로 놓아요. Esc로 돌려놓을 수 있어요. 튀김 색이 짙거나 다른
          손님에게 주면 최대 세 명이 떠나요.
        </small>
      </div>
    );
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
      <strong role="status">
        {s.crisp === "gold"
          ? "바삭! 마리당 팁 1,000원"
          : s.crisp === "dark"
            ? "색이 짙어요. 다음에는 초록 구간을 넘기기 전에!"
            : "조금 빨랐어요. 다음에는 초록 구간까지 기다려요."}{" "}
        · {s.handoff.lost ? s.handoff.lost + "명이 떠났어요" : "첫 상자 전달 완료!"}
      </strong>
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
      {card && ["sample", "wrap", "honey", "rally", "rain", "train", "variety"].includes(card.effect) && (
        <small>{card.rule}</small>
      )}
      {guests(s).length >= 2 && (
        <button className={ui.order} data-action="counter" onClick={() => act({ kind: "counter" })}>
          <b>
            매장 소스 주문 · {guests(s).length}명{s.gear.includes(3) && " · 솔이 첫 주문 담당"}
          </b>
          <span>매장 우선 · 한 번 맞히면 2천원, 3연속부터 4천원씩 · 틀리면 −1천원</span>
        </button>
      )}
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
          <b>단체 예약 수락 · 추가 포장</b>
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
              야식 배달 · 추가 포장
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
        단체와 배달은 추가 포장이 있어요. 한 번에 맞히면 표시한 순이익에 해당 주문 한 마리당 1,000원이
        더해져요. 두 번 이상 틀리면 반대로 1,000원씩 빠져요. 조리 중 떠난 분까지 합쳐 놓친 손님이 1명 이하면
        단골이 늘고 5명 이상이면 줄어요. 단골은 최대 7명이에요.
      </small>
    </>
  );
}

function Receipt({ s, act }: Stage) {
  const entry = s.log[s.log.length - 1];
  const final = s.log.length === nights;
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
        {entry.counterSales && (
          <p>
            소스 주문 {entry.counterSales.hits}/{entry.counterSales.total} 성공{" "}
            <strong>매출에 {profit(entry.counterSales.extra)} 반영</strong>
          </p>
        )}
        {entry.packing && (
          <p>
            추가 포장 · 실수 {entry.packing.errors}회{" "}
            <strong>매출에 {profit(entry.packing.extra)} 반영</strong>
          </p>
        )}
        {entry.incident && <p>{entry.incident.result}</p>}
        <blockquote>“{entry.review}”</blockquote>
      </div>
      {s.phase === "receipt" && (
        <>
          {!final && (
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
            </>
          )}
          <button data-action="next" className={ui.primary} onClick={() => act({ kind: "next" })}>
            마감 확정 · {final ? "최종 결산" : s.log.length + 1 + "일 차 영업 준비"}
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
  } = useSeason("dagyesan.chicken.v1", start, isState, advance, events, carry);
  const draft = s.draft;
  const t = s.ticket ?? draft ?? suggest(s);
  const setup = useRef<HTMLFieldSetElement>(null);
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
  useLayoutEffect(() => {
    if (s.kitchen && !s.handoff && setup.current) {
      const field = setup.current;
      if (field.getBoundingClientRect().top < 60 || s.kitchen === "cook")
        field.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [s.kitchen, s.handoff]);
  return (
    <section className={ui.game} data-game="chicken" data-phase={s.phase} aria-label="달밤 치킨 경영">
      <div className={ui.ribbon}>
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
        {!end && (
          <TurnBar
            round={shift}
            step={done ? "close" : s.phase === "market" ? "prep" : "play"}
            environment={s.phase === "market" ? environment(s) : ""}
          />
        )}
      </div>
      {s.phase === "market" && maxOrder(s, 0) >= 4 && (
        <div className={ui.quick}>
          <button
            className={ui.primary}
            data-action="quick"
            disabled={!ready || maxOrder(s, t.recipe) < t.batch}
            onClick={() => act({ kind: "open", ticket: t })}
          >
            {draft ? "선택한 메뉴로 시작" : "바로 튀기기"} · {recipes[t.recipe].name} {t.batch}마리{" "}
            <ArrowRight size={17} />
          </button>
          <button
            className={ui.customize}
            type="button"
            data-adjust
            onClick={() => {
              const field = setup.current;
              field
                ?.querySelector<HTMLButtonElement>('[aria-label="오늘의 메뉴"] button[aria-pressed="true"]')
                ?.focus({ preventScroll: true });
              field?.scrollIntoView({ block: "start", behavior: "instant" });
            }}
          >
            <SlidersHorizontal size={15} aria-hidden />
            메뉴·가격·수량 조절 · 한 마리 {money(t.price)}
          </button>
        </div>
      )}
      {s.phase !== "sale" && (
        <Stall
          key={level}
          level={level}
          visitors={visitors}
          recipe={Math.max(0, lastRecipe)}
          equipment={s.gear}
          busy={false}
        />
      )}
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
        <ClipboardCheck size={16} aria-hidden />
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
      {!end && (
        <progress
          className={ui.expansion}
          aria-label={level === 2 ? "2호점 개업 자금" : "다음 매장까지 누적 판매"}
          max={level === 0 ? 24 : level === 1 ? 76 : target}
          value={level === 2 ? Math.min(target, s.cash) : served}
        />
      )}
      {s.phase === "market" && maxOrder(s, 0) >= 4 && (
        <div className={ui.map}>
          <h3>달밤 치킨 · 가게의 발자취</h3>
          <ol>
            {["시장 포장마차", "골목 치킨집", "역전 직영점", "2호점 계약"].map((name, i) => (
              <li key={name} aria-current={level === i ? "step" : undefined} data-open={i <= level}>
                <span>
                  {i <= level ? <Store size={17} aria-hidden /> : <LockKeyhole size={15} aria-hidden />}
                </span>
                <div>
                  <b>
                    {name}
                    {i === level ? " · 영업 중" : ""}
                  </b>
                  <small>
                    {
                      [
                        "시장 후라이드",
                        "누적 24마리 · 매콤 양념",
                        "누적 76마리 · 마늘 바삭",
                        "직영점 영업 후 열흘째 " + money(target),
                      ][i]
                    }
                  </small>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
      <fieldset ref={setup} className={ui.floor} disabled={!ready}>
        <ShiftRoute
          tasks={tasks}
          current={s.phase === "market" ? 0 : s.phase === "sale" ? (!s.handoff ? 1 : 2) : 3}
          round={(s.tours ?? 0) + 1}
          earned={s.medals ?? 0}
          days={nights}
          log={s.log}
          bonus="추가 솥으로 하루 +2마리"
          mission={challenges[challenge(s)]}
        />
        {s.phase === "market" ? (
          <Setup s={s} act={act} t={t} set={(ticket) => act({ kind: "draft", ticket })} />
        ) : s.phase === "sale" ? (
          <Serve s={s} act={act} />
        ) : (
          <Receipt s={s} act={act} />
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
            <p>
              다음 도전 ·{" "}
              {stamps(s) >= 10
                ? "다른 상권에서도 열흘 연속 별 받기!"
                : "같은 상권에서도 오늘의 별이 바뀌어요. 다음 판엔 별 하나 더 모아 보세요!"}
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
