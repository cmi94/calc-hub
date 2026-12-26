"use client";

import { useRef, useState } from "react";
import { useJourney, type GameEvents } from "../career/useJourney";
import {
  budget,
  decisions,
  deposits,
  encounters,
  episode,
  equity,
  home,
  listings,
  money,
  offer,
  quarters,
  readings,
  season,
  upgrades,
  won,
} from "./engine";
import { Town } from "./Town";
import css from "./home.module.css";

const signed = (n: number) => (n > 0 ? "+" : "") + money(n);
const shortage = (n: number) => money(n) + " 부족";

export default function Game(events: GameEvents) {
  const { state: s, book, ready, temporary, choose, restart, done } = useJourney(home, events);
  const [location, select] = useState(0);
  const [plan, setPlan] = useState(0);
  const counter = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLElement>(null);
  const listing = listings[location];
  const sale = offer(s, location, plan);
  const news = episode(s);
  const { income, bill, change } = budget(s);
  const property = s.apt;
  const together = s.friendship === encounters.length;
  const item = property && upgrades[property.level];
  const score = home.score(s);
  function replay(same: boolean) {
    select(0);
    setPlan(0);
    restart(same);
    screen.current?.scrollIntoView?.({ block: "start" });
  }
  function renovate(action: number) {
    choose(action);
    if (screen.current && screen.current.getBoundingClientRect().top < 0) {
      screen.current.scrollIntoView?.({ block: "start" });
    }
  }
  const milestone = !property
    ? "입주하면 원금을 더 갚을 수 있어요. 한 분기 살면 작업실을 꾸며 보세요."
    : item
      ? property.level + 1 + "분기 거주 · " + money(item.price) + " 모아 " + item.name + " 열기"
      : s.meetings < 4
        ? "심야 독서회 " + s.meetings + "/4회 · 이웃과 골목 이야기 책 만들기"
        : "책이 나왔어요! 비상금 600만과 여유 6을 지켜요.";
  const place = property ? listings[property.index].name : "달맞이 월세방";
  const reason =
    s.cash < 0
      ? "생활비가 모자라 이번 분기에 멈췄어요. 현금 소진이 뜨면 원금을 더 갚기 전에 산책이나 알바를 골라 보세요."
      : !property
        ? "월세방에 조금 더 머물기로 했어요. 다음엔 마지막 겨울 활동을 고르기 전까지 계약해 보세요."
        : won(s)
          ? "마지막 상자에서 찻잔 두 개가 나왔어요. 옆집에 차 한잔하러 오라고 해야겠어요."
          : "다음 목표 · " +
            [s.cash < 600 && "비상금 " + money(600 - s.cash), s.ease < 6 && "여유 " + (6 - s.ease)]
              .filter(Boolean)
              .join(" · ") +
            " 더 남기기. 산책으로 여유를 회복해 보세요.";
  return (
    <section ref={screen} data-game="home" className={css.root} aria-label="달맞이동 내 집 마련">
      <div className={css.header}>
        <h3>{place}</h3>
        <b>
          {done ? "결산" : season(s.q)} · {Math.min(quarters, s.q + Number(!done))}/{quarters}
        </b>
      </div>
      <div className={css.grid}>
        <div className={css.left}>
          <div>
            <Town key={place + property?.level} s={s} selected={location} />
            {!done && (
              <button
                type="button"
                data-cat
                className={css.cat}
                onClick={() => choose(9)}
                disabled={!ready || together || s.visited === s.q || (!property && s.friendship >= 4)}
              >
                {together
                  ? "♥ 단추는 내 방에서 낮잠을 자요"
                  : s.visited === s.q
                    ? "고양이가 다음 계절에 또 찾아와요"
                    : !property && s.friendship >= 4
                      ? "이사한 뒤 단추를 초대해 보세요"
                      : "골목 고양이 · " + encounters[s.friendship][0] + " →"}
              </button>
            )}
          </div>
          <div className={css.stats}>
            <div>
              현금<b>{money(s.cash)}</b>
            </div>
            <div>
              대출 잔액<b>{money(property?.balance ?? 0)}</b>
            </div>
            <div>
              마음의 여유<b>{s.ease}/10</b>
            </div>
          </div>
          <div className={css.mission}>
            <b>3년 후 내 집 · 현금 600만 · 여유 6 이상</b>
            {!done && <p>{milestone}</p>}
            {!done && (
              <button
                type="button"
                className={css.toMarket}
                onClick={() => counter.current?.scrollIntoView?.({ block: "center" })}
              >
                {property ? "집 꾸미기" : "매물 보기"} ↓
              </button>
            )}
          </div>
          {!done &&
            (!property ? (
              <div className={css.market} ref={counter}>
                <div role="group" className={css.places} aria-label="동네 선택">
                  {listings.map((l, i) => (
                    <button key={i} type="button" aria-pressed={location === i} onClick={() => select(i)}>
                      {l.name}
                      <span>{money(offer(s, i, plan).price)}</span>
                    </button>
                  ))}
                </div>
                <p>{listing.benefit}</p>
                <div role="group" className={css.plan} aria-label="현금 부담 비율">
                  <b>내 돈</b>
                  {deposits.map((percent, i) => (
                    <button key={percent} type="button" aria-pressed={plan === i} onClick={() => setPlan(i)}>
                      {percent}%
                    </button>
                  ))}
                </div>
                <div className={css.quote} aria-live="polite">
                  <p>
                    집값의 {deposits[plan]}% {money(sale.down)} + 이사비 {money(sale.move)}
                  </p>
                  <p>
                    대출 {money(sale.apt.balance)}
                    {sale.apt.balance > 0 && " · 연 " + sale.apt.rate + "% 고정"}
                  </p>
                  <p>
                    입주 첫 분기 원리금과 관리비 <b>{money(sale.payment.total)}</b>
                  </p>
                </div>
                <button
                  type="button"
                  data-buy
                  className={css.primary}
                  disabled={!ready || sale.due > s.cash}
                  onClick={() => renovate(sale.action)}
                >
                  {sale.due > s.cash
                    ? "입주까지 " + shortage(sale.due - s.cash)
                    : money(sale.due) + " 내고 바로 입주"}
                </button>
              </div>
            ) : (
              <div className={css.market} ref={counter}>
                <h4>
                  {property.settled}분기 거주 · {property.level}/3 공간 완성
                </h4>
                <div className={css.items}>
                  {upgrades.map((u, i) => (
                    <span key={u.name} data-built={property.level > i}>
                      {property.level > i ? "✓ " : ""}
                      {u.name}
                    </span>
                  ))}
                </div>
                {item ? (
                  <>
                    <p>
                      <b>{item.name}</b> · {item.effect}
                    </p>
                    <p>
                      새 활동 <b>{item.action}</b>이 열려요.
                    </p>
                    <button
                      data-upgrade
                      type="button"
                      className={css.primary}
                      disabled={!ready || property.settled <= property.level || item.price > s.cash}
                      onClick={() => renovate(8)}
                    >
                      {property.settled <= property.level
                        ? "한 분기 더 거주하면 설치 가능"
                        : item.price > s.cash
                          ? shortage(item.price)
                          : money(item.price) + "으로 " + item.name + " 꾸미기"}
                    </button>
                  </>
                ) : (
                  <p>
                    독서회는 한 분기씩 쉬어 가요. 주문 제작이나 텃밭 나눔 직후 열면 판매 수입이 110만 늘어요.
                  </p>
                )}
              </div>
            ))}
        </div>
        <div className={css.right}>
          <p className={css.note} key={s.diary.length} aria-live="polite">
            {s.diary.at(-1) ??
              "지금 계약할까요, 더 모을까요? 활동 하나에 한 계절이 가요. 계약과 집 꾸미기는 바로 끝나요."}
          </p>
          {!done ? (
            <>
              <div className={css.news} aria-live="polite">
                <small>{season(s.q)} · 달맞이동 소식</small>
                <h4>{news.text}</h4>
                <p>
                  {news.cash
                    ? "가계 " + signed(news.cash)
                    : news.moveDiscount
                      ? "이사비 −100만"
                      : "호가 변동 " + signed(news.market)}{" "}
                  · 신규 금리 연 {news.rate}%
                </p>
              </div>
              <div className={css.lines}>
                <div>
                  <span>
                    수입 {money(income)} · 생활비 {money(420)}
                  </span>
                </div>
                <div>
                  {property
                    ? "원금 " +
                      money(bill.principal) +
                      " · 이자 " +
                      money(bill.interest) +
                      " · 관리비 " +
                      money(bill.fees)
                    : "월세 3개월 " + money(bill.fees)}
                </div>
                <div>
                  <b>분기 기본 잔액 변화</b>
                  <b>{signed(change)}</b>
                </div>
              </div>
              <h4>이번 분기엔 뭘 할까?</h4>
              <p className={css.hint}>아래 금액은 생활비와 집에 드는 비용까지 뺀 이번 분기 현금 변화예요.</p>
              <div className={css.actions}>
                {decisions(s).map((a) => (
                  <button
                    key={a.title}
                    type="button"
                    data-action={a.id}
                    disabled={!ready || !!a.unavailable}
                    onClick={() => choose(a.id)}
                  >
                    <span>
                      <b>{a.title}</b>
                      {a.id === 2 && s.raises < 3 && <small>다음부터 급여 +75만</small>}
                      {a.id === 3 && a.prepaid > 0 && <small>추가 상환 {money(a.prepaid)}</small>}
                      {a.id === 6 && <small>{readings[s.meetings][0]}</small>}
                      {a.id === 7 && <small>이번 계절 이웃의 초대</small>}
                    </span>
                    {a.unavailable ? (
                      <small>{a.unavailable}</small>
                    ) : (
                      <span>
                        <b data-loss={s.cash + a.delta < 0}>
                          {s.cash + a.delta < 0 ? "현금 소진" : signed(a.delta)}
                        </b>
                        <small>여유 {a.ease}/10</small>
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div data-ending className={css.ending} aria-live="polite">
              <h3>{won(s) ? "드디어, 우리 동네" : property ? "이사는 왔는데…" : "조금 더 살기로 했다"}</h3>
              <p>{reason}</p>
              {s.meetings >= 4 && (
                <p className={css.postcard}>
                  『달맞이동의 밤』 초판. 이웃들이 모두 서명한 첫 책을 우리 집 책장에 꽂았어요.
                </p>
              )}
              {s.friendship > 0 && (
                <p className={css.postcard}>
                  {together
                    ? "우편함에 단추의 이름표가 왔어요. 대문에 우리 둘 이름을 나란히 걸었어요."
                    : "돌아오는 길, 발자국 옆으로 작은 고양이 발자국이 이어져요."}
                </p>
              )}
              <div className={css.lines}>
                <div>
                  <span>순자산</span>
                  <b>{money(equity(s))} 원</b>
                </div>
                <div>
                  <span>정착 점수</span>
                  <b>{score}점</b>
                </div>
                <div>
                  <span>직전 / 최고</span>
                  <b>
                    {book.previous === null ? "첫 판" : book.previous + "점"} /{" "}
                    {Math.max(book.best ?? 0, score)}점
                  </b>
                </div>
              </div>
              <button className={css.primary} data-replay="same" type="button" onClick={() => replay(true)}>
                같은 시세로 재도전
              </button>
              <button className={css.alt} data-replay="new" type="button" onClick={() => replay(false)}>
                동네 소식과 시세를 바꿔 시작
              </button>
            </div>
          )}
        </div>
      </div>
      <details className={css.log}>
        <summary>가계부 {s.diary.length}건 · 대출과 점수 규칙</summary>
        <p>
          가상 경제의 금액 단위는 만 원입니다. 계약과 꾸미기는 시간이 흐르지 않아요. 대출은 24분기 원금 균등
          상환이며 매 분기 초 잔액에 연이율의 ¼을 곱해 이자를 반올림해요. 현금이 음수가 되면 게임이 끝나요.
        </p>
        <p>
          순자산은 현금과 집값을 더하고 대출을 뺀 값이에요. 순자산 100만당 1점, 여유 1당 4점, 거주 분기당 3점,
          꾸민 공간당 30점, 목표 달성 100점을 더해요.
        </p>
        {s.diary.map((item, i) => (
          <p key={i}>{item}</p>
        ))}
      </details>
      <p className={css.footer}>
        게임 전용 시세·금리 ·{" "}
        {temporary ? "저장 공간 제한으로 현재 화면에서만 진행돼요" : "이 브라우저에 자동 저장"}
      </p>
    </section>
  );
}
