"use client";
import { ShiftRoute } from "../ShiftRoute";
import { RoundCard } from "../RoundCard";
import { TurnBar } from "../TurnBar";
import { useLayoutEffect, useRef } from "react";
import { CarFront, ShoppingBag, Handshake, ReceiptText, UsersRound, CircleAlert } from "lucide-react";

import { BadgeCheck, Wrench, ScanLine, ArrowRight, Flag, Gauge } from "lucide-react";
import { type PlayEvents, useSeason } from "./useSeason";
import {
  type State,
  inService,
  serviceOrder,
  stations,
  serviceValue,
  challenge,
  challenges,
  carry,
  stamps,
  type Action,
  catalog,
  tools,
  checkCost,
  days,
  hasStock,
  offers,
  rating,
  roundEvent,
  hot,
  environment,
  isState,
  lot,
  opening,
  overhead,
  quote,
  rank,
  sold,
  start,
  target,
  testDrive,
  transition,
  zones,
} from "./engine";
import PhaserStage from "../PhaserStage";
import { roadScene } from "./road";
import { serviceScene, instructions } from "./service";
import Auto from "./Auto";
import ui from "./dealer.module.css";

const tasks = [
  ["매입", ShoppingBag],
  ["시승", CarFront],
  ["판매", Handshake],
  ["마감", ReceiptText],
] as const;
type Stage = { s: State; act: (action: Action) => void };
const money = (n: number) => n.toLocaleString("ko-KR") + "만";
const change = (n: number) => (n > 0 ? "+" : "") + money(n);
const bill = (n: number) => n.toLocaleString("ko-KR") + "원";

function Prep({ s, act }: Stage) {
  return (
    <>
      <div className={ui.prep}>
        <Auto model={hot(s)} gleam />
        <div>
          <small>오늘의 인기 매물</small>
          <h3>{catalog[hot(s)].name}</h3>
          <p>매입가 {money(lot(s, hot(s)).price)}원</p>
        </div>
      </div>
      <b>오늘은 누구와 손잡을까요?</b>
      <div className={ui.shop}>
        <button data-action="open" onClick={() => act({ kind: "open", plan: "ad" })}>
          <UsersRound size={24} />
          <b>광고 올리고 입장</b>
          <span>
            시세 이하로 팔면
            <br />
            구매 후보 한 명 추가
          </span>
        </button>
        <button data-action="open" onClick={() => act({ kind: "open", plan: "garage" })}>
          <Wrench size={24} />
          <b>정비 예약 후 입장</b>
          <span>
            수리가 필요할 때<br />
            최대 15만 원 절약
          </span>
        </button>
      </div>
      <p className={ui.hint}>
        제휴는 하루만 유지돼요. 경매에서 첫 호가를 받은 차는 매입가를 10만 원 깎아 줘요.
      </p>
    </>
  );
}

