import { useRef, useState } from "react";
import { useLang } from "@/i18n/LanguageContext";
import { motion, useScroll, useTransform, useMotionValueEvent } from "framer-motion";
// Custom vector visuals in the site's editorial style (ink / warm paper / yellow).
// Every diagram is drawn from the case's real, published content — no generic art.

const ink = "#111827";
const grey = "#9ca3af";
const yellow = "#FDE047";

const Arrow = ({ x1, y1, x2, y2, flip }) => (
  <g>
    <path d={`M${x1} ${y1} H ${x2}`} stroke={ink} strokeWidth="1.6" />
    <path d={flip ? `M${x1 + 8} ${y1 - 5} L ${x1} ${y1} L ${x1 + 8} ${y1 + 5}` : `M${x2 - 8} ${y2 - 5} L ${x2} ${y2} L ${x2 - 8} ${y2 + 5}`} fill="none" stroke={ink} strokeWidth="1.6" />
  </g>
);

// Decree 66: old system -> reverse engineering -> new system
export const MigrationDiagram = ({ labels }) => (
  <svg viewBox="0 0 640 170" className="w-full h-auto" role="img" aria-label={labels.join(" - ")}>
    <text x="70" y="34" textAnchor="middle" fontSize="11" fill={grey} fontFamily="monospace">01</text>
    <rect x="10" y="52" width="150" height="70" fill="none" stroke={grey} strokeWidth="1.2" strokeDasharray="5 4" />
    <text x="85" y="80" textAnchor="middle" fontSize="12" fill="#6b7280" fontFamily="monospace">{labels[0]}</text>
    <text x="85" y="100" textAnchor="middle" fontSize="10" fill={grey} fontFamily="monospace">{labels[1]}</text>
    <Arrow x1={168} y1={87} x2={228} y2={87} />
    <text x="290" y="34" textAnchor="middle" fontSize="11" fill={grey} fontFamily="monospace">02</text>
    <circle cx="290" cy="87" r="36" fill={yellow} opacity="0.3" />
    <circle cx="290" cy="87" r="36" fill="none" stroke={ink} strokeWidth="1.6" />
    <text x="290" y="83" textAnchor="middle" fontSize="11" fill={ink} fontFamily="monospace">{labels[2]}</text>
    <text x="290" y="99" textAnchor="middle" fontSize="11" fill={ink} fontFamily="monospace">{labels[3]}</text>
    <Arrow x1={334} y1={87} x2={394} y2={87} />
    <text x="500" y="34" textAnchor="middle" fontSize="11" fill={grey} fontFamily="monospace">03</text>
    <rect x="402" y="52" width="190" height="70" fill="none" stroke={ink} strokeWidth="2" />
    <rect x="402" y="52" width="190" height="12" fill={yellow} />
    <text x="497" y="88" textAnchor="middle" fontSize="12" fill={ink} fontFamily="monospace">{labels[4]}</text>
    <text x="497" y="106" textAnchor="middle" fontSize="10" fill={ink} fontFamily="monospace">{labels[5]}</text>
  </svg>
);

// WAFA kiosk: 12-step journey compressed to 4 stages x 3 steps
export const KioskDiagram = ({ labels }) => (
  <svg viewBox="0 0 640 130" className="w-full h-auto" role="img" aria-label={labels[4]}>
    {[0, 1, 2, 3].map((s) => (
      <g key={s}>
        <rect x={10 + s * 160} y="30" width="130" height="64" fill={s === 3 ? yellow : "none"} fillOpacity={s === 3 ? 0.85 : 1} stroke={ink} strokeWidth={s === 3 ? 2 : 1.2} />
        <text x={75 + s * 160} y="56" textAnchor="middle" fontSize="12" fill={ink} fontFamily="monospace" fontWeight={s === 3 ? "bold" : "normal"}>{labels[s]}</text>
        <text x={75 + s * 160} y="76" textAnchor="middle" fontSize="10" fill={s === 3 ? ink : grey} fontFamily="monospace">{`${s * 3 + 1}-${s * 3 + 3}`}</text>
        {s < 3 && <Arrow x1={142 + s * 160} y1={62} x2={166 + s * 160} y2={62} />}
      </g>
    ))}
    <text x="10" y="118" fontSize="10" fill={grey} fontFamily="monospace" letterSpacing="3">{labels[4]}</text>
  </svg>
);

