import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion as Motion, useScroll, useTransform } from "framer-motion";

// Enhanced UI Components
import EnhancedCursor from "@/components/ui/EnhancedCursor";
import AnimatedBackground from "@/components/ui/AnimatedBackground";
import ParticleField from "@/components/ui/ParticleField";
import ScrollProgress from "@/components/ui/ScrollProgress";
import GrainOverlay from "@/components/ui/GrainOverlay";
import StickyNav from "@/components/ui/StickyNav";
import LanguageToggle from "@/components/ui/LanguageToggle";
import Localized from "@/i18n/Localized";
import DraftBadge from "@/components/ui/DraftBadge";

// Home sections (simplified)
import Hero from "@/components/Hero";
import EndingPortal from "@/components/EndingPortal";
import Situations from "@/components/home/Situations";
import WorksCompact from "@/components/home/WorksCompact";
import Trust from "@/components/home/Trust";
import Slide from "@/components/ui/Slide";
import Contact from "@/components/Contact";
import useSmoothScroll from "@/useSmoothScroll";
import BuilderScene from "@/components/home/BuilderScene";
import { builderScenes } from "@/data/builderScenes";
import { pathToView, viewToPath } from "@/routes";

// Inner views (click-through)
import CaseFilesView from "@/components/views/CaseFilesView";
import ServicesView from "@/components/views/ServicesView";
import AboutView from "@/components/views/AboutView";

const viewTransition = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
};

