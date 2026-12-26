import { useId } from "react";
import { ages, type JourneyState } from "./journey";
import s from "./Game.module.css";

const coats = ["#ffaf37", "#6f6aab", "#df6756", "#53af96", "#5692be", "#cd785b", "#c491bf"];
function Passenger({ index, age, x }: { index: number; age: number; x: number }) {
  const scale = index ? 0.85 : age < 13 ? 0.73 : age < 18 ? 0.9 : 1;
  const hair =
    age > 64 ? "#cbd0ce" : age > 50 ? "#827975" : ["#38303d", "#613937", "#372d32", "#965743"][index % 4];
  return (
    <g
      transform={`translate(${x} 160) scale(${scale})`}
      stroke="#1d3640"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path d="M-9 0 V-21 H9 V0 H2 L0 -14 L-2 0Z" fill="#2c5262" />
      <path
        d="M-14 -23 Q-11 -37 0 -36 Q11 -37 15 -23 L11 -19 L9 -24 V-13 H-10 V-24 L-11 -19Z"
        fill={coats[index % coats.length]}
      />
      <path d="M-12 -45 Q-15 -57 0 -57 Q15 -57 13 -45 Q15 -31 0 -31 Q-15 -31 -12 -45Z" fill="#ffd1a4" />
      <path
        d="M-12 -39 Q-20 -58 -5 -59 Q2 -65 9 -58 Q18 -55 13 -41 L8 -51 L5 -47 L-1 -51 L-7 -47 L-9 -49Z"
        fill={hair}
      />
      <path d="M-5 -44 V-41 M5 -44 V-41 M-3 -38 Q0 -35 3 -38" fill="none" strokeLinecap="round" />
      {age > 50 && <path d="M-9 -45 H-2 V-40 H-9Z M2 -45 H9 V-40 H2Z M-2 -43 H2" fill="none" />}
      {!index && (
        <>
          <path d="M-15 -53 L-11 -62 Q0 -70 11 -62 L13 -53 H20 L18 -50 H-15Z" fill="#ea594a" />
          <path d="M-10 -31 L11 -17" stroke="#574334" strokeWidth="3" />
          <rect x="5" y="-22" width="11" height="12" rx="2" fill="#92573a" />
        </>
      )}
      {index % 3 === 1 && <path d="M-16 -50 Q0 -78 16 -50Z" fill="#ffd676" />}
    </g>
  );
}