// Backup POS: outage -> phone records -> sync back
export const SyncDiagram = ({ labels }) => (
  <svg viewBox="0 0 640 170" className="w-full h-auto" role="img" aria-label={labels.join(" - ")}>
    <rect x="10" y="24" width="150" height="60" fill="none" stroke={grey} strokeWidth="1.2" strokeDasharray="5 4" />
    <text x="85" y="50" textAnchor="middle" fontSize="12" fill="#6b7280" fontFamily="monospace">{labels[0]}</text>
    <text x="85" y="70" textAnchor="middle" fontSize="10" fill={grey} fontFamily="monospace">{labels[1]}</text>
    <Arrow x1={168} y1={54} x2={228} y2={54} />
    <rect x="236" y="14" width="110" height="80" fill="none" stroke={ink} strokeWidth="2" />
    <rect x="248" y="26" width="86" height="8" fill={yellow} />
    <rect x="248" y="42" width="86" height="6" fill={ink} opacity="0.25" />
    <rect x="248" y="56" width="86" height="6" fill={ink} opacity="0.25" />
    <rect x="248" y="70" width="86" height="6" fill={ink} opacity="0.25" />
    <text x="291" y="112" textAnchor="middle" fontSize="11" fill={ink} fontFamily="monospace">{labels[2]}</text>
    <path d="M346 54 H 420 Q 440 54 440 74 V 100" fill="none" stroke={ink} strokeWidth="1.6" />
    <path d="M434 94 L 440 104 L 446 94" fill="none" stroke={ink} strokeWidth="1.6" />
    <rect x="362" y="104" width="268" height="52" fill="none" stroke={ink} strokeWidth="2" />
    <rect x="362" y="104" width="268" height="10" fill={yellow} />
    <text x="496" y="136" textAnchor="middle" fontSize="12" fill={ink} fontFamily="monospace">{labels[3]}</text>
    <path d="M236 60 H 200 Q 180 60 180 80 V 130 H 354" fill="none" stroke={grey} strokeWidth="1.2" strokeDasharray="4 4" />
    <text x="250" y="150" fontSize="10" fill={grey} fontFamily="monospace">{labels[4]}</text>
  </svg>
);

// Bayvero: 26 clicks -> 14 clicks
export const ClicksDiagram = ({ labels }) => (
  <svg viewBox="0 0 640 130" className="w-full h-auto" role="img" aria-label="26 to 14">
    {Array.from({ length: 26 }).map((_, i) => (
      <circle key={i} cx={14 + (i % 13) * 22} cy={30 + Math.floor(i / 13) * 22} r="6" fill="none" stroke={grey} strokeWidth="1.4" />
    ))}
    <text x="14" y="96" fontSize="12" fill="#6b7280" fontFamily="monospace">{labels[0]}</text>
    <Arrow x1={320} y1={40} x2={390} y2={40} />
    {Array.from({ length: 14 }).map((_, i) => (
      <circle key={i} cx={410 + (i % 7) * 30} cy={26 + Math.floor(i / 7) * 30} r="9" fill={yellow} fillOpacity="0.5" stroke={ink} strokeWidth="1.6" />
    ))}
    <text x="410" y="96" fontSize="12" fill={ink} fontFamily="monospace" fontWeight="bold">{labels[1]}</text>
  </svg>
);

// Growth steps: analysis -> build -> launch -> growth (services / conceptual)
export const GrowthDiagram = ({ labels }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });
  const n = labels.length;
  const line = useTransform(scrollYProgress, [0.05, 0.95], [0, 1]);
  return (
    <div ref={ref} className="relative flex items-end gap-4 lg:gap-6 pt-6 pb-6">
      {labels.map((l, i) => {
        const last = i === n - 1;
        const start = (i / n) * 0.8;
        return (
          <GrowthStep key={l} i={i} last={last} label={l} p={scrollYProgress} start={start} />
        );
      })}
      <motion.span aria-hidden="true" style={{ scaleX: line, transformOrigin: "var(--o)" }} className="absolute start-0 end-0 bottom-[-14px] h-[6px] bg-gray-900 [--o:left] rtl:[--o:right]" />
    </div>
  );
};

const GrowthStep = ({ i, last, label, p, start }) => {
  const opacity = useTransform(p, [start, start + 0.14], [0, 1]);
  const y = useTransform(p, [start, start + 0.14], [60, 0]);
  const scale = useTransform(p, [start, start + 0.14], [0.9, 1]);
  return (
    <motion.div
      style={{ opacity, y, scale, minHeight: 120 + i * 48 }}
      className={`relative flex-1 flex flex-col justify-between border-2 border-gray-900 px-4 py-4 ${last ? "bg-yellow-300 shadow-[6px_6px_0_0_#111827]" : "bg-white"}`}
    >
      <span className="font-mono text-lg font-bold text-gray-700">{String(i + 1).padStart(2, "0")}</span>
      <span className="text-2xl lg:text-3xl font-extrabold text-gray-900 leading-tight">{label}</span>
    </motion.div>
  );
};

