"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronRight,
  Clock3,
  FileText,
  PaintBucket,
  Printer,
  PackageCheck,
  Book,
  Stamp,
} from "lucide-react";
import {
  career,
  jobs,
  keepsakes,
  offices,
  options,
  perks,
  problem,
  years,
  order,
  stationNames,
  perfect,
  routes,
  fee,
  urgent,
  designs,
  pressJob,
  gridDistance,
  deliveryForecast,
  workEvent,
  cartRent,
  annualReport,
} from "./engine";
import { TurnBar } from "../TurnBar";
import { phase, prepare, confirm, review } from "./turn";
import { RoundCard } from "../RoundCard";
import PhaserStage from "../PhaserStage";
import { officeScene } from "./floor";
import { Office } from "./Office";
import { useJourney, type GameEvents } from "./useJourney";
import css from "./career.module.css";

const talents = ["개발마다 실력 +1", "협업마다 신뢰 +1", "휴식마다 체력 +2"];
const labels = ["개발", "협업", "휴식", "특별"];
const tools = [FileText, Printer, PackageCheck, FileText, PaintBucket, PaintBucket, Book, Stamp];
const cash = (n: number) => n.toLocaleString("ko-KR") + "만 원";
const change = (field: string, n: number) => (n ? field + (n > 0 ? " +" : " ") + n : "");

function Meter({ name, value, target }: { name: string; value: number; target: number }) {
  return (
    <div>
      <span>
        {name} <b>{value}</b>/{target}
      </span>
      <progress value={Math.min(value, target)} max={target} aria-label={name} />
    </div>
  );
}

function Ceremony({ perk }: { perk: number }) {
  const [speech, setSpeech] = useState(-1);
  const promises = [
    ["실패작도 전시합시다", "단풍이 잉크가 온통 번진 내 첫 수첩을 맨 앞에 세웠다."],
    ["단골들이 지은 이름으로 신제품을 내요", "복자문구 사장님이 펜을 들었다. ‘첫 이름은 내가 지어 줘도 돼?’"],
    ["출근 시간을 직접 고르세요", "봉 기사가 활짝 웃었다. ‘이젠 막내 손잡고 등교할 수 있겠네요.’"],
  ][perk];
  const speeches = [
    promises,
    [
      "신입에게 첫마디를 맡깁시다",
      "방금 돌려받은 책상 열쇠를 건넸다. 신입이 손을 들었다. ‘그럼 내일 점심은 사장님이 사 주시나요?’ 모두 웃었다.",
    ],
  ];
  return (
    <div className={css.ceremony} data-ceremony>
      <b>모눈 본사 취임식 · 사장님의 첫마디</b>
      {speech < 0 ? (
        speeches.map(([line], i) => (
          <button data-speech={i} key={line} type="button" onClick={() => setSpeech(i)}>
            {line}
          </button>
        ))
      ) : (
        <p aria-live="polite">
          “{speeches[speech][0]}” {speeches[speech][1]}
        </p>
      )}
    </div>
  );
}

