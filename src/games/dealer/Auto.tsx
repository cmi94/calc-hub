import { useId } from "react";
import { catalog } from "./engine";
import ui from "./dealer.module.css";

const roofs = [
  "M43 67 Q56 38 79 35 L132 35 Q144 36 160 62",
  "M40 66 L75 39 Q83 36 100 36 H127 Q141 37 171 63",
  "M34 66 L34 30 Q34 24 43 24 H142 Q151 24 169 61",
  "M32 67 L90 41 Q108 35 135 44 L165 63",
];
const glass = [
  "M56 59 L70 41 H96 V59 Z M101 41 H131 Q138 41 150 59 H101Z",
  "M57 59 L79 42 H99 V59Z M104 42 H129 Q138 43 159 59 H104Z",
  "M41 31 H71 V56 H41Z M77 31 H110 V56 H77Z M116 31 H141 L158 56 H116Z",
  "M67 60 L93 46 Q101 43 111 44 V60Z M116 44 Q129 44 153 60Z",
];

export default function Auto({ model, gleam = false }: { model: number; gleam?: boolean }) {
  const id = useId();
  const { paint, dark } = catalog[model];
  return (
    <svg className={ui.auto} viewBox="0 0 232 112" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fffce2" />
          <stop offset=".24" stopColor={paint} />
          <stop offset=".65" stopColor={paint} />
          <stop offset=".67" stopColor={dark} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <linearGradient id={id + "w"} x2=".6" y2="1">
          <stop stopColor="#345a8b" />
          <stop offset="1" stopColor="#14233c" />
        </linearGradient>
      </defs>
      <ellipse cx="115" cy="96" rx="102" ry="7" fill="#050e1b" opacity=".65" />
      <g stroke="#0a1b32" strokeWidth="3" strokeLinejoin="round">
        <path
          d={roofs[model] + " L194 66 Q206 67 209 77 L213 80 V90 H21 L16 86 V73 L21 64 Z"}
          fill={"url(#" + id + ")"}
        />
        <path d={glass[model]} fill={"url(#" + id + "w)"} strokeWidth="2" />
        <path
          d="M110 49L104 57 M125 48L117 57 M90 46L81 57"
          stroke="#8cb9d9"
          opacity=".42"
          strokeWidth="2.5"
        />
        <path d="M22 64H167M26 69H149M80 84H156" stroke="#fff6d6" opacity=".6" strokeWidth="2" />
        <path d="M100 63V85M158 65L155 81M81 70H90M108 70H116" strokeWidth="2" opacity=".65" />
        <path d="M151 61L155 56H164L162 63H154Z" fill={dark} strokeWidth="2" />
        {model === 3 && <path d="M32 65L25 54H14H47L54 58H35L42 64" fill={paint} strokeWidth="2" />}
        <path d="M187 69L205 71L209 78L193 77Z" fill="#fff8b5" strokeWidth="2" />
        <path d="M19 69H36L31 78H17Z" fill="#ff6159" strokeWidth="2" />
        <path d="M18 85H34 M199 85H212" stroke="#aac7d5" />
        {[57, 177].map((x) => (
          <g key={x}>
            <circle cx={x} cy="86" r="17" fill="#111b2d" />
            <circle cx={x} cy="86" r="10" fill="#768da4" stroke="#cadbed" />
            <path d={`M${x - 8} 81l16 10m-16 0l16-10m-8-4v18`} stroke="#c2d6de" strokeWidth="2" />
            <circle cx={x} cy="86" r="3.5" fill="#405470" strokeWidth="1" />
          </g>
        ))}
      </g>
      {gleam && (
        <path
          className={ui.flash}
          d="M157 15L160 26L171 29L160 32L157 43L154 32L143 29L154 26Z M188 26L190 33L197 35L190 37L188 44L186 37L179 35L186 33Z"
          fill="#ffed98"
        />
      )}
    </svg>
  );
}