// Phone layout: real HTML steps with body-size text (the SVGs above are for md+ only).
// Each step: number + label (+ optional sub line). The last step is the highlighted one.
const stepsFor = (kind, l, stepsWord = "Steps") => {
  if (kind === "migration") return [{ t: l[0], s: l[1] }, { t: `${l[2]} ${l[3]}` }, { t: l[4], s: l[5], hl: true }];
  if (kind === "kiosk") return [0, 1, 2, 3].map((k) => ({ t: l[k], s: `${stepsWord} ${k * 3 + 1}-${k * 3 + 3}`, hl: k === 3 }));
  if (kind === "sync") return [{ t: l[0], s: l[1] }, { t: l[2] }, { t: l[3], s: l[4], hl: true }];
  return null;
};

// Scroll-driven active step: as the diagram scrolls through the screen the highlight
// moves step by step (done = muted with a check, active = yellow, upcoming = plain).
const useActiveStep = (n) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.78", "end 0.55"] });
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActive(Math.max(0, Math.min(n - 1, Math.floor(v * n))));
  });
  return [ref, active];
};

const MobileSteps = ({ kind, labels, caption }) => {
  const { lang } = useLang();
  const steps = kind === "growth" ? labels.map((t) => ({ t })) : stepsFor(kind, labels, lang === "ar" ? "الخطوات" : "Steps");
  const [ref, active] = useActiveStep(steps.length);
  const stairing = kind === "growth";
  return (
    <div ref={ref} className="flex flex-col gap-3">
      {steps.map((st, i) => {
        const on = i === active;
        const done = i < active;
        return (
          <div
            key={i}
            style={stairing ? { width: `${58 + (i * 42) / Math.max(1, steps.length - 1)}%` } : undefined}
            className={`flex items-baseline gap-4 px-4 py-4 border-2 transition-all duration-500 ease-out ${
              on ? "bg-yellow-300 border-gray-900 scale-[1.02] shadow-[4px_4px_0_0_#111827]" : done ? "bg-gray-50 border-gray-200" : "bg-white border-gray-300"
            }`}
          >
            <span className="font-mono text-[13px] font-bold text-gray-500 shrink-0 transition-colors duration-500">{done ? "✓" : String(i + 1).padStart(2, "0")}</span>
            <span className="min-w-0">
              <span className={`block text-[18px] leading-snug transition-colors duration-500 ${on ? "font-extrabold text-gray-900" : done ? "font-bold text-gray-400" : "font-bold text-gray-900"}`}>{st.t}</span>
              {st.s && <span className={`block text-[15px] leading-snug mt-1 transition-colors duration-500 ${on ? "text-gray-800" : "text-gray-500"}`}>{st.s}</span>}
            </span>
          </div>
        );
      })}
      {caption && <p className="font-mono text-[12px] font-bold uppercase tracking-[0.15em] text-gray-500 mt-1">{caption}</p>}
    </div>
  );
};

const MobileClicks = ({ labels }) => {
  const [ref, active] = useActiveStep(2);
  return (
    <div ref={ref} className="flex flex-col gap-3">
      <div className={`w-full px-4 py-4 border-2 text-[18px] font-bold transition-all duration-500 ${active === 0 ? "border-gray-900 bg-white text-gray-900" : "border-gray-200 bg-gray-50 text-gray-400"}`}>{labels[0]}</div>
      <div className={`w-[54%] px-4 py-4 border-2 text-[18px] transition-all duration-500 ${active === 1 ? "border-gray-900 bg-yellow-300 text-gray-900 font-extrabold shadow-[4px_4px_0_0_#111827]" : "border-gray-300 bg-white text-gray-900 font-bold"}`}>{labels[1]}</div>
    </div>
  );
};

const Diagram = ({ kind, labels }) => {
  const svg =
    kind === "migration" ? <MigrationDiagram labels={labels} /> :
    kind === "kiosk" ? <KioskDiagram labels={labels} /> :
    kind === "sync" ? <SyncDiagram labels={labels} /> :
    kind === "clicks" ? <ClicksDiagram labels={labels} /> :
    kind === "growth" ? <GrowthDiagram labels={labels} /> : null;
  if (!svg) return null;
  return (
    <>
      <div className="md:hidden">
        {kind === "clicks" ? <MobileClicks labels={labels} /> : <MobileSteps kind={kind} labels={labels} caption={kind === "kiosk" ? labels[4] : undefined} />}
      </div>
      <div className="hidden md:block">{svg}</div>
    </>
  );
};

export default Diagram;