export default function Game(events: GameEvents) {
  const { state: s, book, ready, temporary, choose, restart, done } = useJourney(career, events);
  const job = jobs[s.rank],
    next = jobs[s.rank + 1],
    progress = next ?? job;
  const office = offices[s.rank],
    destination = offices[s.rank + 1];
  const scene = problem(s),
    note = s.journal.at(-1);
  const score = career.score(s);
  const live = useRef({ s, choose });
  const screen = useRef<HTMLElement>(null);
  const desk = useRef<HTMLDivElement>(null);
  const decisions = useRef<HTMLDivElement>(null);
  const ticket = order(s);
  const step = done ? "close" : phase(s.turn, s.work.steps > 0);
  const prep = step === "prep";
  const report = annualReport(s);
  const unsigned = !!s.turn && !s.turn.started;
  const environment = ticket.title + " 주문 · 추가 조건 〈" + urgent(s).label + "〉 +80만 원";
  const bar = <TurnBar step={step} round={done ? s.year : s.year + 1} environment={environment} />;
  const offer = prep ? null : workEvent(s, ticket);
  const offerCard = offer && {
    ...offer.card,
    rule: offer.passed
      ? s.work.special
        ? offer.card.result + " 특별 수당 +" + offer.card.bonus + "만"
        : offer.card.regular
      : offer.card.rule +
        (offer.open ? " 보라색 " + gridDistance(s.work.cell, offer.cell) + "칸" : " 보라색 칸이 열려요") +
        " · 선택 시 +" +
        offer.card.bonus +
        "만",
  };
  const forecast = deliveryForecast(s);
  const jobCard = pressJob(s);
  const delivered = ticket.target < 0;
  const distance = (id: number) => gridDistance(s.work.cell, ticket.stations[id]);
  const assist =
    ticket.target === 0 && ticket.stations.length >= 4 ? 3 : ticket.target === 1 && s.rank >= 3 ? 6 : -1;
  useEffect(() => {
    live.current = { s, choose };
  }, [s, choose]);
  function decide(choice: number) {
    choose(choice);
    if (screen.current && screen.current.getBoundingClientRect().top < 0)
      screen.current.scrollIntoView({ block: "start" });
  }
  if (report)
    return (
      <section ref={screen} className={css.root} data-game="career" aria-label="모눈문구 연말 결산">
        {bar}
        <div className={css.banner}>
          <b>{s.year + 1}년 차 결산</b>
          <span>{ticket.title}</span>
        </div>
        <div className={css.content}>
          <div className={css.desk}>
            <Office {...report} />
            <div className={css.location}>
              {offices[report.rank].name} · {jobs[report.rank].title}
            </div>
            <div className={css.gauges}>
              <Meter name="실력" value={report.skill} target={jobs[report.rank + 1]?.skill ?? report.skill} />
              <Meter name="신뢰" value={report.trust} target={jobs[report.rank + 1]?.trust ?? report.trust} />
              <Meter name="체력" value={report.stamina} target={10} />
            </div>
          </div>
          <div className={css.folder}>
            <div className={css.end} data-report>
              <h3>{options(s)[s.turn!.pending!].title}</h3>
              <p>{report.journal.at(-1)}</p>
              <dl>
                <div>
                  <dt>{perfect(s) ? "★ 우수 납품" : "기본 납품"}</dt>
                  <dd>
                    {s.work.steps}/{ticket.limit}칸
                  </dd>
                </div>
                <div>
                  <dt>추가 주문</dt>
                  <dd>{urgent(s).success ? "성공" : "미달"}</dd>
                </div>
                {jobCard?.complete && (
                  <div>
                    <dt>별책 표지</dt>
                    <dd>{jobCard.name} +8점</dd>
                  </div>
                )}
                {cartRent(s) > 0 && (
                  <div>
                    <dt>카트 대여료</dt>
                    <dd>−20만 원 반영</dd>
                  </div>
                )}
                <div>
                  <dt>올해 급여와 수당</dt>
                  <dd>{cash(report.income - s.income)}</dd>
                </div>
                <div>
                  <dt>누적 급여</dt>
                  <dd>{cash(report.income)}</dd>
                </div>
              </dl>
              <button type="button" data-confirm onClick={() => decide(confirm)}>
                마감 확정 · {career.done(report) ? "최종 발령 보기" : "내년 준비"}
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  return (
    <section ref={screen} className={css.root} data-game="career" aria-label="모눈문구 직장 생활">
      {bar}
      <div className={css.banner}>
        <b>
          모눈문구 <span>12년 안에 사장 되기</span>
        </b>
        <span>{done ? "최종 평가" : s.year + 1 + "년 차 · " + job.title}</span>
      </div>
      {book.imported !== undefined && book.choices.length === book.imported && (
        <p role="status" className={css.note}>
          {book.incomplete
            ? "이전 기록 중 확인된 부분까지 불러왔어요. 원본은 남아 있어요."
            : "이전 인사 기록과 급여를 그대로 가져왔어요."}
          {done ? " 다시 입사하면 해금 혜택을 받아요." : " 이번 해부터 직접 납품하고 수당을 받아요."}
        </p>
      )}
      <div className={css.content}>
        <div ref={desk} className={css.desk}>
          {offerCard && (
            <RoundCard
              event={offerCard}
              when={s.year + 1 + "년 차 · " + (offer?.passed ? "처리 결과" : "선택 주문")}
            />
          )}
          {step === "play" ? (
            <div
              className={css.ticket}
              data-work={delivered ? "ready" : "work"}
              data-next={ticket.stations[ticket.target]}
              data-help={ticket.stations[assist]}
              data-cell={s.work.cell}
              data-step={s.work.step}
              data-dispatched={!unsigned}
              data-event-cell={offer?.open ? offer.cell : undefined}
              data-event-result={offer?.passed ? (s.work.special ? "special" : "regular") : undefined}
            >
              <b>
                {ticket.title} ·{" "}
                {unsigned
                  ? "주문서 받기"
                  : delivered
                    ? "납품 완료"
                    : stationNames[ticket.target] + "까지 " + distance(ticket.target) + "칸"}
              </b>
              <ol className={css.workflow} aria-label="주문서 작업 순서">
                {ticket.recipe.map((id, i) => {
                  const checked = i < s.work.step;
                  const Icon = checked ? Check : tools[id];
                  return (
                    <li
                      key={id}
                      data-complete={checked}
                      aria-current={i === s.work.step ? "step" : undefined}
                    >
                      {i > 0 && <ChevronRight className={css.arrow} size={12} aria-hidden />}
                      <Icon size={15} strokeWidth={2.5} aria-hidden />
                      <span>
                        {stationNames[id]}
                        {checked && <span className="sr-only"> 완료</span>}
                      </span>
                    </li>
                  );
                })}
              </ol>
              <p role="status" data-error={!delivered && !!s.work.errors && s.work.note.includes("먼저")}>
                {unsigned
                  ? "가운데 지시서를 누르거나 Enter를 눌러요."
                  : delivered
                    ? (perfect(s) ? "우수 납품 ★ +6점" : "기본 납품") +
                      (urgent(s).success ? " · 추가 주문 성공 +4점" : " · 추가 주문 미달") +
                      " · 수당 합계 " +
                      cash(fee(s))
                    : s.work.note ||
                      (s.year
                        ? "한 번에 노란 작업대까지 갈 수 있어요."
                        : "파란 옷이 나예요. 노란 작업대를 눌러요.")}
              </p>
            </div>
          ) : null}
          {done || prep ? (
            <Office key={s.rank} {...s} />
          ) : (
            <PhaserStage
              id="career"
              width={500}
              height={400}
              label={
                (unsigned ? "가운데 주문서를 누르거나 Enter로 받아요. " : "") +
                ticket.title +
                " · 칸을 누르거나 방향키로 이동해요. " +
                ticket.recipe.map((id) => stationNames[id]).join(" → ") +
                (offer?.open
                  ? " · " +
                    offer.card.label +
                    " " +
                    (Math.floor(offer.cell / 5) + 1) +
                    "행 " +
                    ((offer.cell % 5) + 1) +
                    "열도 가능"
                  : "")
              }
              create={(scene) => officeScene(scene, () => live.current)}
            />
          )}
          {step === "play" && (
            <div className={css.route}>
              {cartRent(s) > 0 && <p>운반 카트 · 허용 거리 +2칸, 최종 수당에서 20만 원 차감</p>}
              {jobCard && (
                <div className={css.printCard} data-print>
                  {jobCard.complete ? (
                    <p role="status">표지 완성 +8점 · {jobCard.line}</p>
                  ) : (
                    <>
                      <b>별책 부록 · {jobCard.name} +8점</b>
                      <p>보기 순서로 점을 이어요. 아래 결정으로 건너뛰어도 돼요.</p>
                      <strong>{jobCard.points.join(" → ")}</strong>
                      {s.work.misprint && (
                        <p role="alert">다음 점은 {jobCard.points[s.work.marks]}번이에요. 이어서 찍어요.</p>
                      )}
                    </>
                  )}
                </div>
              )}
              {delivered ? (
                <button type="button" onClick={() => decisions.current?.scrollIntoView({ block: "center" })}>
                  납품했어요 · 올해의 결정 내리기 ↓
                </button>
              ) : (
                <>
                  <div className={css.budget}>
                    <b>
                      {forecast.canStar
                        ? "★ " + forecast.left + "칸 안에 납품하면 " + 120 * (s.rank + 1) + "만"
                        : "☆ " +
                          (s.work.errors ? "순서 실수" : forecast.left < 0 ? "거리 초과" : "거리 부족") +
                          " · 기본 " +
                          40 * (s.rank + 1) +
                          "만"}
                    </b>
                    <span>
                      {forecast.canStar
                        ? "최단 " + forecast.needed + "칸"
                        : "이동 " + s.work.steps + "/" + ticket.limit + "칸"}
                    </span>
                  </div>
                  <p>
                    {assist === 3
                      ? "진까지 " + distance(3) + "칸 · 대신 종이를 챙겨요 +30만"
                      : assist === 6
                        ? "제본까지 " + distance(6) + "칸 · 봉 기사가 인쇄도 해 줘요!"
                        : s.year === 0 && "가로와 세로 거리 합산 · 누르기, 끌기, 방향키"}
                  </p>
                  <p>
                    추가 주문 · {urgent(s).label} ·{" "}
                    {forecast.bonusPossible
                      ? "달성 시 +80만"
                      : s.work.errors
                        ? "순서 실수로 놓쳤어요"
                        : "조건 미달"}
                  </p>
                </>
              )}
            </div>
          )}
          <div className={css.location}>
            {office.name} · {office.staff}명 · 거래처 {office.shops}곳
          </div>
          <div className={css.rank}>
            <strong>{job.title}</strong>
            <span>
              연봉 <b>{cash(job.salary)}</b>
            </span>
          </div>
          <div className={css.gauges}>
            <Meter name="실력" value={s.skill} target={progress.skill} />
            <Meter name="신뢰" value={s.trust} target={progress.trust} />
            <Meter name="체력" value={s.stamina} target={10} />
          </div>
          {!done && s.finishes > 0 && (
            <p className={css.perk}>
              완주 {s.finishes}회 · 신입도 진에게 부탁 가능{s.finishes >= 2 ? " · 우수 납품 한도 +1칸" : ""}
            </p>
          )}
          <p className={css.goal}>
            {next
              ? next.title + " 승진 · 실력 " + next.skill + " · 신뢰 " + next.trust + " 필요"
              : "최종 직급 달성 · 모눈문구 대표이사"}
          </p>
          {next && !done && (
            <span className={css.years}>
              <Clock3 size={14} aria-hidden /> 앞으로 {years - s.year}번 결정
            </span>
          )}
          {next && (
            <p className={css.next}>
              {s.finishes && s.rank === 0 ? "진에게 종이 조달 가능" : routes[s.rank]} · {destination.name}에서{" "}
              {destination.project}
              {next.title === "사장" ? " 첫마디 선택" : " 해금"} · 연봉 +{cash(next.salary - job.salary)}
            </p>
          )}
          {s.perk >= 0 && (
            <p className={css.perk}>
              {perks[s.perk]} · {talents[s.perk]}
            </p>
          )}
          <details className={css.letter} key={"letter-" + s.rank} open={done}>
            <summary>{keepsakes[s.rank][0]}의 선물 열어보기</summary>
            <strong>{keepsakes[s.rank][1]}</strong>
            <p>“{keepsakes[s.rank][2]}”</p>
          </details>
        </div>
        <div className={css.folder}>
          <div aria-live="polite">
            <p className={css.note} key={s.year}>
              {note || "납품 뒤 한 해에 결정 하나. 첫 선택은 내년부터 계속 힘이 돼요."}
            </p>
          </div>
          {prep ? (
            <>
              <div className={css.story}>
                <h3>{ticket.title} · 작업 준비</h3>
                <p>{ticket.recipe.map((id) => stationNames[id]).join(" → ")}</p>
                <p>
                  순서를 지키고 목표 거리 안에 납품하면 수당이 세 배예요. 카트를 빌리면 우수 납품과 추가
                  주문의 거리 제한이 두 칸 늘어요.
                </p>
              </div>
              <div className={css.choices}>
                {[0, 1].map((plan) => (
                  <button
                    type="button"
                    key={plan}
                    data-prepare={plan}
                    disabled={!ready}
                    onClick={() => decide(prepare + plan)}
                  >
                    <span className={css.stamp}>{ticket.limit + plan * 2}칸</span>
                    <span>
                      <b>{plan ? "운반 카트 빌리기" : "맨손으로 출발"}</b>
                      <small>
                        {plan ? "올해 수당에서 대여료 20만 원 차감" : "대여료 없이 수당 전액 받기"}
                      </small>
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : !done ? (
            <>
              <div className={css.story} key={scene.topic} aria-live="polite">
                <h3>{scene.topic}</h3>
                <p>
                  <b>{scene.from}</b> “{scene.line}”
                </p>
              </div>
              <div className={css.choices} ref={decisions}>
                {!delivered && <p>사무실에서 배달을 마치면 한 해를 마칠 수 있어요.</p>}
                {options(s).map((opt, i) => (
                  <button
                    type="button"
                    data-action={i}
                    key={i}
                    disabled={!ready || !delivered || opt.locked}
                    onClick={() => decide(review + i)}
                  >
                    <span className={css.stamp}>{labels[i]}</span>
                    <span>
                      <b>{opt.title}</b>
                      <small>
                        {[change("실력", opt.skill), change("신뢰", opt.trust), change("체력", opt.stamina)]
                          .filter(Boolean)
                          .join(" · ")}
                        {opt.locked && " · 체력 부족, 휴식으로 회복"}
                      </small>
                      {s.year === 0 && <small>내년부터 매년 · {talents[i]}</small>}
                      {opt.bonus > 0 && <small>이 직급에서 한 번 · 성과급 +{cash(opt.bonus)}</small>}
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div data-ending className={css.end} aria-live="polite">
              <small>모눈문구 인사 발령 · {s.year}년 근속</small>
              <h3>
                {!next
                  ? "사장님의 첫 출근!"
                  : s.skill > s.trust
                    ? "장인이 된 " + job.title
                    : "동료가 먼저 찾는 " + job.title}
              </h3>
              {!next ? (
                <Ceremony perk={s.perk} />
              ) : (
                <p>
                  {next.title +
                    "까지 남은 목표 · " +
                    [
                      s.skill < next.skill && "실력 +" + (next.skill - s.skill) + " (개발)",
                      s.trust < next.trust && "신뢰 +" + (next.trust - s.trust) + " (협업)",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                </p>
              )}
              <dl>
                {s.plates.length > 0 && (
                  <div>
                    <dt>내가 찍은 표지</dt>
                    <dd>
                      {s.plates.length}종 · {s.plates.length * 8}점
                    </dd>
                  </div>
                )}
                <div>
                  <dt>우수 납품</dt>
                  <dd>★ {s.stars}회</dd>
                </div>
                <div>
                  <dt>추가 주문 성공</dt>
                  <dd>{s.rush}회</dd>
                </div>
                <div>
                  <dt>누적 세전 급여</dt>
                  <dd>{cash(s.income)}</dd>
                </div>
                <div>
                  <dt>경력 점수</dt>
                  <dd>{score}점</dd>
                </div>
                <div>
                  <dt>직전 / 최고</dt>
                  <dd>
                    {book.previous === null ? "첫 판" : book.previous + "점"} /{" "}
                    {Math.max(book.best ?? 0, score)}점
                  </dd>
                </div>
              </dl>
              {s.plates.length > 0 && (
                <p>나의 표지 모음 · {s.plates.map((id) => designs[id].name).join(" / ")}</p>
              )}
              <p>
                누적 완주 {s.finishes + 1}회 ·{" "}
                {s.finishes === 0
                  ? "다음 입사부터 신입도 진에게 종이 조달을 맡길 수 있어요."
                  : s.finishes === 1
                    ? "다음 입사부터 진과 협업 가능 · 우수 납품 한도도 매년 +1칸"
                    : "협업과 이동 한도 +1칸 유지 · 이번엔 우수 납품 10회에 도전하세요."}
              </p>
              <button
                type="button"
                data-replay="same"
                onClick={() => {
                  restart(true);
                  desk.current?.scrollIntoView?.({ block: "start" });
                }}
              >
                같은 주문으로 재도전 · 특별 요청은 달라질 수 있어요
              </button>
              <button
                type="button"
                data-replay="new"
                onClick={() => {
                  restart(false);
                  desk.current?.scrollIntoView?.({ block: "start" });
                }}
              >
                업무 순서를 바꿔 새로 입사
              </button>
            </div>
          )}
        </div>
      </div>
      <details className={css.history}>
        <summary>인사 기록 · {s.year}건 · 승진과 점수 규칙</summary>
        <p>
          매년 주문을 완성하고 결정 하나를 고르면 그해 급여를 받고 최대 한 직급 올라요. 새 연봉은 승진 다음
          해부터 받아요. 사장이 되면 취임식으로 끝나요. 체력이 부족할 때는 쉬어 가세요. 특별 프로젝트를 택하면
          그해의 일반 업무는 팀이 대신해요.
        </p>
        <p>
          칸 수는 가로와 세로 이동을 더해요. 잘못 들른 작업대 없이 목표 칸 안에 도착하면 별 1개와 수당 3배를
          받아요. 초과해도 기본 수당은 받아요. 빈칸으로 돌아가 같은 곳에 다시 들를 수 있어요.
        </p>
        <p>
          승진당 100점, 실력과 신뢰 중 낮은 값의 3배, 남은 체력, 누적 급여 1천만 원당 1점, 별 하나당 6점을
          더해요. 실수 없이 추가 주문을 달성하면 4점과 80만 원을 받아요.
        </p>
        <p>
          짝수 해에는 납품을 마친 뒤 별책 표지를 찍을 수 있어요. 완성한 표지 한 장에 8점이에요. 건너뛰어도
          승진 심사에 영향은 없어요.
        </p>
        <p>
          작업 지시서를 받으면 특별 요청이 와요. 해당 순서에 보라색 봉투로 가면 그 작업을 마치고 특별 수당도
          받아요. 원래 작업대나 동료를 골라도 납품할 수 있어요.
        </p>
        <ol>
          {s.journal.map((item, i) => (
            <li key={i}>
              {i + 1}년 차 · {item}
            </li>
          ))}
        </ol>
        <b>받은 선물</b>
        {keepsakes.slice(0, s.rank + 1).map(([name, item]) => (
          <p key={name}>
            {name} · {item}
          </p>
        ))}
      </details>
      <p className={css.save}>
        가상의 회사와 급여 ·{" "}
        {temporary ? "저장 공간을 쓸 수 없어 이 화면에서만 진행돼요" : "이 브라우저에 자동 저장"}
      </p>
    </section>
  );
}
