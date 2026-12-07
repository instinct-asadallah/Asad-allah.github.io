import { useEffect, useRef, useState } from "react";
import { motion as Motion, useMotionValue } from "framer-motion";
import { GlowOrb } from "./GlowOrb";
import ChatPanel from "./ChatPanel";
import { useLang } from "@/i18n/LanguageContext";

const STATES = [
  { id: null, label: "Idle" },
  { id: "thinking", label: "Thinking" },
  { id: "listening", label: "Listening" },
  { id: "talking", label: "Talking" },
];

/**
 * Floating AI orb with the chat assistant.
 * It looks toward the pointer or finger, trails the cursor around the page,
 * wakes up on hover, flashes and "talks" briefly on tap, and rests in the
 * bottom-right corner when nothing is happening. A small panel forces states.
 */
export default function FloatingOrb() {
  const initial = new URLSearchParams(window.location.search).get("orb");
  const forced = STATES.find((s) => s.id && s.id === initial);
  const [forceState, setForceState] = useState(forced ? forced.id : null);
  const [hover, setHover] = useState(false);
  const [burst, setBurst] = useState(false);
  const { lang } = useLang();
  const rtl = lang === "ar";
  const rtlRef = useRef(rtl);
  rtlRef.current = rtl;
  const [open, setOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false);   // the panel stays mounted once opened, so closing with X keeps the conversation until a refresh
  const [phase, setPhase] = useState(null);
  const openRef = useRef(false);
  const input = useRef({ lookX: 0, lookY: 0, tap: 0 });
  const box = useRef(null);
  const size = useRef(100);
  const home = useRef({ x: 0, y: 0 });
  const lastMove = useRef(0);
  
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const sx = x, sy = y;

  // The orb lives in its corner. It floats there (slow vertical bob, a smaller sideways sway), looks at the
  // pointer and leans a little toward it, but never leaves a small zone around its corner spot.
  useEffect(() => {
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const ZONE_X = 22, ZONE_Y = 28;                     // how far the pointer can pull it from its corner spot
    const pull = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
    let raf, t0 = performance.now();
    const setHome = () => {
      size.current = window.innerWidth < 768 ? 100 : 120;
      const s = size.current;
      home.current = { x: rtlRef.current ? ZONE_X + 4 : window.innerWidth - s - ZONE_X - 4, y: window.innerHeight - s - ZONE_Y - 4 };
    };
    const frame = (now) => {
      const t = (now - t0) / 1000;
      const bobY = Math.sin(t * 0.9) * 9;               // slow up and down
      const swayX = Math.sin(t * 0.55 + 1) * 4;         // sideways, smaller
      const idleLook = Date.now() - lastMove.current > 4000;
      const tx = idleLook ? 0 : pull.x, ty = idleLook ? 0 : pull.y;
      cur.x += (clamp(tx, -ZONE_X, ZONE_X) - cur.x) * 0.06;      // eased, so the lean is soft
      cur.y += (clamp(ty, -ZONE_Y, ZONE_Y) - cur.y) * 0.06;
      x.set(home.current.x + cur.x + swayX);
      y.set(home.current.y + cur.y + bobY);
      raf = requestAnimationFrame(frame);
    };
    setHome();
    x.set(home.current.x); y.set(home.current.y);
    const look = (cx, cy) => {
      const r = box.current && box.current.getBoundingClientRect();
      if (!r) return;
      const dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
      const m = Math.max(1, Math.hypot(dx, dy) / 140);
      input.current.lookX = Math.max(-1, Math.min(1, dx / 140 / Math.max(1, m)));
      input.current.lookY = Math.max(-1, Math.min(1, -dy / 140 / Math.max(1, m)));
      const cxHome = home.current.x + size.current / 2, cyHome = home.current.y + size.current / 2;
      pull.x = clamp((cx - cxHome) * 0.08, -ZONE_X, ZONE_X);
      pull.y = clamp((cy - cyHome) * 0.08, -ZONE_Y, ZONE_Y);
    };
    const onMove = (e) => {
      if (openRef.current) return;
      lastMove.current = Date.now();
      look(e.clientX, e.clientY);
    };
    const onDown = (e) => { lastMove.current = Date.now(); if (!openRef.current) look(e.clientX, e.clientY); };
    const idle = setInterval(() => {
      if (Date.now() - lastMove.current > 4000) { input.current.lookX = -0.4; input.current.lookY = 0.3; }
    }, 800);
    raf = requestAnimationFrame(frame);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("resize", setHome);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(idle);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", setHome);
    };
  }, [x, y, rtl]);

  const onTap = () => {
    input.current.tap = 1;
    setBurst(true);
    setTimeout(() => setBurst(false), 900);
    toggle(!open);
  };
  const toggle = (v) => {
    openRef.current = v;
    setOpen(v);
    if (v) setEverOpened(true);
    if (v) { input.current.lookX = -0.4; input.current.lookY = 0.3; }
  };

  const state = forceState || phase || (burst ? "talking" : hover ? "listening" : null);

  return (
    <>
      <Motion.div
        ref={box}
        role="button"
        aria-label="Open assistant chat"
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        onClick={onTap}
        style={{ x: sx, y: sy, touchAction: "manipulation" }}
        className="fixed top-0 left-0 z-[60] cursor-pointer w-[100px] h-[100px] md:w-[120px] md:h-[120px]"
      >
        <GlowOrb agentState={state} input={input} />
      </Motion.div>
      {(open || everOpened) && <ChatPanel open={open} onClose={() => toggle(false)} onPhase={setPhase} />}
      {typeof window !== "undefined" && new URLSearchParams(window.location.search).has("orbdebug") && <div
        dir="ltr"
        className={`fixed bottom-2 md:bottom-6 z-[60] ${rtl ? "right-2 md:right-6" : "left-2 md:left-6"} rounded-xl bg-white/95 border border-gray-200 shadow-lg p-2 flex gap-1 text-xs font-mono`}
      >
        {STATES.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setForceState(forceState === s.id ? null : s.id)}
            className={`px-2 py-1 rounded-md ${forceState === s.id && s.id ? "bg-[#111827] text-white" : "bg-gray-100 text-[#111827]"}`}
          >
            {s.label}
          </button>
        ))}
      </div>}
    </>
  );
}
