"use client";

import { useEffect, useRef, useState } from "react";
import { Armchair, Flower2, Leaf, Snowflake, Sun, Wrench } from "lucide-react";
import PhaserStage from "../PhaserStage";
import { TurnBar } from "../TurnBar";
import { phase, prepare, confirm, review } from "../career/turn";
import { RoundCard } from "../RoundCard";
import { roomScene } from "./room";
import { useJourney, type GameEvents } from "../career/useJourney";
import {
  budget,
  blueprint,
  furniture,
  garden,
  projects,
  decisions,
  deposits,
  encounters,
  episode,
  neighborhood,
  eventAction,
  equity,
  home,
  listings,
  money,
  offer,
  quarters,
  readings,
  rewards,
  quarterlyReport,
  season,
  upgrades,
  won,
} from "./engine";
import { Town } from "./Town";
import css from "./home.module.css";

const signed = (n: number) => (n > 0 ? "+" : "") + money(n);
const shortage = (n: number) => money(n) + " 부족";
const seasons = [Flower2, Sun, Leaf, Snowflake];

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
  const [showGarden, displayGarden] = useState(false);
  const project = garden(s);
  const live = useRef({ s, choose, showGarden });
  const activities = useRef<HTMLDivElement>(null);
  const board = blueprint(s);
  const step = done ? "close" : phase(s.turn, s.fixed || s.placed);
  const prep = step === "prep";
  const report = quarterlyReport(s);
  const reward = rewards(s);
  const combo =
    board.combo === 0
      ? "맨 왼쪽 또는 오른쪽 칸"
      : board.combo === 1
        ? "나와 다른 가구 2개 이상에 붙이기"
        : "부탁대로 놓기";
  const economy = news.cash
    ? "가계 " + signed(news.cash)
    : news.moveDiscount
      ? "이사비 −100만"
      : "호가 변동 " + signed(news.market);
  const environment = news.text + " · " + economy + " · 신규 금리 연 " + news.rate + "%";
  const bar = <TurnBar step={step} round={done ? s.q : s.q + 1} environment={environment} />;
  const invitation = prep ? null : neighborhood(s);
  const card = invitation && {
    ...invitation.card,
    rule: s.placed
      ? s.invited
        ? "이번 계절에만 ‘" + invitation.card.activity.title + "’ 선택 가능"
        : invitation.card.fallback
      : invitation.card.rule +
        " " +
        (board.leak >= 0 ? "수리 후 " : "") +
        "♥ 칸에 놓으면 ‘" +
        invitation.card.activity.title +
        "’ 가능",
  };
  const placedResult = s.placed ? s.diary.findLast((line) => line.includes(" 배치 · ")) : null;
  useEffect(() => {
    live.current = { s, choose, showGarden };
  }, [s, choose, showGarden]);
  const quest =
    board.leak >= 0
      ? "누수 · 파란 칸 수리"
      : furniture[board.wish] + " → " + board.clue.replace("문 가까이 ", "");
  function returnToRoom() {
    const canvas = screen.current?.querySelector("canvas");
    canvas?.scrollIntoView({ block: "center" });
    canvas?.focus({ preventScroll: true });
  }
  function replay(same: boolean) {
    displayGarden(false);
    select(0);
    setPlan(0);
    restart(same);
    screen.current?.scrollIntoView?.({ block: "start" });
  }
  function renovate(action: number) {
    displayGarden(false);
    choose(action);
    if (screen.current && screen.current.getBoundingClientRect().top < 0) {
      screen.current.scrollIntoView?.({ block: "start" });
    }
  }
  const milestone = !property
    ? "계약은 바로 끝나요. 입주 후 한 계절을 보내면 작업실을 열 수 있어요."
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
  if (report)
    return (
      <section ref={screen} data-game="home" className={css.root} aria-label="달맞이동 계절 마감">
        {bar}
        <div className={css.header}>
          <h3>{place}</h3>
          <b>{season(s.q)} 마감</b>
        </div>
        <div className={css.grid}>
          <div className={css.left}>
            <Town s={s} selected={property?.index ?? location} />
            <div className={css.mission}>
              <b>
                가구 {s.room.filter((id) => id >= 0).length}개 · 이웃의 별 {report.love}개
              </b>
              <p>{placedResult}</p>
              {project?.complete && <p>{project.result} +12점</p>}
            </div>
          </div>
          <div className={css.right} data-report>
            <h4>{decisions(s).find((a) => a.id === s.turn?.pending)?.title}</h4>
            <p className={css.note}>{report.diary.at(-1)}</p>
            <div className={css.lines}>
              <div>
                <span>배치 후 현금</span>
                <b>{money(s.cash)}</b>
              </div>
              <div>
                <span>생활비·주거비 반영 후 활동 포함</span>
                <b>{signed(report.cash - s.cash)}</b>
              </div>
              <div>
                <span>마감 후 현금</span>
                <b data-loss={report.cash < 0}>{money(report.cash)}</b>
              </div>
              {report.apt && (
                <div>
                  <span>대출 잔액</span>
                  <b>{money(report.apt.balance)}</b>
                </div>
              )}
              <div>
                <span>마음의 여유</span>
                <b>{report.ease}/10</b>
              </div>
            </div>
            <button className={css.primary} type="button" data-confirm onClick={() => renovate(confirm)}>
              마감 확정 · {home.done(report) ? "최종 결산" : "다음 계절 준비"}
            </button>
          </div>
        </div>
      </section>
    );
  return (
    <section ref={screen} data-game="home" className={css.root} aria-label="달맞이동 내 집 마련">
      {bar}
      <div className={css.header}>
        <h3>{place}</h3>
        <div className={css.almanac}>
          <b>{done ? "결산" : season(s.q)}</b>
          {!done && (
            <div aria-label={quarters - s.q + "계절 남음"} role="img">
              {seasons.map((Icon, index) => (
                <Icon key={index} size={18} aria-hidden data-current={index === s.q % 4} />
              ))}
            </div>
          )}
        </div>
      </div>
      {book.imported !== undefined && book.choices.length === book.imported && (
        <p role="status" className={css.note}>
          {book.incomplete
            ? "이전 기록 중 확인된 부분까지 불러왔어요. 원본은 남아 있어요."
            : "이전 살림과 가계부를 그대로 가져왔어요."}
          {done ? " 새 판부터 그림판을 쓸 수 있어요." : " 이번 계절부터 빈 방에 가구를 직접 놓아요."}
        </p>
      )}
      <div className={css.grid}>
        <div className={css.left}>
          <div>
            {step === "play" && (
              <div
                className={css.quest}
                data-work={s.placed ? "ready" : "work"}
                data-tray={board.tray.join(",")}
                data-goal={board.goal.join(",")}
                data-leak={board.leak}
                data-room={s.room.join(",")}
                data-event-seats={board.leak < 0 ? invitation?.seats.join(",") : undefined}
                data-event-result={invitation && s.placed ? (s.invited ? "invited" : "regular") : undefined}
              >
                <b>{s.placed ? "이웃의 별 " + s.love + "개 · 배치 완료" : board.patron + " · " + quest}</b>
                <p>
                  {s.placed
                    ? placedResult?.split(" 배치 · ").at(-1)?.split(" / ")[0]
                    : board.leak >= 0
                      ? s.q > 1
                        ? "공구 → 수리 칸"
                        : "공구를 수리 칸으로 끌고 가구를 놓아요."
                      : s.q
                        ? "✦끼리 맞추면 별과 " + money(reward.request)
                        : "✦ 가구 → ✦ 칸 · 끌거나 차례로 눌러요 +" + money(reward.request)}
                </p>
                {!s.placed && board.leak < 0 && (
                  <p>
                    추가 +{money(reward.pair)} · {combo}
                  </p>
                )}
              </div>
            )}
            {!prep && (
              <PhaserStage
                id="home"
                width={480}
                height={520}
                label={
                  showGarden && project
                    ? project.name + " · 수로를 눌러 돌리거나 숫자 1~9로 물길을 이어요."
                    : s.placed || done
                      ? "내 방 · 배치 완료"
                      : quest +
                        " · 숫자 1~3으로 물건을 고르고 방향키로 이동한 뒤 Enter로 놓으세요." +
                        (invitation && board.leak < 0
                          ? " 이웃 초대 칸 " +
                            invitation.seats
                              .map((i) => (i >> 2) + 1 + "행 " + ((i % 4) + 1) + "열")
                              .join(", ")
                          : "")
                }
                create={(scene) => roomScene(scene, () => live.current)}
              />
            )}
            {card && <RoundCard event={card} when={season(s.q)} />}
            {step === "play" && (
              <div className={css.tip}>
                {project && (
                  <div className={css.district}>
                    {project.complete ? (
                      <p role="status">{project.result} +12점</p>
                    ) : showGarden ? (
                      <p data-irrigation>빨간 칸을 눌러 물길을 이어요. 점선이 길잡이예요.</p>
                    ) : null}
                    <button
                      type="button"
                      data-garden
                      onClick={() => {
                        displayGarden(!showGarden);
                        returnToRoom();
                      }}
                    >
                      {showGarden
                        ? "우리 집 보기"
                        : project.complete
                          ? "완성한 " + project.name + " 보기"
                          : "선택 · " + project.name + "에 물 대기 +12점"}
                    </button>
                  </div>
                )}
                {s.placed ? (
                  <button
                    type="button"
                    onClick={() => activities.current?.scrollIntoView({ block: "center" })}
                  >
                    배치 끝 · 활동 하나로 이번 계절 마치기 ↓
                  </button>
                ) : (
                  <span>다른 가구와 맞닿을 때마다 +20만 · 1~3 선택, 방향키, Enter</span>
                )}
              </div>
            )}
            {prep && (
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
            <b>3년 뒤 내 집 · 현금 600만 이상 · 여유 6 이상</b>
            {!done && s.finishes > 0 && <p>완주 {s.finishes}회 · 그림판을 놓으면 전시 수입 +60만</p>}
            {!done && <p>{milestone}</p>}
            {prep && (
              <button
                type="button"
                className={css.toMarket}
                onClick={() => counter.current?.scrollIntoView?.({ block: "center" })}
              >
                {property ? "집 꾸미기" : "매물 보기"} ↓
              </button>
            )}
          </div>
          {prep &&
            (!property ? (
              <div className={css.market} ref={counter}>
                <Town key={place + location} s={s} selected={location} />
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
                    ? "입주 자금 " + shortage(sale.due - s.cash)
                    : money(sale.due) + " 내고 바로 입주"}
                </button>
              </div>
            ) : (
              <div className={css.market} ref={counter}>
                <Town key={place + property.level} s={s} selected={location} />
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
                      새 활동 <b>{item.action}</b>이 열려요. 새 가구는 {furniture[property.level + 4]}예요.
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
          {!(project?.complete && s.diary.at(-1)?.includes(project.result)) && (
            <p className={css.note} key={s.diary.length} aria-live="polite">
              {s.diary.at(-1) ??
                "활동 하나에 한 계절이 가요. 물건 후보는 매번 바뀌고 이미 놓은 가구는 이사해도 남아요."}
            </p>
          )}
          {!done ? (
            <>
              {!prep && (
                <div className={css.news} aria-live="polite">
                  <small>{season(s.q)} · 달맞이동 소식</small>
                  <h4>{news.text}</h4>
                  <p>
                    {economy} · 신규 금리 연 {news.rate}%
                  </p>
                </div>
              )}
              <div className={css.lines}>
                <div>
                  <span>
                    수입 {money(income)} · 생활비 {money(420)}
                  </span>
                </div>
                <div>
                  {property
                    ? "이번 분기 원금 " +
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
              {prep ? (
                <>
                  <h4>{season(s.q)} · 꾸미기 계획</h4>
                  <p className={css.hint}>
                    계약과 증축은 준비 중에만 가능해요. 배치할 가구는 방에 들어가서 골라요.
                  </p>
                  <div className={css.news}>
                    <p>
                      ✦ {board.patron}의 부탁 · {furniture[board.wish]} → {board.clue}
                    </p>
                    <p>추가 목표 · {combo}</p>
                    {board.leak >= 0 && <p>먼저 공구로 누수를 고쳐야 해요.</p>}
                  </div>
                  <button
                    className={css.primary}
                    type="button"
                    disabled={!ready}
                    data-prepare="0"
                    onClick={() => renovate(prepare)}
                  >
                    맞춤 배치 · 부탁 90만 / 추가 40만
                  </button>
                  <button
                    className={css.alt}
                    type="button"
                    disabled={!ready}
                    data-prepare="1"
                    onClick={() => renovate(prepare + 1)}
                  >
                    자유 배치 · 부탁 30만 / 추가 100만
                  </button>
                </>
              ) : (
                <>
                  <h4>이번 분기엔 뭘 할까?</h4>
                  <p className={css.hint}>생활비와 주거비를 뺀 후의 현금 변화와 활동 후 여유예요.</p>
                  {!s.placed && (
                    <button type="button" className={css.block} onClick={returnToRoom}>
                      {board.leak >= 0 ? (
                        <Wrench size={18} aria-hidden />
                      ) : (
                        <Armchair size={18} aria-hidden />
                      )}
                      {board.leak >= 0 ? "방으로 돌아가 수리하기 ↑" : "가구를 놓고 활동 고르기 ↑"}
                    </button>
                  )}
                  <div className={css.actions} ref={activities}>
                    {decisions(s).map((a) => (
                      <button
                        key={a.title}
                        type="button"
                        data-action={a.id}
                        disabled={!ready || !s.placed || !!a.unavailable}
                        onClick={() => renovate(review + a.id)}
                      >
                        <span>
                          <b>{a.title}</b>
                          {a.id === 2 && s.raises < 3 && <small>다음부터 급여 +75만</small>}
                          {a.id === 3 && a.prepaid > 0 && <small>추가 상환 {money(a.prepaid)}</small>}
                          {a.id === 6 && <small>{readings[s.meetings][0]}</small>}
                          {a.id === 7 && <small>이번 계절 이웃의 초대</small>}
                          {a.id === eventAction && <small>♥ {invitation?.card.title} · 이번 계절만</small>}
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
              )}
            </>
          ) : (
            <div data-ending className={css.ending} aria-live="polite">
              <h3>{won(s) ? "드디어, 우리 동네" : property ? "이사는 왔는데…" : "조금 더 살기로 했다"}</h3>
              <p>{reason}</p>
              {s.gardens.length > 0 && (
                <p className={css.postcard}>
                  내가 살린 동네 · {s.gardens.map((i) => projects[i].name).join(" / ")} · +
                  {s.gardens.length * 12}점
                </p>
              )}
              <p className={css.postcard}>
                누적 완주 {s.finishes + 1}회 ·{" "}
                {s.finishes === 0
                  ? "다음 판부터 그림판이 열려요. 이웃의 부탁 대신 솔이의 전시를 도우면 60만!"
                  : "그림판 해금 유지 · 다음 판엔 이웃의 별 12개에 도전해요."}
              </p>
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
                  <span>이웃의 별</span>
                  <b>{s.love}개</b>
                </div>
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
                같은 시세로 재도전 · 이웃의 부탁은 바뀌어요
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
          꾸민 공간당 30점, 이웃의 별 하나당 5점, 보너스 성공마다 3점, 목표 달성 100점을 더해요.
        </p>
        <p>
          세 계절마다 가구를 놓고 동네 물길을 이을 수 있어요. 한 곳을 완성하면 12점이에요. 건너뛰어도 정착
          조건은 같아요.
        </p>
        <p>
          운영 중 공구나 가구를 고르면 이웃 소식이 와요. 수리 후 빈자리 두 곳에 보라색 ♥가 생겨요. 그중 한
          곳에 아무 가구나 놓으면 이번 계절만 고를 수 있는 활동이 추가돼요. ✦와 ♥를 한 번에 맞춰도 돼요.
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
