import { useId } from "react";
import styles from "./Game.module.css";

const hair = ["#322540", "#3b2c33", "#923e32"];
const jacket = ["#d45155", "#4b6e95", "#53705f"];

function Portrait({ n, smile, worried }: { n: number; smile: boolean; worried?: boolean }) {
  return (
    <g stroke="#32243f" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
      {n === 0 && (
        <path
          fill={hair[n]}
          d="M-32 -55 Q-57 -45 -53 8 Q-58 30 -70 38 Q-39 61 5 45 Q39 65 67 37 Q43 25 49 -12 L37 -53Z"
        />
      )}
      <path fill={jacket[n]} d="M-16 25 Q-40 31 -55 43 L-68 90 H68 L54 44 Q38 32 16 25Z" />
      <path fill="#ffdcbb" d="M-15 8 L-15 28 Q0 53 15 28 L15 7Z" />
      <path stroke="none" fill="#ecaa90" d="M-14 9 L-14 23 Q0 38 14 20 L14 9Z" />
      <path
        fill="#ffdebe"
        d="M-33 -22 Q-49 -28 -44 -11 Q-41 -4 -35 -5 C-24 17 -7 23 0 24 Q23 19 35 -5 Q43 -4 45 -15 Q46 -28 34 -22 L31 -51 L-28 -53Z"
      />
      <path stroke="none" fill="#f8b6a5" d="M-34 -21 Q0 -39 34 -23 L34 -50 L-32 -50Z" />
      {n === 0 ? (
        <>
          <path
            fill={hair[n]}
            d="M-38 -15 Q-53 -35 -41 -57 Q-30 -77 -5 -71 Q13 -81 30 -66 Q50 -55 47 -33 L36 -13 Q33 -39 12 -49 Q7 -36 -12 -34 L-6 -44 Q-22 -28 -34 -28 L-33 -12Z"
          />
          <path fill="none" stroke="#786081" strokeWidth="4" d="M-37 -49 Q-31 -61 -12 -62 M17 -60 L27 -55" />
          <path fill="none" stroke="#ffc96f" strokeWidth="3.4" d="M22 -37 L36 -48 M27 -33 L39 -42" />
          <path fill="#ffda89" d="M-39 -6 Q-47 6 -39 7 Q-31 6 -39 -6" />
        </>
      ) : n === 1 ? (
        <>
          <path
            fill={hair[n]}
            d="M-35 -13 Q-49 -36 -39 -54 L-47 -57 Q-32 -74 -14 -70 Q-3 -82 18 -72 L18 -79 Q38 -78 43 -57 Q52 -49 39 -10 L29 -31 L18 -39 L18 -30 Q-2 -30 -9 -42 L-15 -32 L-21 -36Z"
          />
          <path fill="#283044" d="M-44 -36 C-42 -93 43 -96 44 -36 L38 -35 Q21 -53 -8 -54 Q-27 -52 -44 -36Z" />
          <path fill="#49526c" d="M-45 -36 Q-21 -52 10 -51 Q38 -47 47 -35 Q20 -37 1 -36 Q-19 -28 -45 -36Z" />
          <path fill="none" stroke="#fff3c6" strokeWidth="3.7" d="M-5 -62 L0 -70 L6 -62" />
          <path fill="#343044" d="M-41 -25 Q-56 -28 -49 -6 L-41 -2Z M41 -25 Q56 -28 49 -6 L41 -2Z" />
        </>
      ) : (
        <>
          <path
            fill={hair[n]}
            d="M-36 -13 Q-57 -18 -46 -41 Q-54 -64 -28 -66 Q-16 -84 4 -72 Q30 -81 35 -61 Q54 -59 45 -34 Q51 -16 34 -10 L29 -37 Q18 -34 5 -44 Q0 -32 -16 -35 L-29 -31Z"
          />
          <path
            fill="none"
            stroke="#dc8760"
            strokeWidth="4"
            d="M-35 -49 Q-34 -60 -25 -58 M-19 -55 Q-13 -66 -4 -62 M15 -56 Q26 -60 31 -48"
          />
        </>
      )}
      {[-1, 1].map((d) => (
        <g key={d} transform={d === -1 ? "scale(-1 1)" : undefined}>
          <ellipse fill="#f1958a" opacity=".65" stroke="none" cx="23" cy="-2" rx="8" ry="4" />
          <path
            fill="none"
            stroke={hair[n]}
            strokeWidth="2.1"
            d={worried ? "M9 -28 Q16 -22 25 -24" : "M9 -24 Q16 -29 25 -25"}
          />
          <g className={styles.blink}>
            {smile ? (
              <path strokeWidth="3.5" fill="none" d="M10 -12 Q17 -22 24 -13" />
            ) : (
              <>
                <ellipse cx="16" cy="-14" rx="4.3" ry="6" fill={hair[n]} />
                <circle cx="15" cy="-16" r="1.6" fill="#fff5de" stroke="none" />
              </>
            )}
          </g>
          {n === 2 && <circle cx="17" cy="-14" r="13" fill="none" strokeWidth="2.1" />}
          <path fill="none" stroke="#201b37" opacity=".35" d="M43 51 L40 81" />
        </g>
      ))}
      {n === 2 && <path d="M-4 -16 H4" />}
      <path fill="none" stroke="#c37260" d="M-1 -10 L-3 -5 L0 -4" />
      <path
        d={worried ? "M-6 8 Q0 3 6 8" : smile ? "M-9 4 Q0 19 9 4Z" : "M-6 5 Q0 9 6 5"}
        fill={smile ? "#d45b65" : "none"}
      />
      {n === 0 ? (
        <>
          <path fill="#ffefd6" d="M-14 28 L0 38 L15 28 L25 86 H-24Z" />
          <path fill="none" strokeWidth="4" d="M-34 35 L-11 64 M34 35 L11 64" />
          <rect x="-24" y="56" width="48" height="31" rx="5" fill="#424058" />
          <path d="M-21 57 H21 V64 H-21Z" fill="#b5adc3" />
          <circle cy="72" r="13" fill="#9f94a6" />
          <circle cy="72" r="9" fill="#403c5c" />
          <circle cx="-3" cy="69" r="3" fill="#c4ddec" />
        </>
      ) : n === 1 ? (
        <>
          <path fill="#436286" d="M-20 24 Q0 45 23 23 L33 31 L14 46 L0 37 L-13 46 L-32 30Z" />
          <path fill="none" d="M0 38 V86 M20 59 H37 V79 H20Z" />
          <path fill="none" stroke="#ffbd73" strokeWidth="4" d="M-54 44 L-64 78 M54 44 L64 78" />
        </>
      ) : (
        <>
          <path fill="#fff7d7" d="M-17 23 L0 36 L17 23 L23 31 L12 48 L0 38 L-12 48 L-24 31Z" />
          <path fill="#f6b265" d="M-33 63 L-1 55 L5 84 L-27 92Z" />
          <path fill="#fff3d5" d="M-3 55 L-8 68 L-12 57Z" />
        </>
      )}
    </g>
  );
}