function Market({ s, act }: Stage) {
  const card = roundEvent(s);
  const waiting = s.called === undefined;
  return (
    <>
      {card && <RoundCard event={card} when="경매 중 도착" />}
      <p className={ui.news}>
        <b>{s.plan === "ad" ? "광고 중 · 시세 이하 손님 +1" : "정비 제휴 · 수리 최대 15만 할인"}</b>
        {waiting
          ? "첫 호가를 받을 차를 고르세요. 매입은 나중에 결정해요."
          : catalog[s.called!].name + " 첫 호가 할인 10만 원 반영"}
      </p>
      <div className={ui.deck} data-level={rank(s)}>
        {catalog.slice(0, 2 + rank(s)).map((_, i) => {
          const c = lot(s, i);
          return (
            <article className={ui.car} data-popular={i === hot(s)} key={i}>
              <div className={ui.stand}>
                <small>
                  {c.body} ·{" "}
                  {i === hot(s)
                    ? "인기"
                    : rank(s) >= 2 && (i === 3 || c.mileage <= 5 || (i === 1 && card?.effect === "show"))
                      ? "수집 후보"
                      : "일반"}
                </small>
                <Auto model={c.id} gleam={c.seen && !c.defect.cost} />
              </div>
              <h3>
                {c.name} <small>{c.mileage}만 km</small>
              </h3>
              <p>
                정상 시세 <b>{money(c.base)}</b>
              </p>
              <p>
                {c.seen ? "진단" : "변속기 고장 확률"}
                <b className={ui.test} data-risk={!c.seen && c.risk >= 30}>
                  {c.seen ? (
                    <BadgeCheck aria-hidden size={14} />
                  ) : c.risk >= 30 ? (
                    <CircleAlert aria-hidden size={14} />
                  ) : null}
                  {c.seen ? "완료" : c.risk + "%"}
                </b>
              </p>
              {waiting ? (
                <button className={ui.go} data-action="call" onClick={() => act({ kind: "call", i })}>
                  {money(c.price)} · 호가 받기
                </button>
              ) : c.seen ? (
                <div className={ui.found}>
                  {c.defect.note}
                  {c.cost ? <span>수리 {money(c.cost)}</span> : null}
                </div>
              ) : (
                <button
                  onClick={() => act({ kind: "inspect", i })}
                  data-action="inspect"
                  disabled={s.cash < checkCost}
                >
                  <ScanLine size={15} />
                  진단 {money(checkCost)}
                </button>
              )}
              {!waiting && (
                <button
                  className={ui.go}
                  data-action="buy"
                  onClick={() => act({ kind: "buy", i })}
                  disabled={c.price > s.cash}
                >
                  {money(c.price)} {c.price > s.cash ? "불가" : "매입"}
                </button>
              )}
            </article>
          );
        })}
      </div>
      {!waiting && !hasStock(s) && (
        <button className={ui.work} data-action="work" onClick={() => act({ kind: "work" })}>
          오늘은 경매 대신 정비소 알바 · 일당 55만
        </button>
      )}
      {!waiting && <p className={ui.hint}>차를 사면 바로 시승해요. 고장이 걱정된다면 먼저 진단하세요.</p>}
      <details className={ui.costGuide}>
        <summary>매입 전 비용 확인</summary>
        <p>
          매일 자리세 18만원이 나가요. 할인 전 변속기 수리비는 235만원이에요. 다른 부품에도 결함이 있을 수
          있어요.
        </p>
      </details>
    </>
  );
}

