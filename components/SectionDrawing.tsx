/**
 * Section B-B, 1:50 — CAD-style building section for the render-to-reality
 * slider. Shows isolated footings, laterite walls, RCC slabs and the central
 * courtyard stack vent with cross-ventilation paths.
 *
 * Two drawings: a full 16:9 sheet for md+ (ground y=640), and a simplified
 * 4:3 sheet for phones with ~2.5x larger annotation type.
 */
const COLUMNS_X = [300, 690, 910, 1300];

const LEVELS = [
  { y: 130, label: "+8.40M VENT CROWN" },
  { y: 190, label: "+7.20M ROOF" },
  { y: 400, label: "+3.60M FIRST" },
  { y: 610, label: "+0.45M PLINTH" },
  { y: 790, label: "-1.50M FOUNDING" },
];

const range = (start: number, end: number, step: number) =>
  Array.from({ length: Math.floor((end - start) / step) + 1 }, (_, i) => start + i * step);

function DesktopSection({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden="true"
      className={`[&_*]:[vector-effect:non-scaling-stroke] ${className}`}
    >
      <defs>
        <pattern id="pm-wall-hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="9" strokeOpacity="0.55" />
        </pattern>
        <pattern id="pm-soil-hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
          <line x1="0" y1="0" x2="0" y2="14" strokeOpacity="0.25" />
        </pattern>
        <marker
          id="pm-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="14"
          markerHeight="14"
          markerUnits="userSpaceOnUse"
          orient="auto-start-reverse"
        >
          <path d="M0 1 L9 5 L0 9" fill="none" stroke="currentColor" strokeDasharray="none" />
        </marker>
      </defs>

      {/* Grid */}
      <g strokeOpacity="0.35" strokeDasharray="10 4 2 4">
        {COLUMNS_X.map((x) => (
          <line key={x} x1={x} y1={70} x2={x} y2={830} />
        ))}
      </g>
      {COLUMNS_X.map((x) => (
        <circle key={x} cx={x} cy={52} r={14} />
      ))}

      {/* Ground + soil */}
      <rect x={60} y={640} width={1480} height={190} fill="url(#pm-soil-hatch)" stroke="none" />
      <line x1={60} y1={640} x2={1540} y2={640} />

      {/* Isolated footings + PCC bed + pedestals */}
      {COLUMNS_X.map((x) => (
        <g key={x}>
          <rect x={x - 15} y={640} width={30} height={120} fill="var(--color-plaster)" />
          <path d={`M${x - 70} 790 L${x - 70} 772 L${x - 22} 760 L${x + 22} 760 L${x + 70} 772 L${x + 70} 790 Z`} fill="var(--color-plaster)" />
          <rect x={x - 80} y={790} width={160} height={10} />
        </g>
      ))}

      {/* Plinth beam */}
      <rect x={260} y={610} width={1080} height={30} />

      {/* Outer laterite walls, ground + first */}
      {[260, 1317].map((x) => (
        <g key={x}>
          <rect x={x} y={420} width={23} height={190} fill="url(#pm-wall-hatch)" />
          <rect x={x} y={210} width={23} height={190} fill="url(#pm-wall-hatch)" />
        </g>
      ))}

      {/* Window openings in outer walls (ventilation inlets) */}
      {[260, 1317].map((x) => (
        <g key={x}>
          <rect x={x} y={470} width={23} height={80} fill="var(--color-plaster)" />
          <line x1={x + 11.5} y1={470} x2={x + 11.5} y2={550} />
          <rect x={x} y={260} width={23} height={80} fill="var(--color-plaster)" />
          <line x1={x + 11.5} y1={260} x2={x + 11.5} y2={340} />
        </g>
      ))}

      {/* Courtyard RCC columns */}
      {[680, 900].map((x) => (
        <g key={x}>
          <rect x={x} y={420} width={20} height={190} />
          <rect x={x} y={210} width={20} height={190} />
          <rect x={x} y={145} width={20} height={45} />
        </g>
      ))}

      {/* First floor slabs (courtyard left open) */}
      <rect x={260} y={400} width={440} height={20} />
      <rect x={900} y={400} width={440} height={20} />

      {/* Roof slab with overhangs */}
      <rect x={210} y={190} width={490} height={20} />
      <rect x={900} y={190} width={490} height={20} />

      {/* Raised courtyard roof + clerestory louvres */}
      <rect x={650} y={130} width={300} height={15} />
      <g strokeOpacity="0.6">
        {range(712, 888, 16).map((x) => (
          <line key={x} x1={x} y1={150} x2={x - 8} y2={186} />
        ))}
      </g>

      {/* Parapet + drip */}
      <line x1={210} y1={190} x2={210} y2={176} />
      <line x1={1390} y1={190} x2={1390} y2={176} />

      {/* Cross ventilation → stack exhaust */}
      <g strokeDasharray="6 5" strokeOpacity="0.8" markerEnd="url(#pm-arrow)">
        <path d="M110 510 L640 510 Q800 510 800 380 L800 80" />
        <path d="M1490 510 L960 510 Q820 510 812 420" />
        <path d="M110 300 L640 300 Q760 300 790 230" />
        <path d="M1490 300 L960 300 Q840 300 812 230" />
      </g>

      {/* Sun angle */}
      <g strokeOpacity="0.5" strokeDasharray="2 6">
        <line x1={1560} y1={60} x2={1390} y2={190} />
        <line x1={1560} y1={120} x2={1340} y2={260} />
      </g>

      {/* Level markers */}
      {LEVELS.map(({ y }) => (
        <g key={y}>
          <line x1={60} y1={y} x2={250} y2={y} strokeOpacity="0.4" strokeDasharray="4 3" />
          <path d={`M${230} ${y - 9} L${242} ${y - 9} L${236} ${y} Z`} />
        </g>
      ))}

      {/* Annotations */}
      <g fill="currentColor" stroke="none" fontSize="13" letterSpacing="1" className="font-mono uppercase">
        {COLUMNS_X.map((x, i) => (
          <text key={x} x={x} y={56} textAnchor="middle" fontSize="11">
            {["A", "B", "C", "D"][i]}
          </text>
        ))}
        {LEVELS.map(({ y, label }) => (
          <text key={y} x={60} y={y - 6} fontSize="12">
            {label}
          </text>
        ))}

        <text x={820} y={92}>Stack-effect vent</text>
        <text x={330} y={496}>Cross ventilation</text>
        <text x={1360} y={110} textAnchor="end" fillOpacity="0.7">Summer sun 82°</text>
        <text x={1000} y={240}>RCC slab 150 mm</text>
        <text x={1000} y={590}>Laterite 230 mm</text>
        <text x={1000} y={720}>Isolated footing</text>
        <text x={1000} y={740} fillOpacity="0.7">SBC 220 kN/m²</text>

        <text x={1540} y={860} textAnchor="end">Section B-B</text>
        <text x={1540} y={880} textAnchor="end" fillOpacity="0.7">Scale 1:50</text>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile sheet — 420×315 (4:3), ground y=215, 1M ≈ 17.5 units.        */
/* Key notes sit in the left half so they read at the default 50% split. */
/* ------------------------------------------------------------------ */

const M_COLUMNS_X = [154, 253, 287, 386];
const M_LEVELS = [
  { y: 68, label: "+8.40 VENT" },
  { y: 89, label: "+7.20 ROOF" },
  { y: 152, label: "+3.60 FIRST" },
  { y: 207, label: "+0.45 PLINTH" },
  { y: 246, label: "-1.50 FOUND." },
];

function MobileSection({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 315"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden="true"
      className={`[&_*]:[vector-effect:non-scaling-stroke] ${className}`}
    >
      <defs>
        <pattern id="pm-m-wall" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="5" strokeOpacity="0.55" />
        </pattern>
        <pattern id="pm-m-soil" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
          <line x1="0" y1="0" x2="0" y2="8" strokeOpacity="0.25" />
        </pattern>
        <marker
          id="pm-m-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="8"
          markerHeight="8"
          markerUnits="userSpaceOnUse"
          orient="auto-start-reverse"
        >
          <path d="M0 1 L9 5 L0 9" fill="none" stroke="currentColor" strokeDasharray="none" />
        </marker>
      </defs>

      {/* Grid */}
      <g strokeOpacity="0.35" strokeDasharray="6 3 1.5 3">
        {M_COLUMNS_X.map((x) => (
          <line key={x} x1={x} y1={48} x2={x} y2={252} />
        ))}
      </g>
      {M_COLUMNS_X.map((x) => (
        <circle key={x} cx={x} cy={36} r={10} />
      ))}

      {/* Ground + soil */}
      <rect x={0} y={215} width={420} height={42} fill="url(#pm-m-soil)" stroke="none" />
      <line x1={0} y1={215} x2={420} y2={215} />

      {/* Footings */}
      {M_COLUMNS_X.map((x) => (
        <g key={x}>
          <rect x={x - 3} y={215} width={6} height={24} fill="var(--color-plaster)" />
          <path d={`M${x - 15} 247 L${x - 15} 242 L${x - 5} 238 L${x + 5} 238 L${x + 15} 242 L${x + 15} 247 Z`} fill="var(--color-plaster)" />
          <rect x={x - 17} y={247} width={34} height={3} />
        </g>
      ))}

      {/* Plinth beam */}
      <rect x={150} y={207} width={240} height={8} />

      {/* Laterite walls with window openings */}
      {[150, 382].map((x) => (
        <g key={x}>
          <rect x={x} y={94} width={8} height={113} fill="url(#pm-m-wall)" />
          <rect x={x} y={108} width={8} height={28} fill="var(--color-plaster)" />
          <line x1={x + 4} y1={108} x2={x + 4} y2={136} />
          <rect x={x} y={168} width={8} height={28} fill="var(--color-plaster)" />
          <line x1={x + 4} y1={168} x2={x + 4} y2={196} />
        </g>
      ))}

      {/* Courtyard columns */}
      {[250, 284].map((x) => (
        <g key={x}>
          <rect x={x} y={94} width={6} height={113} />
          <rect x={x} y={73} width={6} height={16} />
        </g>
      ))}

      {/* Slabs */}
      <rect x={150} y={152} width={106} height={5} />
      <rect x={284} y={152} width={106} height={5} />
      <rect x={140} y={89} width={116} height={5} />
      <rect x={284} y={89} width={116} height={5} />
      <rect x={238} y={68} width={64} height={5} />
      <g strokeOpacity="0.6">
        {[262, 268, 274, 280].map((x) => (
          <line key={x} x1={x} y1={75} x2={x - 4} y2={87} />
        ))}
      </g>

      {/* Airflow */}
      <g strokeDasharray="4 3" strokeOpacity="0.85" markerEnd="url(#pm-m-arrow)">
        <path d="M110 186 L235 186 Q270 186 270 150 L270 50" />
        <path d="M418 186 L305 186 Q276 186 274 160" />
      </g>

      {/* Level markers */}
      {M_LEVELS.map(({ y }) => (
        <g key={y}>
          <line x1={6} y1={y} x2={140} y2={y} strokeOpacity="0.4" strokeDasharray="3 2" />
          <path d={`M${128} ${y - 6} L${136} ${y - 6} L${132} ${y} Z`} />
        </g>
      ))}

      {/* Annotations — 13–15 unit mono, ≈11–13px on a 358px frame */}
      <g fill="currentColor" stroke="none" fontSize="13" letterSpacing="0.5" className="font-mono uppercase">
        {M_COLUMNS_X.map((x, i) => (
          <text key={x} x={x} y={40.5} textAnchor="middle" fontSize="12">
            {["A", "B", "C", "D"][i]}
          </text>
        ))}
        {M_LEVELS.map(({ y, label }) => (
          <text key={y} x={6} y={y - 4}>
            {label}
          </text>
        ))}

        <text x={164} y={118} fontSize="14">Laterite</text>
        <text x={164} y={134} fontSize="14" fillOpacity="0.7">230 mm</text>
        <text x={164} y={178} fontSize="14">Cross vent</text>
        <text x={296} y={118} fontSize="14">RCC slab</text>
        <text x={296} y={134} fontSize="14" fillOpacity="0.7">150 mm</text>
        <text x={306} y={62} fontSize="14">Stack vent</text>
        <text x={150} y={270}>Footing · SBC 220 kN/m²</text>
        <text x={414} y={300} textAnchor="end" fontSize="15">B-B · 1:50</text>
      </g>
    </svg>
  );
}

export default function SectionDrawing() {
  return (
    <>
      <MobileSection className="absolute inset-0 h-full w-full md:hidden" />
      <DesktopSection className="absolute inset-0 hidden h-full w-full p-8 md:block" />
    </>
  );
}
