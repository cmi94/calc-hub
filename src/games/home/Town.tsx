import type { HomeState } from "./engine";
import css from "./home.module.css";

function Spruce({ x, y, leaf }: { x: number; y: number; leaf: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-2 0v-21h4V0z" fill="#80634f" />
      <path d="M-14-13l8-14h-5L0-49l11 22H6l8 14z" fill={leaf} />
      <path d="M0-49v36h14L6-27h5z" fill="#233b52" opacity=".18" />
    </g>
  );
}
function Townhouse({ id, x, level, lit }: { id: number; x: number; level: number; lit: boolean }) {
  const h = [46, 65, 86][id],
    roof = ["#bc573d", "#226a68", "#4e547f"][id];
  return (
    <g transform={`translate(${x},137)`}>
      <path d="M-4 0h76l24 7H8z" fill="#17465c" opacity=".24" />
      <rect width="68" height={h} y={-h} fill={["#ffe1a6", "#ffefd1", "#c8e2e2"][id]} />
      <path d={`M68 0v-${h}l12 -8v${h}l-12 8`} fill={["#d18a61", "#df997b", "#82a4b8"][id]} />
      {id === 0 ? (
        <>
          <path d="M0-46l35-26 33 26z" fill="#ffedc2" />
          <path d="M35-72l12-7 38 26-13 9z" fill="#843e36" />
          <path d="M-5-43l40-31 38 30" stroke={roof} strokeWidth="6" strokeLinejoin="round" fill="none" />
          <circle cx="35" cy="-53" r="5" fill="#678c99" />
        </>
      ) : (
        <>
          <path d={`M-3 -${h}h73l12-9H9z`} fill={roof} />
          <rect x="-3" width="73" height="6" y={-h} fill={roof} />
          {id === 2 && <path d="M22-90v-7h25v7M29-97v-13" fill="#515579" stroke="#515579" strokeWidth="2" />}
        </>
      )}
      {Array.from({ length: id + 1 }, (_, row) =>
        [7, 27, 47].map((sx, col) => (
          <g key={row + "-" + col} transform={`translate(${sx} ${-h + 11 + row * 20})`}>
            <rect width="14" height="13" fill="#fff9de" />
            <path d="M1 1h5v10H1zM8 1h5v10H8z" fill={lit ? "#ffa33f" : "#64929f"} />
            <rect x="-1" y="12" width="16" height="2" fill={roof} />
          </g>
        )),
      )}
      <rect x="27" y="-18" width="14" height="18" fill={roof} />
      <circle cx="38" cy="-8" r="1" fill="#ffd160" />
      {lit && (
        <g transform={`translate(34 ${-h - (id ? 17 : 35)})`}>
          <circle cy="-7" r="10" fill="#fff9df" stroke="#183f4a" strokeWidth="1.8" />
          <path d="M-5-7l4 4 6-8" fill="none" stroke="#2c816b" strokeWidth="3" />
        </g>
      )}
      {level >= 1 && (
        <g transform="translate(6 -17)">
          <path d="M0 1h17v14H0z" fill="#a66245" />
          <path d="M2 3h13v9H2z" fill="#ffcf6c" />
          <path d="M5 6h8v5h-2V8H8v3H5z" fill="#304a51" />
        </g>
      )}
      {level >= 2 && (
        <g transform={`translate(43 ${-h - 3})`}>
          {[0, 8, 16].map((i) => (
            <g key={i}>
              <circle cx={i} cy="-5" r="6" fill={i === 8 ? "#81bb57" : "#328367"} />
              <circle cx={i - 2} cy="-7" r="1.8" fill="#fff891" />
            </g>
          ))}
          <path d="M-6-3h28v6h-28z" fill="#ce7151" />
        </g>
      )}
      {level === 3 && (
        <g transform="translate(45 -18)">
          <path d="M2 0h17v18H2z" fill="#a04e42" />
          <path d="M4 2h13v11H4z" fill="#ffdd86" />
          {[0, 4, 8].map((i) => (
            <rect
              key={i}
              x={5 + i}
              y="6"
              width="3"
              height="6"
              fill={["#b86346", "#508389", "#8c7496"][i / 4]}
            />
          ))}
          <path d="M-2 4h26l-4-7H1z" fill="#dd5c46" />
          <path d="M4 4h4l1-7H5zM16 4h4l-2-7h-4z" fill="#ffe8aa" />
        </g>
      )}
    </g>
  );
}