export function Station({ state, place }: { state: JourneyState; place: string }) {
  const key = useId().replace(/[^a-z0-9]/gi, "");
  const step = Math.min(state.log.length, ages.length - 1);
  const age = ages[step];
  const dusk = step >= 9;
  const sea = state.town === 0 && [1, 2, 7, 8, 12].includes(step);
  const village = !step || (state.town === 1 && step < 3);
  const urban = !village && !sea;
  return (
    <svg viewBox="0 0 480 188" className={s.picture} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id={key} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor={dusk ? "#8384ba" : step < 4 ? "#5abac3" : "#5b9ec2"} />
          <stop offset=".63" stopColor={dusk ? "#ffb683" : "#fdf3c5"} />
        </linearGradient>
      </defs>
      <rect width="480" height="188" fill={`url(#${key})`} />
      <circle cx={dusk ? 120 : 367} cy={dusk ? 47 : 37} r="20" fill="#ffefa4" />
      {[16, 140, 285, 388].map((x, i) => (
        <path
          key={x}
          d={`M${x} ${32 + ((31 * i) % 33)} q9 -11 22 -8 q10 -17 31 -4 q10 -4 22 12Z`}
          fill="#fff3cf"
          opacity=".82"
        />
      ))}
      <path
        d="M0 98 L64 43 L109 69 L162 41 L218 73 L251 57 L312 95 L415 57 L480 76 V134H0Z"
        fill={dusk ? "#966687" : "#68a5a0"}
      />
      <path
        d="M0 99 L59 67 L135 94 L233 61 L326 101 L396 77 L479 102 V155H0Z"
        fill={dusk ? "#704f71" : "#448774"}
      />
      {urban &&
        Array.from({ length: 17 }, (_, i) => (
          <g key={i} transform={`translate(${i * 29} ${55 + ((i * 71) % 38)})`}>
            <rect width="28" height="74" fill={i % 2 ? "#568192" : "#e2b77f"} />
            {Array.from({ length: 8 }, (_, j) => (
              <rect
                key={j}
                x={5 + (j % 2) * 12}
                y={6 + Math.floor(j / 2) * 11}
                width="6"
                height="7"
                fill={dusk || i % 3 ? "#ffde90" : "#42637c"}
              />
            ))}
          </g>
        ))}
      {sea && (
        <>
          <rect y="89" width="480" height="55" fill="#43a7bf" />
          {Array.from({ length: 28 }, (_, i) => (
            <path
              key={i}
              d={`M${(i * 179) % 459} ${92 + ((23 * i) % 27)}h14`}
              stroke="#99e8dc"
              strokeWidth="2"
            />
          ))}
          <path d="M86 102 L91 58 H102 L108 102Z" fill="#fff6d2" />
          <path d="M89 79 H104 M91 62H102" stroke="#de4a49" strokeWidth="7" />
          <path d="M85 58H108L96 48Z" fill="#bd444b" />
        </>
      )}
      {village &&
        Array.from({ length: 6 }, (_, i) => (
          <g key={i} transform={`translate(${i * 84} ${83 - (i % 2) * 12})`}>
            <rect x="6" width="70" height="59" fill="#fbda94" />
            <path d="M0 4 L39 -19 L82 4Z" fill="#b85940" />
            <path d="M12 15H29V34H12ZM54 15H69V34H54Z" fill="#366577" />
          </g>
        ))}
      <path d="M52 12V119 M412 16V114 M0 17Q277 57 480 26" fill="none" stroke="#3b5061" strokeWidth="2" />
      <g className={s.train} key={step}>
        <rect x="-28" y="97" width="535" height="37" rx="6" fill="#fbf3d7" />
        <rect x="-28" y="123" width="535" height="8" fill={dusk ? "#e6583c" : "#148677"} />
        {Array.from({ length: 15 }, (_, i) => (
          <g key={i}>
            <rect
              x={4 + i * 33}
              y="103"
              width="27"
              height={i % 4 === 2 ? 30 : 15}
              rx="2"
              fill={i % 4 === 2 ? "#7c9aa2" : "#234556"}
            />
            <rect x={6 + i * 33} y="106" width="22" height="8" fill={dusk ? "#ffbd7e" : "#abd7da"} />
          </g>
        ))}
      </g>
      <rect y="133" width="480" height="55" fill="#efc98e" />
      <path d="M0 137 H480" stroke="#d5965c" strokeWidth="4" />
      <path d="M0 171 H480" stroke="#c66c33" strokeWidth="5" strokeDasharray="5 3" />
      <rect y="177" width="480" height="11" fill="#275562" />
      <path d="M185 129 V49 M299 129 V49" stroke="#334548" strokeWidth="5" />
      <rect x="146" y="18" width="189" height="43" rx="5" fill="#fff7e4" stroke="#244850" strokeWidth="4" />
      <text x="240" y="45" fontWeight="900" fontSize="17" textAnchor="middle" fill="#203f42">
        {place}
      </text>
      <path d="M150 54 H330" stroke="#ea6553" strokeWidth="4" />
      {state.owned && (
        <g transform="translate(319 68)">
          <rect width="95" height="69" fill="#fff0c0" stroke="#394c42" strokeWidth="2" />
          <path d="M-5 4H100L106 21H-11Z" fill="#dd5e42" />
          <path d="M0 11H98" stroke="#ffe7a4" strokeDasharray="9 8" strokeWidth="13" />
          <rect x="8" y="29" width="43" height="28" fill="#3d626b" />
          <rect x="59" y="29" width="26" height="40" fill="#956043" />
          <text x="30" y="47" textAnchor="middle" fill="#fff7dd" fontSize="12" fontWeight="900">
            영업 중
          </text>
        </g>
      )}
      {state.people.slice(-6).map((name, i) => (
        <Passenger
          key={name}
          x={240 + (i % 2 ? 1 : -1) * (43 + Math.floor(i / 2) * 37)}
          age={name === "제자 나루" ? 25 : age}
          index={i + 1}
        />
      ))}
      <Passenger x={240} age={age} index={0} />
    </svg>
  );
}
