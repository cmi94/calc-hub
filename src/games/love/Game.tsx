"use client";

import { useState } from "react";
import { Film } from "./Film";
import {
  backOfKeepsake,
  cast,
  chooseLove,
  days,
  endings,
  guestNames,
  lastChoices,
  loveGoals,
  loveState,
  quietGoals,
  readLove,
  turnCount,
} from "./story";
import { useStory, type StoryEvents } from "./useStory";
import s from "./Game.module.css";

export default function Game(events: StoryEvents) {
  const { frame, save, ready, temporary, select, write } = useStory(
    "dagyesan.love.v1",
    readLove,
    chooseLove,
    (item) => loveState(item.history).ending?.score ?? null,
    events,
  );
  const {
    turn,
    route,
    partner,
    current,
    previous,
    spark,
    trust,
    trustChange,
    keepsake,
    remembered,
    ending,
    crew,
    memories,
  } = loveState(save.history);
  const [confirm, setConfirm] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const place = ending
    ? "다음 계절"
    : turn === 0
      ? "항구의 여름극장"
      : turn === 7
        ? "마지막 상영"
        : (current?.place ?? "");
  const canHelp = current?.replies.length === 4;
  const previousChoice =
    previous &&
    (previous.trust < 0 ? "조금 멀어진 마음" : previous.spark >= 2 ? "두근거린 순간" : "서로를 알아간 순간");
  const worried = ending ? ending.id % endings.length === 4 : turn === 4 || (previous?.trust ?? 0) < 0;
  const nextGoal =
    turn === 4 && !keepsake
      ? "상영을 마치면 첫 만남을 다시 떠올릴 수 있어요."
      : (quiet ? quietGoals : loveGoals)[turn]?.replace("{동료}", guestNames[route]);
  const replay = () => {
    setConfirm(false);
    write({ ...save, history: [] });
  };
  const options =
    turn === 0
      ? cast.map((p) => p.name + " · " + p.role)
      : current
        ? current.replies.map((r) => r.label)
        : lastChoices;
  const lateCue =
    save.history[6] === 3
      ? ["도장 찍힌 표를 만지작거리며 ", "도하의 ‘수신 완료’를 떠올리며 ", "종이비행기를 무릎에 올려 두고 "][
          route
        ]
      : "빈 관객석에 앉아 ";

  return (
    <section ref={frame} data-game="love" className={s.game} aria-label="연애 시뮬레이션 영사실의 여름">
      <div className={s.ribbon}>
        <h2>영사실의 여름</h2>
        <button type="button" data-story-mode aria-pressed={quiet} onClick={() => setQuiet(!quiet)}>
          {quiet ? "점수 보기" : "점수 숨기기"}
        </button>
        <span>{ending ? "상영 종료" : `장면 ${turn + 1} / ${turnCount}`}</span>
      </div>
      <div className={s.layout}>
        <div className={s.left}>
          <div className={s.art}>
            <Film
              route={route}
              turn={turn}
              smile={!!ending || (previous?.spark ?? 0) >= 2}
              worried={worried}
              crew={crew}
              place={place}
            />
            <div className={s.stamp}>
              {!ending && <b>{days[turn]}</b>}
              {place}
            </div>
          </div>
          <div className={s.info}>
            {turn > 0 ? (
              <div className={s.stats}>
                {!quiet && (
                  <>
                    <div>
                      <span>설렘</span>
                      <b>{spark}</b>
                      {previous && previous.spark > 0 && <small>+{previous.spark}</small>}
                    </div>
                    <div>
                      <span>신뢰</span>
                      <b>{trust}</b>
                      {trustChange !== 0 && (
                        <small>
                          {trustChange > 0 && "+"}
                          {trustChange}
                        </small>
                      )}
                    </div>
                  </>
                )}
                {quiet && (
                  <span>
                    {partner.name} · {partner.role}
                  </span>
                )}
                {crew && turn === 4 && <span>{guestNames[route]} 합류</span>}
                {save.history[4] === 3 && <span>상영 지원 · {guestNames[route]}</span>}
              </div>
            ) : (
              <div className={s.premise}>같은 극장, 세 사람의 여름 · 결말 15가지</div>
            )}
            {previous && !ending && (
              <p key={turn} className={s.reply}>
                <b>{previousChoice}</b> {previous.response}
              </p>
            )}
            {keepsake && (
              <details className={s.token} key={"memory" + turn}>
                <summary>
                  {remembered ? "★ " : ""}
                  {partner.keepsake} · 숨은 쪽지
                </summary>
                <p>{backOfKeepsake[route][remembered ? 1 : 0]}</p>
              </details>
            )}
          </div>
        </div>
        <div className={s.script} aria-live="polite">
          {ending ? (
            <div data-ending={ending.id} className={s.ending}>
              <span>
                {partner.name}
                {route === 1 ? "와" : "과"}의 여름 · {save.album.length} / {endings.length * cast.length} 수집
              </span>
              <h3>{ending.title}</h3>
              {ending.note && <strong>{ending.note}</strong>}
              <p>{ending.story}</p>
              {!quiet && (
                <div className={s.summary}>
                  둘의 호흡 {ending.score}점 · 최고 {save.best}점
                </div>
              )}
              <button type="button" data-replay onClick={replay} className={s.replay}>
                첫날로 돌아가 동료 다시 고르기
              </button>
            </div>
          ) : (
            <>
              <div className={s.cue} key={turn}>
                {turn === 0 ? (
                  <>
                    <h3>누구와 함께 일할까요?</h3>
                    <p>
                      극장이 문을 닫기까지 두 달. 스물일곱의 여름, 마지막 영화제에 쓸 내 명찰 옆으로 세 장이
                      더 놓였다.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      {current?.cue ??
                        lateCue + "마지막 필름이 돌아가는 소리를 들었다. 이제 내 마음을 전할 시간이다."}
                    </p>
                    <span>{partner.name}</span>
                    <h3>
                      “
                      {current?.line ??
                        (remembered
                          ? "우리의 첫날을 그렇게 잘 기억해 줘서 고마워요. 내일은요?"
                          : "영화제가 끝나도 우리 계속 만날 수 있을까요?")}
                      ”
                    </h3>
                  </>
                )}
              </div>
              <div className={s.goal}>
                {canHelp && <b>새 선택 열림 · </b>}
                {nextGoal}
              </div>
              <div className={s.options}>
                {options.map((label, i) => (
                  <button
                    type="button"
                    key={i}
                    data-choice={i}
                    data-unlocked={canHelp && i === 3 ? "true" : undefined}
                    disabled={!ready}
                    onClick={() => {
                      setConfirm(false);
                      select(i);
                    }}
                  >
                    <b>{i === 3 && canHelp ? "★" : i + 1}</b>
                    <span>
                      {label}
                      {turn === 0 && <small>{cast[i].line}</small>}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      <details className={s.book} key={save.runs + "-" + turn}>
        <summary>
          필름첩 · 결말 {save.album.length}/15 · {save.runs}회 완주
        </summary>
        {memories.length > 0 && (
          <ol>
            {memories.map((r, i) => (
              <li key={i}>
                <b>
                  {days[i + 1]}　{r.label}
                </b>
                <p>{r.response}</p>
              </li>
            ))}
          </ol>
        )}
        {cast.map((p, i) => (
          <div key={p.name} className={s.collection}>
            <b>{p.name}</b>
            {endings.map((e, j) => (
              <p key={e.title}>
                {save.album.includes(i * endings.length + j) ? "✓ " + e.title : "◇ " + e.clue}
              </p>
            ))}
          </div>
        ))}
      </details>
      <div className={s.footer}>
        <span>{temporary ? "현재 화면에서만 유지" : "이 기기에 자동 저장"} · 가상 이야기</span>
        {turn > 0 &&
          !ending &&
          (confirm ? (
            <div>
              이 이야기를 지울까요? 모은 결말은 남아요.
              <button type="button" onClick={replay}>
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