function App() {
  useSmoothScroll();
  // ?snap skips the intro loader (used for visual verification screenshots); ?intro=0 skips only the loader without the snap CSS overrides
  const [isLoading, setIsLoading] = useState(
    () => !(typeof window !== "undefined" && (new URLSearchParams(window.location.search).has("snap") || new URLSearchParams(window.location.search).get("intro") === "0"))
  );
  // null = home. Otherwise { name: "cases" | "services" | "about", caseId? }
  // ?view=cases|services|about (&case=<id>) opens an inner view directly (deep links + verification screenshots)
  const [view, setView] = useState(() => {
    if (typeof window === "undefined") return null;
    const fromPath = pathToView(window.location.pathname);
    if (fromPath) return fromPath;
    const params = new URLSearchParams(window.location.search);
    const name = params.get("view");
    if (name === "cases" || name === "services" || name === "about") {
      return { name, caseId: params.get("case") };
    }
    return null;
  });
  const savedScroll = useRef(0);

  useEffect(() => {
    // Simulate loading time for dramatic effect
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("snap")) {
      document.documentElement.dataset.snap = "1";
    }
  }, []);

  const openView = (name, caseId = null) => {
    savedScroll.current = window.scrollY;
    const next = { name, caseId };
    window.history.pushState({}, "", viewToPath(next) + window.location.search);
    setView(next);
  };

  const closeView = () => {
    window.history.pushState({}, "", viewToPath(null) + window.location.search);
    setView(null);
  };

  // Browser back/forward follows the real URL
  useEffect(() => {
    const onPop = () => setView(pathToView(window.location.pathname));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Footer links open inner views through a window event
  useEffect(() => {
    const h = (e) => openView(e.detail);
    window.addEventListener("open-view", h);
    return () => window.removeEventListener("open-view", h);
  });

  // Nav anchor clicked: if an inner view is open, close it first, then scroll to the section
  const goHomeTo = (anchorId) => {
    const scroll = () => {
      if (anchorId === "hero") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        const el = document.getElementById(anchorId);
        const slide = el?.closest("[data-slide]");
        if (el && slide && slide.parentElement) {
          let top = slide.parentElement.getBoundingClientRect().top + window.scrollY;
          for (let s = slide.previousElementSibling; s; s = s.previousElementSibling) top += s.offsetHeight;
          top += el.getBoundingClientRect().top - slide.getBoundingClientRect().top;
          window.scrollTo({ top, behavior: "smooth" });
        } else {
          el?.scrollIntoView({ behavior: "smooth" });
        }
      }
    };
    if (view) {
      savedScroll.current = 0;
      window.history.pushState({}, "", viewToPath(null) + window.location.search);
      setView(null);
      requestAnimationFrame(() => requestAnimationFrame(scroll));
    } else {
      scroll();
    }
  };

  useEffect(() => {
    if (view) {
      window.scrollTo({ top: 0, behavior: "instant" });
    } else {
      window.scrollTo({ top: savedScroll.current, behavior: "instant" });
    }
  }, [view]);

  // Esc closes an inner view
  useEffect(() => {
    if (!view) return;
    const onKey = (e) => {
      if (e.key === "Escape") closeView();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view]);

  return (
    <div className="bg-[#FAFAFA] min-h-screen">
      <AnimatePresence mode="wait">
        {isLoading && (
          <Motion.div
            key="loader"
            className="fixed inset-0 z-[9999] bg-black flex items-center justify-center"
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              y: "-100%",
              transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] },
            }}
          >
            <div className="text-center">
              <Motion.img
                src={`${import.meta.env.BASE_URL}images/brand/mark-dark.svg`}
                alt="Asadallah"
                className="h-28 md:h-36 w-auto mx-auto mb-8"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6 }}
              />
              <Motion.div
                className="text-4xl md:text-6xl font-black text-white font-mono tracking-tighter mb-8"
                initial={{ opacity: 0, filter: "blur(10px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                transition={{ duration: 0.5 }}
              >
                {"INITIALIZING".split("").map((char, i) => (
                  <Motion.span
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    {char}
                  </Motion.span>
                ))}
              </Motion.div>

              <Motion.div
                className="w-48 h-1 bg-gray-800 mx-auto overflow-hidden rounded-full"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                <Motion.div
                  className="h-full bg-yellow-400"
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1.5, ease: "easeInOut" }}
                />
              </Motion.div>
            </div>
          </Motion.div>
        )}
      </AnimatePresence>

      <div>
        {/* Enhanced Cursor */}
        <EnhancedCursor />

        {/* Scroll Progress Bar */}
        <ScrollProgress />

        {/* Background Effects */}
        <AnimatedBackground />
        <ParticleField
          particleCount={30}
          color="rgba(0, 0, 0, 0.08)"
          speed={0.3}
        />
        <GrainOverlay />

        {/* Navigation */}
        <Localized section="nav">
          <StickyNav onOpenView={openView} onGoHome={goHomeTo} inView={view !== null} />
        </Localized>
        <LanguageToggle />
        <DraftBadge />

        {/* Main Content */}
        <main className={`min-h-screen bg-transparent ${view === null ? "md:pt-14" : ""} text-gray-900 antialiased selection:bg-yellow-300 selection:text-black relative`}>
          <div className="relative z-10">
            <AnimatePresence mode="wait">
              {view === null && (
                <Motion.div key="home" {...viewTransition}>
                  <div className="relative">
                  <Slide as="div" id="intro" z={1} first>
                  <Localized section="hero">
                    <Hero />
                  </Localized>
                  <section className="px-6 md:px-12 pt-14 md:pt-12 pb-4 md:pb-8 bg-[#FAFAFA]">
                    <div className="max-w-5xl md:max-w-6xl lg:max-w-7xl 2xl:max-w-[1500px] mx-auto">
                      <BuilderScene src={builderScenes.problem.src} under={builderScenes.problem.under} line={builderScenes.problem.line} />
                    </div>
                  </section>
                  </Slide>
                  <Localized section="situations">
                    <Situations />
                  </Localized>
                  <Localized section="work">
                    <WorksCompact
                      onOpenCase={(id) => openView("cases", id)}
                      onOpenAllCases={() => openView("cases")}
                    />
                  </Localized>
                  <Localized section="trust">
                    <Trust />
                  </Localized>
                  </div>
                  {/* The closing transition: the original site's ending, with the call scene as its fading slide */}
                  <EndingPortal onContact={() => goHomeTo("contact")} />
                  <Localized section="contact">
                    <Contact />
                  </Localized>
                </Motion.div>
              )}

              {view?.name === "cases" && (
                <Motion.div key="cases" {...viewTransition}>
                  <Localized section="caseFiles">
                    <CaseFilesView initialId={view.caseId} onClose={closeView} />
                  </Localized>
                </Motion.div>
              )}

              {view?.name === "services" && (
                <Motion.div key="services" {...viewTransition}>
                  <Localized section="servicesView">
                    <ServicesView onClose={closeView} />
                  </Localized>
                </Motion.div>
              )}

              {view?.name === "about" && (
                <Motion.div key="about" {...viewTransition}>
                  <AboutView onClose={closeView} />
                </Motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
