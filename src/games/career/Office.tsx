import styles from "./career.module.css";

// Original pixel cutaway. The lamp, chair, medals, stationery, and clothing
// change on promotion so the desk also acts as a record of this career.
export function Office({
  rank,
  year,
  stamina,
  perk,
}: {
  rank: number;
  year: number;
  stamina: number;
  perk: number;
}) {
  const late = stamina <= 2;
  const coat = ["#f5ddac", "#4eaea9", "#356a87", "#404993", "#554175", "#302c52"][rank];
  const sky = late ? "#796892" : ["#92cdd2", "#9cc8f2", "#ffb184"][year % 3];
  const ink = "#33283b";
  return (
    <svg
      viewBox="0 0 240 146"
      role="img"
      aria-label="책상에 앉은 모눈문구 직원과 승진 기념 장식"
      shapeRendering="crispEdges"
      className={styles.office}
    >
      <rect
        width="240"
        height="146"
        fill={["#f5c696", "#ffd584", "#b4deda", "#a9adbd", "#cbc6e4", "#e8b089"][rank]}
      />
      {Array.from({ length: 17 }, (_, i) => (
        <rect key={i} x={i * 15} width="2" height="146" fill="#e6ad88" />
      ))}
      <rect x="16" y="5" width="160" height="87" fill="#ae6b62" />
      <rect x="20" y="9" width="152" height="78" fill={sky} />
      <circle cx={late ? 49 : 139} cy={late ? 32 : 26} r="12" fill="#fff2b6" />
      <path d="M25 35h28v-4H42v-5H32v6h-7z M104 21h-26v-4h7v-3h12v4h7z" fill="#fff3cd" opacity=".6" />
      {[26, 16, 33, 23, 24, 36, 14, 30, 18, 27].map((height, i) => (
        <g key={i} transform={`translate(${21 + i * 15} ${84 - height - 2 * rank})`}>
          <rect width="15" height={height + 2 * rank} fill={i % 2 ? "#62678b" : "#968599"} />
          <path d="M3 0v-4h5v4" fill="#78607a" />
          {[3, 9].map((x) => (
            <path key={x} d={`M${x} 4h3v4h-3zM${x} 11h3v3h-3z`} fill={late ? "#ffcf74" : "#c1cadd"} />
          ))}
        </g>
      ))}
      <path d="M66 8h4v79h-4zM118 8h4v79h-4zM20 39h152v4H20z" fill="#a76255" />
      <path d="M16 8h160v6H16zM14 86h164v6H14z" fill="#874348" />
      <path d="M15 7h162v3H15zM14 84h164v3H14z" fill="#ffedb5" />
      {rank === 1 && (
        <g>
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              transform={`translate(${i * 14 + 9} 0)`}
              d="M0 0h14v22l-3 4H3l-3-4z"
              fill={i % 2 ? "#fff1c2" : "#dc4b46"}
            />
          ))}
          <rect x="12" y="52" width="40" height="31" fill="#85504d" />
          {[0, 1].map((row) =>
            [0, 1, 2, 3].map((j) => (
              <rect
                key={j}
                x={15 + 9 * j}
                y={54 + row * 15}
                width="7"
                height="12"
                fill={["#7bd3c6", "#f6994f", "#fff2bb", "#d87586"][j]}
              />
            )),
          )}
        </g>
      )}
      {rank === 2 && (
        <g>
          <path d="M25 21h46v52H25z" fill="#fff2d1" />
          <path d="M31 40h24v5H31zM31 49h16v3H31zM31 56h31v3H31z" fill="#428a94" />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${34 + i * 15} 79)`}>
              <path d="M0 0v-8h3v-12h6v12h3v8z" fill="#f6fbfa" />
              <path d="M2 -2v-5h2v-2h4v2h2v5z" fill={["#eb6252", "#42958c", "#886bb0"][i]} />
            </g>
          ))}
        </g>
      )}
      {rank === 3 && (
        <g>
          <path d="M18 10h156v43H18z" fill="#797897" />
          <path d="M20 45h155v12H20zM29 56h9v26h-9zM154 56h10v26h-10z" fill={ink} />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(${i * 31 + 24} 0)`}>
              <rect width="23" height="18" y="27" fill="#db8948" />
              <rect width="5" height="10" x="9" y="27" fill="#ffe1ad" />
              <circle cx="11" cy="51" r="4" fill="#b9b6bf" />
            </g>
          ))}
          <path d="M18 13h158" stroke="#ffcf65" strokeDasharray="8 4" strokeWidth="7" />
        </g>
      )}
      {rank >= 4 && (
        <g>
          <path d="M16 8h159v76H16z" fill="#565987" />
          <circle cx="60" cy="29" r="12" fill="#ffd795" />
          {[28, 35, 16, 25, 44, 32, 24, 47, 35].map((height, i) => (
            <g key={i} transform={`translate(${17 + 17 * i} ${84 - height})`}>
              <rect width="17" height={height} fill={i % 2 ? "#35365a" : "#412f50"} />
              <path d="M3 5h11M3 11h11M3 17h11" stroke="#edb975" strokeWidth="2" strokeDasharray="3 2" />
            </g>
          ))}
          {rank === 4 ? (
            <path
              className={styles.plane}
              d="M50 28h14l-6-8h4l10 8h8l3 2-4 2h-8l-10 8h-4l7-8H51l-3-7h3z"
              fill="#fff3cd"
            />
          ) : (
            <path
              d="M33 60l25-18 13 5 14-20 25 5 35-16M135 15l13-1-3 14"
              fill="none"
              stroke="#78efb7"
              strokeWidth="3"
            />
          )}
        </g>
      )}
      <path d="M185 12h45v40h-45z" fill={ink} />
      <path d="M187 14h41v36h-41z" fill="#fff1cb" />
      <path d="M188 15h39v8h-39z" fill="#e45f45" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${190 + 7 * i} 30)`}>
          <path d="M0 -5h6v10l-3 3-3-3z" fill={i < rank ? "#cb493c" : "#ead3af"} />
          <rect x="0" y="4" width="6" height="8" fill={i < rank ? "#d78128" : "#e7cba2"} />
          <rect x="1" y="5" width="4" height="5" fill={i < rank ? "#ffe36e" : "#f3dbb3"} />
        </g>
      ))}
      <path d="M0 98h240v30H0z" fill="#b26d59" />
      <path d="M184 97v-5h48v5z" fill={ink} />
      {[10, 15, 9, 17, 13].map((height, i) => (
        <rect
          key={i}
          x={186 + i * 9}
          y={92 - height - rank}
          width="8"
          height={height + rank}
          fill={["#d55346", "#4f788a", "#eb9d46", "#556574", "#6b9f89"][i]}
        />
      ))}
      <g transform="translate(18 90)">
        <path d="M0 0h20v18H0z" fill="#9f4c3e" />
        <path d="M-2 -4h24v6H-2z" fill="#ed8357" />
        <path d="M8 -4v-20H2v-7h6v5h2v9h6v-6h5v7h-4v4h-6v8z" fill="#386658" />
        {rank >= 1 && <path d="M8 -22v-16H2v-6h8v7h4v-5h7v5h-4v5h-6v10z" fill="#48946f" />}
        {rank >= 3 && <path d="M5 -42v-8H1v-6h6v3h3v-3h5v8h-3v6z" fill="#f25945" />}
      </g>
      {Array.from({ length: Math.min(3, rank) }, (_, i) => (
        <g key={i} transform={`translate(${[184, 51, 218][i]} ${[91, 73, 93][i]})`}>
          <g className={styles.worker}>
            <path d="M-11 0v-10h4v-5h14v5h4V0z" fill={["#ab4e62", "#579796", "#db8a3d"][i]} />
            <path d="M-10-18v-11h4v-3h12v3h4v11H7v4H-7v-4z" fill="#ffd3a6" />
            <path d="M-10-20v-11h4v-3H6v3h4v8H5v-4h-7v3h-5v4z" fill={["#513847", "#b06542", "#804d56"][i]} />
            <path d="M-5-23h2v3h-2zM3-23h2v3H3zM-2-18h4v1h-4z" fill={ink} />
            {i === 1 && <path d="M-13-27h24v-6h-4v-4H-7v4h-6z" fill="#eda445" />}
          </g>
        </g>
      ))}
      <path d="M82 112V70h8v-6h51v6h9v42z" fill={ink} />
      <path d="M86 112V72h6v-5h47v5h7v40z" fill={rank > 2 ? "#ac603e" : "#526780"} />
      <g className={styles.worker}>
        <path d="M88 111V87h6v-4h37v4h8v24z" fill={ink} />
        <path d="M92 110V90h7v-4h28v4h8v20z" fill={coat} />
        <path d="M103 85h20v5h-5v5h-3v3h-5v-3h-3v-5h-4z" fill="#fff8e1" />
        {rank >= 2 && <path d="M110 91h6v4h-1v4h1v7h-6v-7h1v-4h-1z" fill="#e05b3f" />}
        <path d="M92 78V56h4v-8h6v-4h23v4h5v7h5v23h-4v4h-7v4h-20v-4h-7v-4z" fill={ink} />
        <path d="M95 75V64h7v-6h8v3h15v4h6v11h-4v4h-6v3h-15v-3h-6v-5z" fill="#ffd3a6" />
        <path d="M101 50h8v-3h12v4h-11v2h-9z" fill="#6e4b4e" />
        <path d="M101 73h5v2h-5zM122 73h5v2h-5z" fill="#f49a85" />
        <path
          d={
            late
              ? "M104 69h5v2h-5zM118 69h5v2h-5zM110 77h6v-2h-6z"
              : "M105 66h3v5h-3zM119 66h3v5h-3zM110 74h6v2h-6z"
          }
          fill={ink}
        />
        {rank >= 3 && <path d="M101 65h10v7h-10zM116 65h10v7h-10zM111 68h5" fill="none" stroke="#5d4558" />}
        {rank === 5 && <path d="M123 90h4v4h-4z" fill="#ffd673" />}
      </g>
      <path d="M0 108h240v38H0z" fill="#854a43" />
      <path d="M0 109h240v13H0z" fill="#d48a59" />
      <path d="M0 123h240v3H0zM0 107h240v2H0z" fill={ink} />
      <g transform="translate(42 76)">
        <path d="M0 0h50v31H0zM22 30h5v7h-5zM13 36h25v3H13z" fill={ink} />
        <path d="M3 3h44v24H3z" fill="#527187" />
        <rect x="20" y="12" width="10" height="6" fill="#f5bb55" />
        <rect x="40" y="28" width="5" height="2" fill="#83ebc1" />
      </g>
      <path d="M92 112h42v6H92z" fill={ink} />
      <path d="M94 110h38v5H94z" fill="#f7d9a9" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={97 + i * 7} y="111" width="5" height="2" fill="#ac7165" />
      ))}
      <path d="M147 98h15v15h-15zM161 100h5v9h-5v-2h3v-5h-3z" fill="#faf3d6" />
      <path d="M150 100h9v2h-9z" fill="#90483e" />
      <path
        className={styles.steam}
        d="M149 94v-6h3v-4h-2v-4M157 95v-7h2v-4"
        fill="none"
        stroke="#fff3d3"
        strokeWidth="2"
      />
      {perk >= 0 && (
        <g transform="translate(179 107)">
          <rect width="29" height="11" fill={["#628bb3", "#cb5244", "#448977"][perk]} />
          <path d="M2 1h2v8H2zM9 3h14v2H9z" fill="#ffe9b1" />
        </g>
      )}
      <path d="M12 131h68v3H12zM160 131h68v3h-68z" fill="#ad6251" />
      <path d="M86 126h68v20H86z" fill={ink} />
      <text x="120" y="139" textAnchor="middle" fontSize="9" fontWeight="800" fill="#ffd484">
        모 눈 문 구
      </text>
      {rank === 5 && (
        <g className={styles.worker}>
          {Array.from({ length: 24 }, (_, i) => (
            <rect
              key={i}
              x={7 + i * 10}
              y={4 + ((i * 17) % 37)}
              width="4"
              height="6"
              fill={["#fee378", "#f8726c", "#53e7db"][i % 3]}
            />
          ))}
        </g>
      )}
    </svg>
  );
}