function Buyer({ id, happy }: { id: number; happy: boolean }) {
  const shirt = ["#9ee2ca", "#f5a895", "#ffc865", "#b5a7f4"][id];
  const hair = ["#4f3442", "#7a4031", "#413452", "#673c78"][id];
  return (
    <svg viewBox="0 0 58 60" width="54" height="56" aria-hidden="true">
      <path d="M4 60Q5 45 29 43Q53 45 54 60" fill={shirt} />
      <rect
        x={id === 0 ? 6 : 9}
        y="5"
        width={id === 0 ? 46 : 40}
        height={id % 2 ? 36 : 46}
        rx="18"
        fill={hair}
      />
      <rect x="12" y="16" width="34" height="31" rx="13" fill="#ffca98" />
      <path d="M9 26L12 12L34 9L48 15V28L37 18L32 24L30 19L20 24L22 20Z" fill={hair} />
      <path
        d={happy ? "M18 32q4-8 8 0M32 32q4-8 8 0" : "M22 29v3M36 29v3"}
        stroke="#321e35"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d={happy ? "M24 37Q29 46 34 37Z" : "M27 39H32"}
        fill="#ba5652"
        stroke="#993e46"
        strokeWidth="1.8"
      />
      {id === 2 && <path d="M8 19Q12 0 31 3Q48 4 50 19H55V24H7Z" fill={shirt} />}
      {id === 1 && <path d="M15 27H28V35H15ZM30 27H43V35H30Z" fill="none" stroke={hair} strokeWidth="1.6" />}
      {id === 3 && <path d="M12 15Q30-6 48 14L41 19L32 11L14 21Z" fill={shirt} />}
    </svg>
  );
}
function Sale({ s, act }: Stage) {
  const car = lot(s, s.chosen!);
  const card = roundEvent(s);
  const paid = car.price + s.inspected.length * checkCost + overhead + (s.repaired ? car.cost : 0);
  const monthly = quote(car.asking);
  const affordable = car.interested > 0;
  if (s.mistakes == null)
    return (
      <div className={ui.driving}>
        <div className={ui.news}>
          <b>
            {car.name} · {["부두 도로", "항구 공원", "심야 시내"][rank(s)]}
          </b>{" "}
          {card?.effect === "detour"
            ? "도색 구간 · 무접촉 시세 +50만"
            : s.owned.includes(3)
              ? "유진 동승 · 첫 접촉은 감가 면제"
              : "무접촉 시세 +28만"}
        </div>
        <PhaserStage
          id="dealer"
          width={480}
          height={390}
          label="시운전 · 좌우로 끌거나 방향키로 민트색 문 통과, 주차는 스페이스"
          create={(scene) => roadScene(scene, s, (misses) => act({ kind: "drive", misses }))}
        />
        <p>
          차를 좌우로 끌거나 ← → 키로 민트색 문에 맞춰요.{" "}
          {rank(s) > 0 && "P칸에 맞춘 뒤 아래 빨간 띠를 누르거나 스페이스로 주차해요."}
        </p>
        <small>
          {card?.effect === "detour" && "닿으면 특별 우대 22만원이 사라져요. "}접촉 시 기본 가산 28만원에서
          14만원씩 내려가요. 최대 14만원 감가예요. 코치가 도와도 접촉 기록은 남아요. 새로고침하면 시운전을
          다시 해요.
        </small>
      </div>
    );
  if (s.service && inService(s)) {
    const { step } = s.service,
      jobs = serviceOrder(s),
      id = jobs[step];
    return (
      <div className={ui.driving} data-service={step}>
        <div className={ui.news}>
          <b>
            {car.name} 손질 · {step + 1} / {jobs.length}
          </b>
          지금까지 시세 +{money(serviceValue(s))}
        </div>
        <strong>{stations[id]}</strong>
        <p>{instructions[id]}</p>
        <PhaserStage
          key={step}
          id="dealer-service"
          width={480}
          height={344}
          label={instructions[id]}
          create={(scene) =>
            serviceScene(scene, s, (passed) => act({ kind: "station", index: step, passed }))
          }
        />
        <small>
          한 작업에 성공하면 시세 +9만원.{" "}
          {card?.effect === "photo" && "첫 성공에는 촬영료 24만 원이 더 붙어요. "}
          {s.owned.includes(1) ? "리프트로 공기 주입 성공 구간이 넓어졌어요. " : ""}끝낸 작업은 저장돼요.
        </small>
        <button data-action="leave-shop" onClick={() => act({ kind: "return" })}>
          남은 작업을 건너뛰고 판매하기
        </button>
      </div>
    );
  }
  const check = testDrive(s),
    solved = s.touched === check.area;
  return (
    <>
      <div className={ui.news}>
        <b>시운전 완료 · 접촉 {s.mistakes}회</b>시세{" "}
        {change(rating(s) + (card?.effect === "detour" && s.mistakes === 0 ? 22 : 0))} 반영
      </div>
      {car.response && (
        <p className={ui.hint} role="status">
          {car.response}
        </p>
      )}
      <div className={ui.voice} aria-live="polite">
        <Buyer id={car.id} happy={solved} />
        <div>
          <b>
            {["새내기 주연", "여행 작가 설", "캠핑 대장 수빈", "수집가 온"][car.id]} · 월 한도{" "}
            {bill(car.budget)}
          </b>
          <p>
            “
            {s.touched === null
              ? car.wish + " " + check.clue
              : solved
                ? [
                    "첫 출근길도 이제 안심이에요!",
                    "이제 부모님과 편히 가겠네요.",
                    "텐트 싣고 바로 출발해도 되겠어요!",
                    "역시 기다린 보람이 있네요!",
                  ][car.id]
                : "그쪽은 아니었네요. 정비사님도 한 번 봐 주실래요?"}
            ”
          </p>
        </div>
      </div>
      <div className={ui.sale}>
        <div className={ui.inspection}>
          <small>
            {s.touched === null
              ? "원인을 한 번만 짚어 보세요. 맞히면 월 한도가 오르고 점검 뒤 직접 손질도 열려요."
              : solved
                ? "문제 해결! 시승 손님의 월 한도가 올랐어요."
                : "정비사가 대신 찾았어요. 월 한도는 그대로예요."}
          </small>
          <div className={ui.stand}>
            <Auto model={car.id} gleam={solved || s.repaired || !car.cost} />
            <div className={ui.spots}>
              {zones.map((zone, i) => (
                <button
                  key={zone}
                  disabled={s.touched !== null}
                  data-action="check"
                  data-right={s.touched !== null && i === check.area}
                  onClick={() => act({ kind: "check", i })}
                >
                  {zone}
                </button>
              ))}
            </div>
          </div>
          {s.touched !== null && (
            <p>
              {zones[check.area]} · {check.fix}
            </p>
          )}
        </div>
        <div className={ui.condition}>
          <h3>
            {car.name} · {s.repaired ? "수리 완료" : car.defect.note}
          </h3>
          {car.cost > 0 && !s.repaired ? (
            <>
              <p>시세 −{money(car.defect.discount)} · 수리하면 감가가 사라져요.</p>
              <button
                data-action="repair"
                onClick={() => act({ kind: "repair" })}
                disabled={s.cash < car.cost}
              >
                <Wrench size={15} />
                수리 {money(car.cost)}
                {s.cash < car.cost && " · 잔액 부족"}
              </button>
            </>
          ) : (
            <p>
              {s.trust === 5
                ? "단골 5명 달성 · 시세 보너스 최대"
                : "가격표 계약이나 협상에 성공하면 단골 +1 · 최대 5명"}
            </p>
          )}
        </div>
      </div>
      {s.touched !== null &&
        (!s.service ? (
          <button data-action="detail" onClick={() => act({ kind: "service" })}>
            직접 손질 ·{" "}
            {serviceOrder(s)
              .map((id) => stations[id])
              .join(" → ")}{" "}
            · 시세 최대 +{money(9 * serviceOrder(s).length + (card?.effect === "photo" ? 24 : 0))}
          </button>
        ) : (
          <div className={ui.news}>
            <b>손질 {s.service.hits}건 성공</b>시세 +{money(serviceValue(s))} 반영
          </div>
        ))}
      <div className={ui.sticker}>
        <div className={ui.news}>
          <b>내 가격표 {money(car.asking)}원</b>이 가격에 살 손님 {car.interested}명
        </div>
        <div className={ui.prices} role="group" aria-label="시세 대비 판매가 조절">
          {offers.map((markup) => (
            <button
              key={markup}
              data-action="price"
              aria-pressed={(s.markup ?? 0) === markup}
              onClick={() => act({ kind: "price", markup })}
            >
              {markup === 0 ? "시세" : change(markup)}
              <span data-preview={markup}>
                <UsersRound aria-hidden size={13} />
                {lot({ ...s, markup }, car.id).interested}명
              </span>
            </button>
          ))}
        </div>
        <div className={ui.line} data-count={car.interested} aria-live="polite">
          {Array.from({ length: car.interested }, (_, i) => (
            <Buyer key={i} id={(car.id + i) % 4} happy />
          ))}
          <span>
            {!affordable
              ? "“부담돼요.” 가격을 내려 볼까요?"
              : car.interested > 2
                ? "“저도 한번 타 볼 수 있나요?”"
                : "“이 가격이면 살게요.”"}
          </span>
        </div>
      </div>
      <div className={ui.offers}>
        <button
          className={ui.go}
          data-action="sell"
          disabled={!affordable}
          onClick={() => act({ kind: "sell", mode: "normal" })}
        >
          <b>
            {affordable ? "가격표로 계약" : "한도 초과"} {money(car.asking)}
          </b>
          <span>
            월 {bill(monthly)} {affordable && "· " + change(car.asking + car.premium - paid)}
          </span>
        </button>
        <button data-action="sell" disabled={!car.chance} onClick={() => act({ kind: "sell", mode: "bid" })}>
          <b>
            협상 {money(car.bid)} · {car.chance ? "성공률 " + car.chance + "%" : "한도 초과"}
          </b>
          <span>월 {bill(quote(car.bid))} · 실패 시 도매</span>
        </button>
        <button data-action="sell" onClick={() => act({ kind: "sell", mode: "trade" })}>
          <b>도매 {money(car.wholesale)}</b>
          <span>즉시 인수 · {change(car.wholesale - paid)}</span>
        </button>
        {rank(s) >= 1 && (
          <button data-action="sell" onClick={() => act({ kind: "sell", mode: "fleet" })}>
            <b>배송팀 {money(car.fleet)}</b>
            <span>흠집 감가 완화 · 승합 우대 · {change(car.fleet - paid)}</span>
          </button>
        )}
        {rank(s) >= 2 && (
          <button
            data-action="sell"
            disabled={!car.collectable}
            onClick={() => act({ kind: "sell", mode: "collector" })}
          >
            <b>수집가 {car.collectable ? money(car.collector) : "조건 미달"}</b>
            <span>
              {car.collectable
                ? "소장 가치 인정 · " + change(car.collector - paid)
                : car.id === 3 || car.mileage <= 5 || (card?.effect === "show" && car.id === 1)
                  ? "먼저 수리를 마쳐 주세요"
                  : "쿠페 또는 5만 km 이하만 매입"}
            </span>
          </button>
        )}
      </div>
      <p className={ui.hint}>
        선수금 20% · 연 6% · 36개월 원리금균등. 가격표는 손님 전체에게 보여 주고, 협상은 시승한 손님과만 해요.{" "}
        {car.premium > 0 && " · 가격표 계약과 협상 성공 시 소개비 +" + money(car.premium)}
      </p>
    </>
  );
}

