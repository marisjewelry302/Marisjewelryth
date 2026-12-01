// Line illustrations for the Ring Style Finder. Drawn as inline SVG so they
// stay crisp, weigh almost nothing and follow the page colours: stones use the
// ink colour, metal uses the Maris gold (see .rg-icon rules in ring-guide.css).

const C = 32;

function ring(count, radius, startDeg = -90) {
  return Array.from({ length: count }, (_, index) => {
    const angle = ((startDeg + (360 / count) * index) * Math.PI) / 180;
    return [C + radius * Math.cos(angle), C + radius * Math.sin(angle)];
  });
}

function Dots({ points, r = 2.2, className = "rg-metal" }) {
  return points.map(([x, y], index) => <circle key={index} cx={x} cy={y} r={r} className={className} />);
}

function RoundStone({ cx = C, cy = C, r = 14 }) {
  const inner = r * 0.55;
  const facets = Array.from({ length: 8 }, (_, index) => {
    const angle = (index * 45 * Math.PI) / 180;
    return `${cx + inner * Math.cos(angle)},${cy + inner * Math.sin(angle)}`;
  }).join(" ");
  return (
    <g className="rg-stone">
      <circle cx={cx} cy={cy} r={r} />
      {r > 7 ? <polygon points={facets} className="rg-facet" /> : null}
    </g>
  );
}

const SHAPE_PATHS = {
  oval: <ellipse cx="32" cy="32" rx="14" ry="21" />,
  pear: <path d="M32 9 C40 21 47 29 47 38 A15 15 0 0 1 17 38 C17 29 24 21 32 9Z" />,
  emerald: <polygon points="23,10 41,10 46,15 46,49 41,54 23,54 18,49 18,15" />,
  princess: <rect x="15" y="15" width="34" height="34" />,
  cushion: <rect x="14" y="14" width="36" height="36" rx="11" />,
  marquise: <path d="M32 7 Q54 32 32 57 Q10 32 32 7Z" />,
  heart: <path d="M32 52 C14 40 10 30 12 22 C14 14 26 12 32 21 C38 12 50 14 52 22 C54 30 50 40 32 52Z" />
};

const SHAPE_FACETS = {
  oval: <ellipse cx="32" cy="32" rx="7.5" ry="12" />,
  pear: <path d="M32 20 C36 27 39 31 39 37 A7 7 0 0 1 25 37 C25 31 28 27 32 20Z" />,
  emerald: <><polygon points="25,16 39,16 41,18 41,46 39,48 25,48 23,46 23,18" /><line x1="18" y1="15" x2="23" y2="18" /><line x1="46" y1="15" x2="41" y2="18" /><line x1="18" y1="49" x2="23" y2="46" /><line x1="46" y1="49" x2="41" y2="46" /></>,
  princess: <><line x1="15" y1="15" x2="49" y2="49" /><line x1="49" y1="15" x2="15" y2="49" /><rect x="24" y="24" width="16" height="16" /></>,
  cushion: <rect x="23" y="23" width="18" height="18" rx="5" />,
  marquise: <path d="M32 19 Q41 32 32 45 Q23 32 32 19Z" />,
  heart: <path d="M32 42 C24 36 22 31 23 27 C24 23 29 22 32 26 C35 22 40 23 41 27 C42 31 40 36 32 42Z" />
};

function Shape({ name }) {
  if (name === "round") {
    return <RoundStone r={18} />;
  }
  return (
    <g className="rg-stone">
      {SHAPE_PATHS[name]}
      <g className="rg-facet">{SHAPE_FACETS[name]}</g>
    </g>
  );
}

function Band({ y = 32, half = 4 }) {
  return (
    <g className="rg-band">
      <line x1="4" y1={y - half} x2="60" y2={y - half} />
      <line x1="4" y1={y + half} x2="60" y2={y + half} />
    </g>
  );
}

function RowOfStones({ count = 4, r = 5.5, y = 32 }) {
  const gap = 56 / count;
  return Array.from({ length: count }, (_, index) => (
    <circle key={index} cx={4 + gap / 2 + gap * index} cy={y} r={r} className="rg-stone" />
  ));
}

function coverageDots(fromDeg, toDeg, count) {
  return Array.from({ length: count }, (_, index) => {
    const angle = ((fromDeg + ((toDeg - fromDeg) / (count - 1)) * index) * Math.PI) / 180;
    return [C + 20 * Math.cos(angle), C + 20 * Math.sin(angle)];
  });
}