export function Town({ s, selected }: { s: HomeState; selected: number }) {
  const q = Math.min(11, s.q) % 4,
    house = s.apt?.index ?? selected;
  const leaf = ["#47987e", "#2d8072", "#cf7647", "#87acb5"][q];
  const place = s.apt?.index ?? -1;
  const level = s.apt?.level ?? 0;
  return (
    <svg
      viewBox="0 0 336 176"
      aria-label={s.apt ? "이사한 동네와 집에 꾸민 공간" : "언덕과 공원, 역을 잇는 세 동네"}
      role="img"
      className={css.town}
    >
      <rect width="336" height="176" fill={["#a9e0df", "#88cee9", "#ffd8af", "#bad4eb"][q]} />
      <circle cx="265" cy="32" r="19" fill="#fff0ab" />
      <g className={css.clouds} fill="#fff9df">
        <path d="M52 26a10 10 0 0 1 10-8 14 14 0 0 1 27 2 8 8 0 0 1 8 6z" />
        <path d="M161 45a9 9 0 0 1 11-8 14 14 0 0 1 26 3 7 7 0 0 1 8 5z" />
      </g>
      <path d="M0 76Q49 39 105 68T238 63Q297 43 336 62V135H0Z" fill="#79abb0" />
      <path d="M0 99Q60 68 118 88T264 75Q303 62 336 80V140H0Z" fill={leaf} />
      {place === 2 && (
        <g fill="#6d949f">
          {[22, 64, 258, 287, 307].map((x, i) => (
            <g key={x}>
              <rect x={x} y={39 + i * 6} width="26" height="60" />
              <path
                d={`M${x + 4} ${47 + i * 6}h18m-18 7h18m-18 7h18`}
                stroke="#cee6e7"
                strokeWidth="3"
                strokeDasharray="4 3"
              />
            </g>
          ))}
        </g>
      )}
      <path d="M0 111Q116 85 214 106T336 96V176H0Z" fill={["#b8d886", "#96c876", "#ddba79", "#f7f0e5"][q]} />
      {place === 1 && <ellipse cx="253" cy="128" rx="68" ry="20" fill="#77bdce" />}
      {place === 0 && <path d="M0 147L65 105l68 42h-15l-54-30-44 30z" fill="#f5d9a3" />}
      {(place < 0 ? [11, 113, 220, 325] : [10, 40, 68, 99, 233, 271, 308, 331]).map((x, i) => (
        <Spruce key={x} x={x} y={118 + (i % 3) * 8} leaf={leaf} />
      ))}
      {place < 0 ? (
        [0, 1, 2].map((i) => <Townhouse key={i} id={i} x={21 + 106 * i} level={0} lit={i === selected} />)
      ) : (
        <g transform="translate(120 -26) scale(1.2)">
          <Townhouse id={house} x={0} level={level} lit />
        </g>
      )}
      <path d="M0 148h336v18H0z" fill="#839292" />
      <path d="M0 146h336m-336 21h336" stroke="#f4dbaf" strokeWidth="3" />
      <path d="M0 157h336" stroke="#fff8dd" strokeDasharray="12 7" strokeWidth="2" />
      <g className={css.bus}>
        <rect x="26" y="138" width="40" height="18" rx="3" fill="#f09847" />
        <path d="M29 141h31v8H29zM62 141h4v8h-4z" fill="#39576c" />
        <path d="M38 141v8m10-8v8" stroke="#f09847" strokeWidth="2" />
        <circle cx="34" cy="156" r="4" fill="#25424b" />
        <circle cx="57" cy="156" r="4" fill="#25424b" />
      </g>
      {place >= 0 &&
        Array.from({ length: 1 + level * 2 + s.meetings }, (_, i) => (
          <g key={i} transform={`translate(${i % 2 ? 210 + i * 8 : 106 - i * 8} 144)`}>
            <path d="M-3 0v-9h6v9z" fill={["#dc5e3e", "#376c89", "#716098"][i % 3]} />
            <circle cy="-11" r="4" fill="#ffe3ad" />
            <path d="M-4-11v-3q4-5 8 0v3z" fill="#684034" />
          </g>
        ))}
      <g
        key={s.friendship}
        className={css.catSprite}
        transform={`translate(${s.friendship === 6 ? 162 : 292 - s.friendship * 15} ${s.friendship === 6 ? 137 : 146})`}
      >
        <path d="M4-4Q16-2 15-12" stroke="#ce6d26" strokeWidth="4" strokeLinecap="round" fill="none" />
        <ellipse cy="-5" rx="7" ry="6" fill="#d97833" />
        <path d="M-8-11v-9l5 4h5l5-4v9a7.5 5 0 0 1-15 0" fill="#ffad4e" stroke="#773a21" strokeWidth=".8" />
        <ellipse cy="-9" rx="4" ry="2" fill="#fff0c9" />
        <path d="M-5-12h3m3 0h3" stroke="#563835" strokeWidth="1.4" />
        {s.friendship >= 3 && <path d="M-5 -5h10" stroke="#df3055" strokeWidth="2" />}
        {s.visited === s.q && <path d="M0-22l-5-5v-4h4l1 2 1-2h4v4z" fill="#d9294b" />}
      </g>
    </svg>
  );
}
