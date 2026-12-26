"use client";

import { useRef, useState } from "react";
import { Check, Mail, LockKeyhole, ChevronDown } from "lucide-react";
import { useStory, revealChoice, type StoryEvents } from "../love/useStory";
import {
  ages,
  chooseLife,
  destinations,
  finale,
  lifeState,
  nextStop,
  passengerQuote,
  readLife,
  resources,
  storyGoals,
  workName,
} from "./journey";
import { junctionAt, junctionNumber, freight, stationSwitch, reportLine } from "./junction";
import { Station } from "./Station";
import PhaserStage from "../PhaserStage";
import { RoundCard } from "../RoundCard";
import { TurnBar } from "../TurnBar";
import { Prepare, Result } from "../love/RoundPanel";
import { crossingEvent } from "./events";
import { streetScene } from "./street";
import { doorLetters, walkPlan, walker, streetHint, stampValue, postmark, chapters } from "./walk";
import s from "./Game.module.css";

function storyHint(reason: string) {
  if (reason.includes("활력")) return "먼저 쉴 시간을 내 보세요";
  if (reason.includes("또는")) return "이웃을 늘리거나 잔칫돈을 모으세요";
  if (reason.includes("인연")) return "솜씨를 쌓고 이웃과 어울려 보세요";
  if (reason.includes("재주") && reason.includes("여윳돈")) return "솜씨를 쌓고 개업 자금을 모으세요";
  if (reason.includes("여윳돈")) return "일을 맡아 여윳돈을 모으세요";
  if (reason.includes("재주")) return "앞선 역에서 재주를 쌓으세요";
  return reason;
}

function Effects({ values }: { values: number[] }) {
  return (
    <span className={s.effects}>
      {values.map((n, i) =>
        n ? (
          <span key={i} data-cost={n < 0}>
            {resources[i]} {n > 0 ? "+" : ""}
            {n}
          </span>
        ) : null,
      )}
    </span>
  );
}