function Receipt({ s, act }: Stage) {
  const entry = s.log[s.log.length - 1];
  const final = s.log.length === days;
  return (
    <>
      <div className={ui.invoice} role="status">
        <h3>
          {entry.name} <b>{change(entry.margin)}</b>
        </h3>
        <p>{entry.note}</p>
        {entry.incident && <p>{entry.incident.result}</p>}
        <small>
          수입 {money(entry.gross)} − 매입 {money(entry.acquisition)} − 진단 {money(entry.check)} − 수리{" "}
          {money(entry.overhaul)} − 자리세 {money(overhead)}
        </small>
      </div>
      {s.phase === "receipt" && (
        <>
          {!final && (
            <div className={ui.shop}>
              {tools.map((tool, i) => {
                const owned = s.owned.includes(i);
                return (
                  <button
                    data-action="upgrade"
                    key={tool.name}
                    disabled={owned || tool.cost > s.cash}
                    onClick={() => act({ kind: "upgrade", i })}
                  >
                    <b>
                      {owned && <BadgeCheck size={14} />}
                      {tool.name} · {owned ? "보유" : money(tool.cost)}
                    </b>
                    <span>{tool.perk}</span>
                  </button>
                );
              })}
            </div>
          )}
          <button className={ui.go} data-action="next" onClick={() => act({ kind: "next" })}>
            마감 확정 · {final ? "최종 결산" : s.log.length + 1 + "일 차 준비"} <ArrowRight size={18} />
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
    warning,
    act,
    replay,
    best,
    previous,
  } = useSeason("dagyesan.dealer.v1", start, isState, transition, events, carry);
  const end = s.phase === "end";
  const step = s.phase === "market" ? "prep" : s.phase === "auction" || s.phase === "sale" ? "play" : "close";
  const count = s.log.length + Number(step !== "close");
  const desk = useRef<HTMLFieldSetElement>(null);
  useLayoutEffect(() => {
    if (s.phase === "auction" && desk.current && desk.current.getBoundingClientRect().top < 60)
      desk.current.scrollIntoView({ block: "start", behavior: "instant" });
  }, [s.phase, s.called]);
  const tier = rank(s);
  const shop = ["부두 차고", "항구 매매상사", "도심 쇼룸"][tier];
  const expanded =
    s.phase === "receipt" && s.log[s.log.length - 1].acquisition > 0 && [2, 5].includes(sold(s));
  const icon = end ? <Flag size={18} /> : <Gauge size={18} />;
  return (
    <section className={ui.game} data-game="dealer" data-phase={s.phase} aria-label="항구 중고차 경매장">
      <div className={ui.sky} data-tier={tier}>
        <svg className={ui.office} key={shop} viewBox="0 0 110 64" aria-hidden="true">
          <path d="M0 56H110V62H0Z" fill="#142036" />
          {Array.from({ length: tier + 1 }, (_, i) => (
            <g key={i} transform={`translate(${38 - tier * 17 + i * 34} 0)`}>
              <path
                d="M0 58V29L17 20L34 29V58Z"
                stroke="#132039"
                strokeWidth="2"
                fill={["#4675a5", "#368781", "#8a5797"][tier]}
              />
              <path d="M3 58V35H31V58" fill="#111a34" />
              <path d="M3 36H31" stroke="#ffda7a" strokeWidth="4" />
              <path d="M6 55V48L10 47L12 42H22L25 47L28 48V55Z" fill={catalog[i].paint} />
              <path d="M11 47L14 43H20L22 47Z" fill="#213450" />
              <path d="M7 51H11M23 51H27" stroke="#fff9cd" strokeWidth="2" />
              <path d="M10 55V58M24 55V58" stroke="#081327" strokeWidth="4" />
            </g>
          ))}
          {tier > 0 && (
            <rect
              x="19"
              y="7"
              width="72"
              height="18"
              rx="3"
              fill={tier === 2 ? "#ffabd9" : "#8dffdb"}
              stroke="#2b253f"
              strokeWidth="2"
            />
          )}
          {tier > 0 && (
            <text x="55" y="20" textAnchor="middle" fontSize="11" fontWeight="900" fill="#15272c">
              {tier === 2 ? "SHOWROOM" : "HARBOR"}
            </text>
          )}
        </svg>
        <div className={ui.eyebrow}>
          {icon}
          {shop} · {count} / {days}일 · {tier + 2}개 차종
        </div>
        <h2>
          {end
            ? s.cash >= target
              ? "전시장 인수 성공!"
              : "마지막 경매 마감"
            : s.phase === "market"
              ? "오늘은 어떤 차를 살까요?"
              : s.phase === "sale"
                ? s.mistakes == null
                  ? "손님과 함께 시승 중"
                  : inService(s)
                    ? "전시 준비 중"
                    : "가격표를 달아 볼까요?"
                : "오늘의 거래 내역"}
        </h2>
        <div className={ui.cash}>
          <strong>{money(s.cash)}원</strong>
          <span>전시장 인수 {money(target)}원</span>
        </div>
        <progress aria-label="전시장 인수 자금" value={Math.min(s.cash, target)} max={target} />
        <div className={ui.tools}>
          <span>
            단골 {s.trust}명 · 시세 +{money(8 * s.trust)}
          </span>
          {s.owned.map((i) => (
            <span key={i}>{tools[i].name}</span>
          ))}
        </div>
        {!end && s.phase !== "sale" && (
          <p>
            {tier === 0
              ? "항구 매매상사까지 " + sold(s) + "/2대 · 소풍밴과 배송팀 합류"
              : tier === 1
                ? sold(s) + "/5대 판매하면 도심 쇼룸으로! 혜성 GT와 수집가 합류"
                : "8일 차 마감까지 " + money(target) + "원을 모아 전시장을 인수하세요."}
          </p>
        )}
      </div>
      <fieldset className={ui.floor} disabled={!ready} ref={desk}>
        {!end && <TurnBar step={step} round={count} environment={step === "prep" ? environment(s) : ""} />}
        <ShiftRoute
          tasks={tasks}
          current={
            s.phase === "market" || s.phase === "auction"
              ? 0
              : s.phase === "sale"
                ? s.mistakes == null
                  ? 1
                  : 2
                : 3
          }
          round={(s.tours ?? 0) + 1}
          earned={s.medals ?? 0}
          days={days}
          log={s.log}
          bonus="직접 계약 소개비 +12만"
          mission={challenges[challenge(s)]}
        />
        {expanded && (
          <strong className={ui.welcome} role="status">
            {shop} 입점!{" "}
            {tier === 1
              ? "배송팀의 첫 주문이 왔어요. 내일은 공원 주차 시험! 소풍밴을 매입하고 배송팀에 팔 수 있어요."
              : "쇼룸을 보고 수집가가 찾아왔어요. 야간 회전 코스에서 혜성 GT를 매입하고 수집가에게 팔 수 있어요."}
          </strong>
        )}
        {s.phase === "market" ? (
          <Prep s={s} act={act} />
        ) : s.phase === "auction" ? (
          <Market s={s} act={act} />
        ) : s.phase === "sale" ? (
          <Sale s={s} act={act} />
        ) : (
          <Receipt s={s} act={act} />
        )}
        {end && (
          <div className={ui.results}>
            <h3>시작금 대비 {change(s.cash - opening)}원</h3>
            <p>
              {s.cash >= target
                ? "부두 차고의 낡은 열쇠를 새 전시장 입구에 걸었어요. " +
                  (s.trust === 5
                    ? "개업식 맨 앞줄에는 단골 다섯 명이 나란히 앉았어요."
                    : "바다를 등지고 선 간판에 드디어 내 이름이 켜졌어요. 다음엔 단골 다섯 명을 개업식에 초대해 보세요.")
                : "인수까지 " +
                  money(target - s.cash) +
                  "원 부족해요. " +
                  (tier < 2
                    ? "인기 차종을 먼저 진단하고 다섯 대를 팔아 도심 쇼룸을 열어 보세요."
                    : "쇼룸까지 왔어요. 다음엔 수집가가 찾는 주행거리 짧은 차나 쿠페를 수리해 보세요.")}
            </p>
            <p>
              최고 {money(best ?? s.cash)}원{" "}
              {previous !== null && " · 직전 판 대비 " + change(s.cash - previous) + "원"}
            </p>
            <p>
              다음 도전 ·{" "}
              {stamps(s) >= 8
                ? "다른 경매표도 전부 별을 받아 보세요!"
                : "같은 경매표에서도 도로와 오늘의 별이 바뀌어요. 별 하나 더 모아 보세요!"}
            </p>
            <button className={ui.go} data-action="replay" onClick={() => replay(true)}>
              같은 경매표로 다시 도전
            </button>
            <button data-action="reshuffle" onClick={() => replay(false)}>
              다른 경매표 뽑기
            </button>
          </div>
        )}
        {s.log.length > 0 && (
          <details className={ui.book}>
            <summary>장부 · {s.log.length}일치</summary>
            {s.log.map((e, i) => (
              <p key={i}>
                {i + 1}일 · {e.name}
                <b>{change(e.margin)}</b>
              </p>
            ))}
            <p>
              설비 구입비<b>−{money(s.owned.reduce((n, i) => n + tools[i].cost, 0))}</b>
            </p>
          </details>
        )}
        <small className={ui.footer}>{warning || "이 기기에 자동 저장 · 가상의 차량과 시세입니다."}</small>
      </fieldset>
    </section>
  );
}
