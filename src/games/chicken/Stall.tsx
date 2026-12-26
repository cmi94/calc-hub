import { useId } from "react";
import ui from "./chicken.module.css";
import { recipes } from "./engine";

function Neighbor({ i }: { i: number }) {
  const hat = ["#52869b", "#e77939", "#644a81", "#70995d", "#ce5059", "#bf7e52"][i % 6];
  const face = ["#fac18c", "#ffd5a9", "#da9269"][i % 3];
  return (
    <g transform={`translate(${i * 21},${i % 2 ? 3 : 0})`}>
      <g className={ui.neighbor} style={{ animationDelay: -i * 0.37 + "s" }}>
        <path d="M3 37Q3 23 12 23Q24 23 23 37" fill={hat} stroke="#522736" strokeWidth="2" />
        <circle cx="12" cy="17" r="10" fill={face} stroke="#522736" strokeWidth="2" />
        <path d="M4 14L9 12L14 14L16 12L20 13V18L23 16Q24 5 10 7Q3 7 4 14Z" fill="#552d34" />
        <circle cx="7" cy="17" r="1.3" fill="#512637" />
        <circle cx="13" cy="17" r="1.3" fill="#512637" />
        <path d="M8 21Q10 23 12 21" stroke="#9d5441" fill="none" strokeWidth="1.5" />
        {i % 2 === 0 ? (
          <>
            <path d="M1 11Q1 2 12 2T23 11V13H1Z" fill={hat} stroke="#522736" strokeWidth="2" />
            <path d="M1 12H22" stroke="#ffdaa0" strokeWidth="2" />
          </>
        ) : (
          <path d="M2 14H9L10 19H4ZM11 14H18V19H12Z" fill="none" stroke="#522736" strokeWidth="1.4" />
        )}
      </g>
    </g>
  );
}