export default function Game(events: StoryEvents) {
  const { save, frame, ready, temporary, select, write, begin, round, prepare, update, preview, close } =
    useStory(
      "dagyesan.life.v1",
      readLife,
      chooseLife,
      (item) => finale(lifeState(item))?.score ?? null,
      events,
    );
  const [confirm, setConfirm] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const state = lifeState(save);
  const step = save.history.length;
  const station = nextStop(state);
  const end = finale(state);
  const last = state.log.at(-1);
  const trip = round?.trip ?? walker();
  const letters = (save.mail ?? []).filter((v) => v % 2 === 1).length;
  const album = chapters(save.mail ?? []);
  const chapter = step < 3 ? 0 : step < 8 ? 1 : 2;
  const page = useRef<HTMLDivElement>(null);
  const platform = round?.platform ?? 0;
  const signal = junctionAt(step) && platform === 0;
  const deliveries = save.sidings?.filter((x) => x === 2).length ?? 0;
  const incident = end ? undefined : crossingEvent(save);
  const card = round?.revealed ? incident : undefined;
  const outcome = preview && lifeState(preview).log.at(-1);
  const stage = !round ? "prep" : preview ? "close" : "play";
  const plan = walkPlan(
    step,
    save.seed,
    state.town,
    station.actions.length,
    save.runs,
    save.runs > 0 || platform === 1,
    incident,
    round?.kit,
  );
  if (platform === 1) plan.rails = false;
  const mission = 3 + (Math.max(0, save.runs - Number(!!end)) % 3);
  const selected = station.actions[trip.gate];
  const letterGoal = letters + Number(trip.letter) >= mission;
  const again = (alternate: boolean) => {
    setConfirm(false);
    setMessage(null);
    write({ ...save, history: [], mail: [], sidings: [], seed: alternate ? (save.seed + 1) % 3 : save.seed });
  };
  return (
    <section data-game="life" ref={frame} className={s.game} aria-label="인생 급행열차">
      <div className={s.sign}>
        <h2>인생 급행열차</h2>
        <button type="button" data-story-mode aria-pressed={quiet} onClick={() => setQuiet(!quiet)}>
          {quiet ? "점수 보기" : "점수 숨기기"}
        </button>
        <span>{end ? "종착역" : `${step + 1} / ${ages.length} 정거장`}</span>
      </div>
      {!end && <TurnBar step={stage} round={step + 1} environment={plan.environment} />}
      {!end && !round ? (
        <Prepare
          title={ages[step] + "세 · " + station.place}
          ready={ready}
          prepare={prepare}
          options={[
            ["큰길로 출발", "빠른 걸음으로 건너요. 편지는 골목 끝에 있어요."],
            ["우편함 골목으로 출발", "걸음은 느려요. 편지는 금빛 길을 건너면 바로 앞에 있어요."],
          ]}
        >
          <p>{station.event}</p>
          <p>
            {signal
              ? "노란 신호를 눌러 환승한 다음 길을 걸어요."
              : "길을 눌러 걷고 원하는 문 앞에서 선택해요."}{" "}
            모은 편지 {letters}장 · 목표 {mission}장
          </p>
        </Prepare>
      ) : round && outcome ? (
        <Result
          title={outcome.age + "세 · " + outcome.name}
          ready={ready}
          close={close}
          last={step === ages.length - 1}
        >
          <p>{outcome.detail}</p>
          {!!platform && <p>{reportLine(platform, step)}</p>}
          {incident && trip.crossing && <p>{trip.crossing === "star" ? incident.used : incident.usual}</p>}
          {trip.given && <p>친구에게 소포 전달 완료</p>}
          {trip.letter ? (
            <p>
              편지 {letters + 1}장째 · {postmark(step, state.town)}
            </p>
          ) : (
            <p>이번 역에서는 편지를 남겨 두었어요.</p>
          )}
          {outcome.meeting && <p>새 인연 · {outcome.meeting}</p>}
          {!quiet && (
            <p>
              {resources
                .map((name, i) => name + " " + state.stats[i] + " → " + lifeState(preview!).stats[i])
                .join(" · ")}
            </p>
          )}
        </Result>
      ) : (
        <div className={s.body}>
          <div className={s.scene}>
            {end ? (
              <Station state={state} place={station.place} />
            ) : (
              <>
                <div className={s.task}>
                  <span>
                    {ages[step]}세 · {station.place}
                    {signal && " · 환승"}
                  </span>
                  <span>
                    <Mail size={15} aria-hidden />
                    {letterGoal ? "답장 도착" : "편지 " + (letters + Number(trip.letter)) + "/" + mission}
                  </span>
                </div>
                {ready &&
                  (signal ? (
                    <PhaserStage
                      key={"points" + step}
                      id="life-switch"
                      width={480}
                      height={360}
                      label="노란 신호를 누르거나 위쪽 화살표로 전진, 좌우 방향키로 역 선택"
                      create={stationSwitch(step, (value) => update({ platform: value }), begin)}
                    />
                  ) : (
                    <PhaserStage
                      key={step + "-" + save.seed}
                      id="life"
                      width={480}
                      height={360}
                      label={
                        "빨간 모자의 인생길. 길을 누르거나 방향키로 걷고 화살표에서 건너세요." +
                        " 첫걸음부터 새로운 길을 살펴요."
                      }
                      create={streetScene({
                        plan,
                        owned: state.owned,
                        mentor: state.mentor,
                        people: state.people.length,
                        town: state.town,
                        locked: station.actions.map((a) => !!a.locked),
                        begin,
                        initial: round?.trip,
                        revealed: !!round?.revealed,
                        report: (value) => update({ trip: value }),
                      })}
                    />
                  ))}
                <div
                  className={s.nav}
                  data-gate={trip.gate}
                  data-carrying={trip.carrying}
                  data-given={trip.given}
                  data-letter={trip.letter}
                  data-star-lane={!signal && card ? plan.star : undefined}
                  data-event-response={card ? (signal ? "signal" : (trip.crossing ?? "ready")) : undefined}
                  aria-live="polite"
                >
                  {signal ? (
                    <span data-switch>
                      {!save.sidings?.some(Boolean)
                        ? "노란 신호를 누른 뒤 역을 골라요. ↑ 전진 · ← → 역 선택 "
                        : ""}
                      강변은 지름길{step >= 8 ? "과 신호 우선권" : ""} · 장터는{" "}
                      {freight[junctionNumber(step)]} 배달 후 {quiet ? "여윳돈을 받아요." : "여윳돈 +2."}
                    </span>
                  ) : selected ? (
                    selected.locked ? (
                      <span className={s.barrier}>
                        <LockKeyhole size={16} aria-hidden />
                        {doorLetters[trip.gate]} · {selected.name} 잠김 ·{" "}
                        {quiet ? storyHint(selected.locked) : selected.locked}
                      </span>
                    ) : (
                      <button
                        data-arrival
                        className={s.arrival}
                        type="button"
                        onClick={() => revealChoice(page.current)}
                      >
                        <span>
                          {doorLetters[trip.gate]} · {selected.name}
                        </span>
                        <span>
                          자세히 <ChevronDown size={15} aria-hidden />
                        </span>
                      </button>
                    )
                  ) : card ? (
                    streetHint(plan, trip)
                  ) : (
                    "길을 누르거나 방향키로 첫걸음을 떼세요."
                  )}
                  {!!platform && (
                    <b>{platform === 1 ? "급행 · 지름길 개방" : "화물 · 역을 떠날 때 배달비 지급"}</b>
                  )}
                  {card && trip.crossing && (
                    <b>{trip.crossing === "star" ? "★ " + card.used : "↑ " + card.usual}</b>
                  )}
                  {trip.letter && <b>✉ {postmark(step, state.town)}</b>}
                  {trip.given && <b>소포 전달 완료 · {state.people.at(-1) ?? "이웃"}의 배웅</b>}
                </div>
                {card && (
                  <RoundCard event={card} when={ages[step] + "세" + (signal ? " · 환승 후" : " · 길에서")} />
                )}
              </>
            )}

            <div className={s.route} aria-label="지나온 나이">
              {ages.map((age, i) => (
                <span
                  key={age}
                  aria-current={i === step ? "step" : undefined}
                  data-junction={junctionAt(i)}
                  data-state={i < step ? "past" : i === step ? "now" : "later"}
                >
                  {(i === step || i === 0 || i === 12) && <small>{age}세</small>}
                </span>
              ))}
            </div>
            {!quiet && (
              <div className={s.stats}>
                {state.stats.map((v, i) => (
                  <div key={i}>
                    <span>{resources[i]}</span>
                    <b>{v}</b>
                  </div>
                ))}
              </div>
            )}
            <div className={s.people}>
              <b>{workName(state)}</b>
              {state.people.length > 0 && (
                <button
                  type="button"
                  data-companion
                  onClick={() => {
                    const i = message ? state.people.indexOf(message) : state.people.length;
                    setMessage(i > 0 ? state.people[i - 1] : null);
                  }}
                >
                  {message
                    ? state.people.indexOf(message) > 0
                      ? "다른 동행의 말"
                      : "안부 닫기"
                    : "동행과 대화하기"}
                </button>
              )}
              {state.owned && <span>가게 보유</span>}
              {state.mentor && <span>멘토</span>}
            </div>
            {message && (
              <p key={message} className={s.quote}>
                <b>{message}</b> “{passengerQuote(state, message)}”
              </p>
            )}
            {last && (
              <div className={s.last} key={step}>
                <b>
                  {last.age}세에 {last.name}
                </b>
                <p>{last.detail}</p>
                {!!save.sidings?.[step - 1] && <p>{reportLine(save.sidings[step - 1], step - 1)}</p>}
                {last.meeting && <small>새 인연 · {last.meeting}</small>}
              </div>
            )}
          </div>
          <div ref={page} className={s.page} aria-live="polite">
            {end ? (
              <div data-ending={end.id} className={s.ending}>
                <small>
                  {end.town}에서 출발한 {workName(state)}의 이야기
                </small>
                <h3>{end.name}</h3>
                {save.sidings?.some(Boolean) && (
                  <p className={s.nav}>
                    {deliveries >= 3
                      ? "화물역에서 함께 일하던 사람들이 수레를 끌고 마중 나왔다."
                      : deliveries
                        ? "장터에서 익힌 길을 떠올리며 첫차의 길잡이가 되었다."
                        : "급행역 승차권을 손에 꼭 쥐고 고향의 강줄기를 따라 걸었다."}
                  </p>
                )}
                <div className={s.letter}>
                  <b>「{end.title}」</b>
                  <p>{end.line}</p>
                  <small>여든 살의 내가, 여덟 살의 나에게</small>
                </div>
                {!quiet && (
                  <>
                    <p>
                      완주 점수 {end.score}점 · 최고 {save.best}점
                    </p>
                    <p className={s.tip}>
                      여윳돈·재주·인연·활력은 각각 15점까지, 동행 1명당 3점, 특별 행동 1회당 4점으로 총
                      100점까지 받아요.
                    </p>
                  </>
                )}
                <p className={s.nav}>
                  {letters >= mission
                    ? "편지 임무 성공 · 여덟 살의 나에게 답장이 왔어요. “나도 그 골목을 찾아갈게!”"
                    : "편지 임무 미완료 · 다음 여행에는 골목의 분홍 편지도 챙겨 보세요."}{" "}
                  다음 판에는 두 번째 다리가 열려요. 새 목표는 편지 {3 + (save.runs % 3)}장입니다.
                </p>
                {album.every(Boolean) && (
                  <p className={s.nav}>
                    세 시절의 소인이 찍혔어요. 어린 나와, 일하던 나와, 지금의 내가 같은 승강장에 잠시 나란히
                    섭니다.
                  </p>
                )}
                <button type="button" data-replay className={s.go} onClick={() => again(true)}>
                  다른 사건으로 새 인생 시작
                </button>
                <button type="button" className={s.retry} onClick={() => again(false)}>
                  같은 사건에서 다시 선택하기
                </button>
              </div>
            ) : (
              <>
                <h3>
                  {ages[step]}세 · {station.place}
                </h3>
                <p key={step}>{station.event}</p>
                <div className={s.goal}>{quiet ? storyGoals[step] : station.goal}</div>
                <div className={s.postmarks} aria-label="시절별 편지">
                  {["학창 시절", "일하던 시절", "느린 여행길"].map((name, i) => {
                    const marked = album[i] || (i === chapter && trip.letter);
                    return (
                      <span key={name} data-marked={marked} aria-current={i === chapter ? "step" : undefined}>
                        {marked ? (
                          <Check size={14} aria-label="수집" />
                        ) : (
                          <Mail size={14} aria-label="미수집" />
                        )}
                        {name}
                      </span>
                    );
                  })}
                </div>
                <p className={s.routeHelp}>
                  {album.some((v, i) => !v && i < chapter)
                    ? "지난 시절의 소인은 다음 여행에 다시 모을 수 있어요."
                    : !album[chapter] && !trip.letter
                      ? "세 시절의 분홍 편지를 모으면 특별한 종착역 장면이 열려요."
                      : "원하는 문으로 가서 아래에서 같은 글자를 눌러요."}
                </p>
                <div className={s.choices}>
                  {station.actions.map((a, i) => (
                    <button
                      key={i}
                      data-choice={i}
                      data-unlocked={a.gate && !a.locked ? "true" : undefined}
                      disabled={!ready || !!a.locked || trip.gate !== i}
                      type="button"
                      onClick={() => {
                        setConfirm(false);
                        setMessage(null);
                        if (trip.gate !== i) return;
                        select(i, stampValue(trip) + platform * 4);
                      }}
                    >
                      <span className={s.title}>
                        <b className={s.door}>{doorLetters[i]}</b>
                        {a.gate && !a.locked && <small>해금</small>}
                        {a.name}
                      </span>
                      {a.locked ? (
                        <span className={s.lock}>잠김 · {quiet ? storyHint(a.locked) : a.locked}</span>
                      ) : (
                        !quiet && <Effects values={a.change} />
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
      <details className={s.journal} key={step}>
        <summary>
          내 차표첩 · 결말 {save.album.length}/{destinations.length} · {save.runs}회 완주
        </summary>
        <p>
          방향키 또는 길을 눌러 걸어요. 네모난 역에서는 열차를 갈아타요. 80세까지 걸으며 편지 {mission}장을
          모으면 답장이 옵니다. 23세에는 소포를 줍고, 38세부터는 깃발 옆 친구에게 전해요. 52세부터는 기차가
          지나갈 때까지 기다려요. 한 번 완주하면 다음 여행에 지름길이 열립니다.
        </p>
        <p>
          소인 모으기 ·{" "}
          {["학창 시절", "일하던 시절", "느린 여행길"]
            .map((name, i) => (album[i] ? "✓ " : "○ ") + name)
            .join(" · ")}
        </p>
        <p>
          모은 편지 {letters}장 · 지난 여행의 결말 {save.album.length}개
        </p>
        {state.people.length > 0 && <p>동행 · {state.people.join(", ")}</p>}
        {state.log.map((a, i) => (
          <div key={a.age}>
            {(save.mail?.[i] ?? 0) % 2 === 1 && <p>✉ {postmark(i, state.town)}</p>}
            <b>
              {a.age}세 · {a.name}
            </b>
            <p>{a.detail}</p>
            {!!save.sidings?.[i] && (
              <p>
                {save.sidings[i] === 1 ? "급행" : "화물 배달"} · {reportLine(save.sidings[i], i)}
              </p>
            )}
            {!quiet && <Effects values={a.change} />}
          </div>
        ))}
        <h4>종착역 모으기</h4>
        {destinations.map((d, i) => (
          <p key={d.name}>{save.album.includes(i) ? "✓ " + d.name : "◇ " + d.hint}</p>
        ))}
      </details>
      <div className={s.foot}>
        <p>{temporary ? "이 화면에서만 유지" : "기기에 자동 저장"} · 가상 인물과 게임 재화</p>
        {!end &&
          !preview &&
          step > 0 &&
          (confirm ? (
            <div>
              이번 여행을 지울까요? 모은 결말은 남아요.
              <button type="button" onClick={() => again(false)}>
                처음으로
              </button>
              <button type="button" onClick={() => setConfirm(false)}>
                계속하기
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirm(true)}>
              다시 시작
            </button>
          ))}
      </div>
    </section>
  );
}