// Six cel drawings share a fixed eye line and become a single local Phaser atlas.
export function CastSheet() {
  return (
    <div hidden>
      <svg data-cast="" width="960" height="720" viewBox="0 0 480 360" xmlns="http://www.w3.org/2000/svg">
        {[0, 1, 2].flatMap((n) =>
          [0, 1].map((smile) => (
            <g
              key={n + ":" + smile}
              transform={"translate(" + (80 + n * 160) + " " + (85 + smile * 180) + ")"}
            >
              <Portrait n={n} smile={!!smile} />
            </g>
          )),
        )}
      </svg>
    </div>
  );
}

export function Film({
  route,
  turn,
  smile,
  worried,
  crew,
  place,
  background = false,
}: {
  route: number;
  turn: number;
  smile: boolean;
  worried: boolean;
  crew: boolean;
  place: string;
  background?: boolean;
}) {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  const night = turn === 2 || turn === 4 || turn >= 6;
  const sea = /포구|해변|옥상/.test(place);
  const indoor = /편집|영사|책방|세탁|빨래|빵집|휴게|보관실|분식/.test(place);
  return (
    <svg
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      data-backdrop={background ? "film" : undefined}
      width="960"
      height="600"
      viewBox="0 0 460 242"
      className={styles.film}
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor={night ? "#292c63" : "#958cca"} />
          <stop offset=".56" stopColor={night ? "#a0638c" : "#ffa78a"} />
          <stop offset="1" stopColor="#ffdd98" />
        </linearGradient>
      </defs>
      <rect width="460" height="242" fill={`url(#${id})`} />
      <circle cx="353" cy={night ? 48 : 82} r={night ? 20 : 33} fill="#ffefc5" />
      {night &&
        Array.from({ length: 30 }, (_, i) => (
          <circle key={i} cx={(i * 79) % 449} cy={(i * 299) % 95} r={i % 4 ? 1 : 1.7} fill="#fff2be" />
        ))}
      {[32, 9, 270, 353, 194].map((x, i) => (
        <path
          key={x}
          d={`M${x} ${69 + ((i * 37) % 45)} h${i * 7 + 43} q-8 -10 -25 -5 q-10 -12 -18 -2Z`}
          fill="#ffe6d5"
          opacity=".42"
        />
      ))}
      <path
        d="M0 147 Q63 91 132 126 Q194 84 228 120 Q267 114 289 127 Q381 75 460 139 V244 H0Z"
        fill="#6a5c8b"
      />
      {Array.from({ length: 18 }, (_, i) => (
        <g key={i} transform={`translate(${i * 27 - 10} ${143 - ((i * 81) % 53)})`}>
          <rect width="29" height="78" fill={i % 2 === 0 ? "#59507e" : "#706290"} />
          {Array.from({ length: 12 }, (_, j) => (
            <rect
              key={j}
              x={5 + (j % 3) * 7}
              y={6 + Math.floor(j / 3) * 10}
              width="4"
              height="6"
              fill={(i + j) % 5 ? "#433f67" : "#ffce94"}
            />
          ))}
        </g>
      ))}
      {sea ? (
        <>
          <rect y="156" width="460" height="86" fill="#51578a" />
          {Array.from({ length: 36 }, (_, j) => (
            <rect
              key={j}
              x={(j * 85) % 445}
              y={160 + ((j * 49) % 70)}
              width={(j % 5) * 5 + 9}
              height="2"
              fill={j % 2 ? "#feaf90" : "#b8a0de"}
            />
          ))}
          <path
            d="M0 200 H460 M0 212 H460 M91 244 V200 M349 244 V200"
            fill="none"
            stroke="#3e3556"
            strokeWidth="5"
          />
        </>
      ) : (
        <>
          <path d="M0 137 H146 V242 H0Z M340 105 H460 V242 H340Z" fill="#413959" />
          <path d="M0 163 H120 V223 H0Z M353 126 H460 V210 H353Z" fill="#ffb286" />
          <path stroke="#874661" strokeWidth="6" d="M30 164 V224 M95 164 V224 M395 123 V212 M446 123 V212" />
          <path fill="#433054" d="M0 117 H159 L153 159 H0Z M327 88 H460 V117 H327Z" />
          <rect
            x="19"
            y="114"
            width="119"
            height="37"
            rx="4"
            fill="#ffcb86"
            stroke="#e77469"
            strokeWidth="5"
          />
          <text
            x="78"
            y="140"
            fontSize="20"
            fontWeight="900"
            textAnchor="middle"
            letterSpacing="2"
            fill="#63334d"
          >
            {route === 2 && turn ? "골목책방" : "여름극장"}
          </text>
          <path fill="#412d50" d="M0 218 H460 V244 H0Z" />
        </>
      )}
      {indoor && (
        <>
          <path d="M0 0H94V242H0Z M368 0H460V242H368Z" fill="#322644" />
          {[0, 1].map((side) => (
            <g key={side} transform={`translate(${side * 376} 0)`}>
              {[0, 1, 2].map((row) => (
                <g key={row} transform={`translate(4 ${row * 58 + 42})`}>
                  <path d="M0 52H78" stroke="#cd8766" strokeWidth="6" />
                  {Array.from({ length: 8 }, (_, i) => (
                    <rect
                      key={i}
                      x={i * 9 + 3}
                      y={9 + ((i * 17) % 18)}
                      width="7"
                      height={41 - ((i * 17) % 18)}
                      fill={["#ffcd80", "#7e75bb", "#b05664", "#66919b"][(row + i + side) % 4]}
                    />
                  ))}
                </g>
              ))}
            </g>
          ))}
          <path d="M96 0V242 M365 0V242 M96 73H365" stroke="#422f49" strokeWidth="9" />
        </>
      )}
      {turn === 4 && (
        <>
          <path d="M56 62H404V203H56Z" fill="#fff5d4" stroke="#49385d" strokeWidth="9" />
          <path d="M60 191L155 106L209 148L249 120L400 186V198H60Z" fill="#ad8ab2" />
          <circle cx="336" cy="101" r="24" fill="#f2a87b" />
        </>
      )}
      <path fill="none" stroke="#332b54" strokeWidth="2" d="M-3 23 Q103 62 227 22 Q359 66 463 12" />
      {[15, 63, 115, 168, 214, 260, 311, 365, 421].map((x, i) => (
        <g key={x} transform={`translate(${x} ${[28, 38, 43, 39, 26, 32, 42, 40, 28][i]})`}>
          <rect width="2" height="10" fill="#4e3254" />
          <circle cy="12" cx="1" r="13" fill="#fff4ba" opacity=".16" />
          <circle cy="12" cx="1" r="5" fill="#ffedac" />
        </g>
      ))}
      {!background && crew && turn === 4 && (
        <g transform="translate(115 177) scale(.78)">
          <Portrait n={(route + 1) % 3} smile />
          <path d="M-43 -36Q-37 -88 0 -82Q40 -86 42 -36Z" fill="#a24065" stroke="#332646" strokeWidth="2" />
          <rect x="-44" y="-48" width="89" height="14" rx="4" fill="#cc6480" />
          <rect x="-26" y="-21" width="52" height="13" rx="6" fill="#372944" />
        </g>
      )}
      {background ? null : turn === 0 ? (
        [0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${118 + i * 112} ${i === 1 ? 161 : 174}) scale(.98)`}>
            <Portrait n={i} smile={i === 2} />
          </g>
        ))
      ) : (
        <g transform={`translate(${crew && turn === 4 ? 260 : 230} 149) scale(1.21)`}>
          <Portrait n={route} smile={smile && !worried} worried={worried} />
        </g>
      )}
      {!background && turn === 2 && route === 0 && (
        <g className={styles.rain} stroke="#e8efff" opacity=".6" strokeWidth="1.6">
          {Array.from({ length: 62 }, (_, i) => (
            <path key={i} d={`M${(i * 89) % 485} ${((i * 59) % 287) - 42}l-3 11`} />
          ))}
        </g>
      )}
    </svg>
  );
}