export default function Stall({
  level,
  busy,
  recipe,
  visitors,
  equipment,
}: {
  level: number;
  busy: boolean;
  recipe: number;
  visitors: number;
  equipment: number[];
}) {
  const sky = useId();
  const paint = ["#bc4337", "#267d72", "#754271"][level];
  const color = recipes[recipe].color;
  return (
    <svg
      className={ui.street}
      viewBox="0 0 400 147"
      role="img"
      aria-label={
        ["노을 지는 시장의 작은 포장마차", "깃발이 달린 골목 치킨집", "2층 간판과 유리창이 달린 역전 직영점"][
          level
        ]
      }
    >
      <defs>
        <linearGradient id={sky} x2="0" y2="1">
          <stop stopColor={["#d96857", "#6e698e", "#284379"][level]} />
          <stop offset=".78" stopColor={["#ffc378", "#fa9973", "#d97f94"][level]} />
        </linearGradient>
      </defs>
      <path fill={"url(#" + sky + ")"} d="M0 0H400V147H0Z" />
      <circle cx="316" cy="34" r="22" fill="#fff5ba" />
      {[0, 42, 75, 241, 295, 344, 383].map((x, i) => (
        <g key={x} transform={`translate(${x} ${[40, 54, 32, 68, 72, 58, 33][i]})`}>
          <path d="M0 0H48V85H0Z" fill={i % 2 ? "#ad6272" : "#994d60"} />
          <path d="M6 6H14V13H6ZM22 6H30V13H22ZM6 19H14V26H6ZM22 19H30V26H22Z" fill="#ffd687" />
        </g>
      ))}
      {level === 2 && (
        <g>
          <path d="M235 59H400V72H235Z" fill="#3a3857" />
          <g className={ui.train}>
            <path d="M260 59V38H384L400 48V59" fill="#feedb8" />
            <path d="M264 46H389" stroke="#495578" strokeWidth="8" strokeDasharray="10 4" />
            <path d="M260 55H398" stroke="#dd6648" strokeWidth="3" />
          </g>
          <path d="M237 62H400M309 62V105M383 62V105" stroke="#3c3856" strokeWidth="6" />
        </g>
      )}
      <path d="M0 96H400V146H0Z" fill="#9c5660" />
      <path d="M0 111H400V147H0Z" fill="#713649" />
      <path d="M0 116H400M267 134H400" stroke="#f4b373" strokeWidth="2" strokeDasharray="21 8" />
      <path d="M0 0Q200 89 400 10" stroke="#4b2b45" fill="none" strokeWidth="2" />
      {Array.from({ length: 12 }, (_, i) => (
        <circle
          key={i}
          cx={i * 35 + 8}
          cy={5 + 4 * (i / 11) * (1 - i / 11) * 40 + i * 0.55}
          r="3"
          fill="#ffef93"
        />
      ))}
      <g stroke="#61283a" strokeWidth="2.6" strokeLinejoin="round">
        {level > 0 && (
          <>
            <rect
              x="15"
              y={level === 2 ? 7 : 25}
              width={level === 2 ? 255 : 231}
              height={level === 2 ? 124 : 106}
              rx="5"
              fill={paint}
            />
            <path d="M22 58H244V121H22Z" fill="#ffcf73" />
            <path d="M28 67H59V116H28ZM204 67H236V116H204Z" fill="#815053" />
            <path d="M32 80L47 69M224 99L235 89" stroke="#ffc478" strokeWidth="5" />
            <path d="M246 67L267 30L273 52L254 56" fill="#ffe18a" />
          </>
        )}
        {level === 2 && <path d="M22 12H260V26H22Z" fill="#ffde86" />}
        <path d="M66 38H206V101H66Z" fill="#ffd076" />
        <path d="M77 48H194V96H77Z" fill="#ad5639" />
        <path d="M64 29H208L222 52H51Z" fill="#ffe9ad" />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${66 + 32 * i} 29h16l${-13 + i * 6} 23h-19Z`} stroke="none" fill={paint} />
        ))}
        <path d="M50 52H222V59H50Z" fill={paint} />
        <rect x="78" y="12" width="114" height="27" rx="6" fill="#fff0b4" />
        <text x="135" y="32" textAnchor="middle" fontSize="17" fontWeight="900" fill="#993a2c" stroke="none">
          달밤 치킨
        </text>
        <path
          d="M90 95Q86 83 94 70Q86 64 94 61Q100 57 105 64Q114 57 120 64L116 71Q124 78 119 94"
          fill="#fff7d9"
        />
        <path d="M99 67Q88 56 103 57Q110 49 114 59Q122 60 114 67Z" fill="#f4553c" />
        <path d="M109 78L122 81L109 86Z" fill="#ffac31" />
        <circle cx="104" cy="76" r="2" fill="#642d35" stroke="none" />
        <path d="M67 91H206V125H67Z" fill={paint} />
        <path d="M56 90H212V97H56Z" fill="#ffd382" />
        {level === 0 && [87, 184].map((x) => <circle key={x} cx={x} cy="126" r="9" fill="#35223a" />)}
        {equipment.includes(0) && <path d="M44 79H84L80 91H49Z" fill="#a3bac6" />}
        <path d="M130 80H187L182 91H136Z" fill="#f7d8a0" />
        {[143, 159, 174].map((x, i) => (
          <g key={x}>
            <circle cx={x} cy={80 - (i % 2) * 5} r="9" fill={color} />
            <path d={`M${x - 4} 77l4 -3`} stroke="#ffeaa1" strokeWidth="2" />
          </g>
        ))}
        {busy &&
          [142, 158, 175].map((x) => (
            <path key={x} className={ui.steam} d={`M${x} 67q-3 -4 0 -9t0 -8`} fill="none" stroke="#fff4bd" />
          ))}
        {equipment.includes(2) && <path d="M25 112H67V133H25ZM25 118H67M25 126H67" fill="#f7a74d" />}
        {equipment.includes(1) && <rect x="187" y="103" width="33" height="25" rx="4" fill="#a2e4c6" />}
      </g>
      <text x="136" y="116" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff7d4">
        {recipes[recipe].name}
      </text>
      <g transform="translate(214 97)">
        {Array.from({ length: Math.min(8, Math.ceil(visitors / 4)) }, (_, i) => (
          <Neighbor i={i} key={i} />
        ))}
      </g>
    </svg>
  );
}
