import { viewToPath } from "@/routes";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import { useLang } from "@/i18n/LanguageContext";
import { shell } from "@/data/innerContent";
import { caseFilesEn } from "@/data/caseFilesEn";
import { caseFilesAr } from "@/data/caseFilesAr";
import ViewShell from "./ViewShell";
import CaseFileReader from "./CaseFileReader";

const useIsMobile = () => {
  const [m, setM] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const h = () => setM(mq.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);
  return m;
};

const shortName = (t) => t.split(/\s+[—–]\s+/)[0].trim();

// Phone: every case file is a stacked row. The open one is read in place; when its end has
// scrolled past, it collapses to a compact header and the next one opens by itself.
// Tapping any collapsed header re-opens it.
const StackedCases = ({ cases, initialId }) => {
  const [open, setOpen] = useState(initialId || cases[0].id);
  const pending = useRef(null); // { id, top } viewport top of the anchor header before a switch
  const manual = useRef(false);

  // After a switch, keep the anchor header exactly where it was on screen.
  useLayoutEffect(() => {
    const p = pending.current;
    if (!p) return;
    pending.current = null;
    const el = document.getElementById(`cf-row-${p.id}`);
    if (!el) return;
    if (p.scrollToTop) {
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 68, behavior: "instant" });
    } else {
      window.scrollBy(0, el.getBoundingClientRect().top - p.top);
    }
  }, [open]);

  useEffect(() => {
    const onScroll = () => {
      const i = cases.findIndex((c) => c.id === open);
      if (i < 0 || i >= cases.length - 1) return;
      const body = document.getElementById(`cf-body-${open}`);
      if (!body) return;
      const end = body.getBoundingClientRect().bottom;
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
      if (end < window.innerHeight * 0.45 || (atBottom && end < window.innerHeight)) {
        const next = cases[i + 1].id;
        const nextEl = document.getElementById(`cf-row-${next}`);
        pending.current = { id: next, top: nextEl ? nextEl.getBoundingClientRect().top : 0 };
        setOpen(next);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open, cases]);

  const choose = (id) => {
    if (id === open) return;
    pending.current = { id, top: 0, scrollToTop: true };
    manual.current = true;
    setOpen(id);
  };

  return (
    <div className="flex flex-col gap-3 [overflow-anchor:none]">
      {cases.map((c) => {
        const isOpen = c.id === open;
        return (
          <div key={c.id} id={`cf-row-${c.id}`} className={`border-2 transition-colors duration-300 ${isOpen ? "border-gray-900 bg-white" : "border-gray-200 bg-white"}`}>
            <button
              type="button"
              onClick={() => choose(c.id)}
              aria-expanded={isOpen}
              className={`w-full text-start flex items-start gap-4 px-4 py-4 transition-colors duration-300 ${isOpen ? "bg-yellow-300" : "bg-white"}`}
            >
              <span className="font-mono text-[14px] font-bold text-gray-500 pt-1 shrink-0">{c.no}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[18px] font-bold text-gray-900 leading-snug">{shortName(c.title)}</span>
                <span className="block text-[15px] text-gray-700 leading-snug mt-1">{c.highlight}</span>
              </span>
              <span className="pt-1 shrink-0 text-gray-900">{isOpen ? <Minus size={20} /> : <Plus size={20} />}</span>
            </button>
            {isOpen && (
              <motion.div id={`cf-body-${c.id}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45 }}>
                <CaseFileReader key={c.id} c={c} />
              </motion.div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// All case files behind one click-through view. Phone: stacked collapsible rows. Desktop: tab rail + reader.
const CaseFilesView = ({ initialId, onClose }) => {
  const { lang } = useLang();
  const S = shell[lang] || shell.en;
  const cases = lang === "ar" ? caseFilesAr : caseFilesEn;
  const isMobile = useIsMobile();
  const [activeId, setActiveId] = useState(initialId || cases[0].id);
  const active = cases.find((c) => c.id === activeId) || cases[0];
  const firstRun = useRef(true);

  useEffect(() => {
    if (initialId) setActiveId(initialId);
  }, [initialId]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    // keep the address bar on the case that is open (desktop reader)
    const next = viewToPath({ name: "cases", caseId: activeId });
    if (firstRun.current) { firstRun.current = false; return; }
    if (window.location.pathname !== next) window.history.replaceState({}, "", next + window.location.search);
  }, [activeId]);

  return (
    <ViewShell title={S.caseFiles} onClose={onClose}>
      <div className="px-4 md:px-10 pt-8 md:pt-5 max-w-6xl md:max-w-[1500px] mx-auto">
        <p className="text-gray-600 text-[15px] md:text-lg mb-6 md:mb-4">{S.caseFilesIntro}</p>

        {isMobile ? (
          <StackedCases key={lang} cases={cases} initialId={initialId} />
        ) : (
          <div className="grid grid-cols-[320px_minmax(0,1fr)] gap-10">
            <div className="border-e border-gray-200 pe-6">
              <div className="flex flex-col gap-1.5 sticky top-20">
                {cases.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setActiveId(c.id)}
                    className={`text-start flex items-baseline gap-3 px-4 py-3.5 border text-[14px] font-mono font-bold uppercase tracking-wider transition-all duration-200 ${
                      activeId === c.id
                        ? "bg-gray-900 text-white border-gray-900 translate-x-1 rtl:-translate-x-1 shadow-[4px_4px_0_0_#FDE047]"
                        : "text-gray-800 border-gray-300 hover:border-gray-900 hover:text-gray-900 bg-white"
                    }`}
                  >
                    <span className={activeId === c.id ? "text-yellow-300" : "text-gray-500"}>{c.no}</span>
                    <span className="whitespace-normal leading-snug">{shortName(c.title)}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="min-w-0 bg-white border border-gray-200 shadow-[10px_10px_0_0_rgba(17,24,39,0.06)]">
              <CaseFileReader key={active.id} c={active} />
            </div>
          </div>
        )}
      </div>
    </ViewShell>
  );
};

export default CaseFilesView;