const METAL_SWATCH = {
  "metal-white": "#e7eaec",
  "metal-yellow": "#e2c06a",
  "metal-rose": "#e9b3a2",
  "metal-platinum": "#c9ced2"
};

function Art({ name }) {
  if (name.startsWith("shape-")) {
    return <Shape name={name.slice(6)} />;
  }

  if (name.startsWith("metal-")) {
    return (
      <g>
        <circle cx="32" cy="34" r="20" fill="none" stroke={METAL_SWATCH[name]} strokeWidth="7" />
        <circle cx="32" cy="34" r="23.5" className="rg-outline" />
        <circle cx="32" cy="34" r="16.5" className="rg-outline" />
        <path d="M27 9 L32 4 L37 9 L32 15Z" className="rg-stone" />
      </g>
    );
  }

  switch (name) {
    case "type-solitaire":
      return (
        <g>
          <ellipse cx="32" cy="42" rx="20" ry="13" className="rg-band-shape" />
          <path d="M22 22 L42 22 L32 34Z M22 22 L26 16 L38 16 L42 22" className="rg-stone" />
        </g>
      );
    case "type-band":
      return (
        <g>
          <ellipse cx="32" cy="34" rx="22" ry="14" className="rg-band-shape" />
          <Dots points={[[14, 26], [20, 22.5], [26, 20.6], [32, 20], [38, 20.6], [44, 22.5], [50, 26]]} r={2.6} className="rg-stone-dot" />
        </g>
      );
    case "type-set":
      return (
        <g>
          <ellipse cx="32" cy="44" rx="20" ry="11" className="rg-band-shape" />
          <ellipse cx="32" cy="38" rx="20" ry="11" className="rg-band-shape" />
          <Dots points={[[18, 30.5], [25, 28], [39, 28], [46, 30.5]]} r={2} className="rg-stone-dot" />
          <path d="M24 20 L40 20 L32 30Z M24 20 L27 15 L37 15 L40 20" className="rg-stone" />
        </g>
      );
    case "style-solitaire":
      return <><RoundStone r={15} /><Dots points={ring(4, 15, -45)} r={2.4} /></>;
    case "style-halo":
      return <><RoundStone r={12} /><Dots points={ring(16, 18.5)} r={2.6} className="rg-stone-dot" /></>;
    case "style-hidden-halo":
      return (
        <g>
          <path d="M14 26 L50 26 L32 50Z M14 26 L21 17 L43 17 L50 26" className="rg-stone" />
          <Dots points={[[20, 32], [26, 33.5], [32, 34], [38, 33.5], [44, 32]]} r={2.2} className="rg-stone-dot" />
          <line x1="18" y1="38" x2="46" y2="38" className="rg-band" />
        </g>
      );
    case "style-three-stone":
      return <><RoundStone cx={14} r={8} /><RoundStone r={12} /><RoundStone cx={50} r={8} /></>;
    case "style-cluster":
      return (
        <>
          <RoundStone r={8} />
          {ring(6, 15.5).map(([x, y], index) => <RoundStone key={index} cx={x} cy={y} r={6.5} />)}
        </>
      );
    case "prong-four":
      return <><RoundStone r={16} /><Dots points={ring(4, 16, -45)} r={3} /></>;
    case "prong-six":
      return <><RoundStone r={16} /><Dots points={ring(6, 16)} r={2.7} /></>;
    case "prong-claw":
      return (
        <>
          <RoundStone r={16} />
          {ring(4, 17, -45).map(([x, y], index) => {
            const angle = -45 + 90 * index;
            return <ellipse key={index} cx={x} cy={y} rx="2" ry="5.5" className="rg-metal" transform={`rotate(${angle + 90} ${x} ${y})`} />;
          })}
        </>
      );
    case "prong-double":
      return <><RoundStone r={16} /><Dots points={[...ring(4, 16, -54), ...ring(4, 16, -36)]} r={2.3} /></>;
    case "prong-v":
      return (
        <g>
          <path d="M32 9 Q50 32 32 55 Q14 32 32 9Z" className="rg-stone" />
          <path d="M26 15 L32 5 L38 15" className="rg-metal-line" />
          <path d="M26 49 L32 59 L38 49" className="rg-metal-line" />
          <Dots points={[[42, 32], [22, 32]]} r={2.4} />
        </g>
      );
    case "prong-bezel":
      return <><circle cx="32" cy="32" r="18" className="rg-metal-ring" /><RoundStone r={14} /></>;
    case "shank-plain":
      return <><Band /><circle cx="32" cy="32" r="11" className="rg-stone-solid" /><RoundStone r={9} /></>;
    case "shank-pave":
      return (
        <>
          <Band />
          <Dots points={[6, 11, 16, 48, 53, 58].map((x) => [x, 32])} r={1.9} className="rg-stone-dot" />
          <RoundStone r={10} />
        </>
      );
    case "shank-split":
      return (
        <g>
          <g className="rg-band">
            <path d="M4 28 L14 28 Q20 28 22 22" /><path d="M4 36 L14 36 Q20 36 22 42" />
            <path d="M14 32 Q18 32 21 30" />
            <path d="M60 28 L50 28 Q44 28 42 22" /><path d="M60 36 L50 36 Q44 36 42 42" />
            <path d="M50 32 Q46 32 43 30" />
          </g>
          <RoundStone r={10} />
        </g>
      );
    case "shank-twist":
      return (
        <g>
          <g className="rg-band">
            <path d="M4 28 C10 36 14 36 20 28" /><path d="M4 36 C10 28 14 28 20 36" />
            <path d="M44 28 C50 36 54 36 60 28" /><path d="M44 36 C50 28 54 28 60 36" />
          </g>
          <RoundStone r={11} />
        </g>
      );
    case "shank-knife":
      return (
        <g>
          <Band />
          <line x1="4" y1="32" x2="60" y2="32" className="rg-facet-strong" />
          <circle cx="32" cy="32" r="11" className="rg-stone-solid" />
          <RoundStone r={10} />
        </g>
      );
    case "set-prong":
      return (
        <>
          <Band half={9} />
          <RowOfStones />
          <Dots points={[11, 25, 39, 53].flatMap((x) => [[x + 7, 25], [x + 7, 39]]).slice(0, 6)} r={1.9} />
        </>
      );
    case "set-channel":
      return (
        <>
          <rect x="4" y="21" width="56" height="4" className="rg-metal" />
          <rect x="4" y="39" width="56" height="4" className="rg-metal" />
          {[8, 22, 36, 50].map((x) => <rect key={x} x={x} y="26" width="12" height="12" className="rg-stone" />)}
        </>
      );
    case "set-pave":
      return (
        <>
          <Band half={12} />
          {[0, 1, 2].map((row) => (
            <RowOfStones key={row} count={9} r={2.5} y={25 + row * 7} />
          ))}
        </>
      );
    case "set-bar":
      return (
        <>
          <Band half={9} />
          <RowOfStones />
          {[18, 32, 46].map((x) => <rect key={x} x={x - 1.5} y="23" width="3" height="18" className="rg-metal" />)}
        </>
      );
    case "set-bezel":
      return (
        <>
          <Band half={9} />
          {[11, 25, 39, 53].map((x) => (
            <g key={x}>
              <circle cx={x} cy="32" r="6.5" className="rg-metal-ring" />
              <circle cx={x} cy="32" r="4.5" className="rg-stone" />
            </g>
          ))}
        </>
      );
    case "set-plain":
      return <rect x="4" y="24" width="56" height="16" rx="3" className="rg-metal-soft" />;
    case "cover-half":
      return <><circle cx="32" cy="32" r="20" className="rg-band-shape" /><Dots points={coverageDots(-180, 0, 9)} r={2.6} className="rg-stone-dot" /></>;
    case "cover-three-quarter":
      return <><circle cx="32" cy="32" r="20" className="rg-band-shape" /><Dots points={coverageDots(-225, 45, 13)} r={2.6} className="rg-stone-dot" /></>;
    case "cover-full":
      return <><circle cx="32" cy="32" r="20" className="rg-band-shape" /><Dots points={ring(18, 20)} r={2.6} className="rg-stone-dot" /></>;
    default:
      return (
        <g>
          <circle cx="32" cy="32" r="20" className="rg-outline rg-outline--dashed" />
          <path d="M26 26 a6 6 0 1 1 8 5.6 c-1.4 .6 -2 1.6 -2 3 v2" className="rg-question" />
          <circle cx="32" cy="42.5" r="1.8" className="rg-question-dot" />
        </g>
      );
  }
}

export default function RingGuideIcon({ name }) {
  return (
    <svg className="rg-icon" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <Art name={name} />
    </svg>
  );
}
