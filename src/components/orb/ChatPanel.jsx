import { useEffect, useRef, useState } from "react";
import { useLang } from "@/i18n/LanguageContext";
import { ACTIONS, parseReply } from "./actions";

const ENDPOINT = import.meta.env.VITE_ASSISTANT_URL || "https://asad-assistant.hapepgaffar.workers.dev";
const MAX_CHARS = 2000;

const TEXT = {
  en: {
    title: "Ask about Assad Allah",
    sub: "Automated assistant. Answers only from his published work.",
    hello: "Hi, I am an automated assistant, not Assad Allah himself. Ask me about his work, services or background.",
    placeholder: "Type your question",
    send: "Send",
    close: "Close",
    bot: "Assistant",
    you: "You",
    busy: "The assistant is busy right now. Please try again in a minute, or email him at contact@asad-allah.com.",
    fail: "I could not answer just now. You can email contact@asad-allah.com.",
    note: "Your messages stay in this tab only.",
    source: "Source",
    prompts: ["What does he do?", "What are his main projects?", "How can I contact him?", "Does he have a CV?"],
  },
  ar: {
    title: "اسأل عن أسد الله",
    sub: "مساعد آلي. يجيب فقط من أعماله المنشورة.",
    hello: "أهلاً، أنا مساعد آلي ولست أسد الله نفسه. اسألني عن أعماله أو خدماته أو خبرته.",
    placeholder: "اكتب سؤالك",
    send: "إرسال",
    close: "إغلاق",
    bot: "المساعد",
    you: "أنت",
    busy: "المساعد مشغول الآن. جرّب بعد دقيقة، أو راسله على contact@asad-allah.com.",
    fail: "ما قدرت أجاوب هلق. فيك تراسله على contact@asad-allah.com.",
    note: "رسائلك تبقى في هذه الصفحة فقط.",
    source: "المصدر",
    prompts: ["شو بيشتغل؟", "شو أهم مشاريعه؟", "كيف أتواصل معه؟", "عنده سيرة ذاتية؟"],
  },
};

// Which part of the page the visitor is looking at, in the names the Worker knows.
const MAP = { intro: "hero", work: "work", "case-studies": "case-studies", analysis: "services", experience: "about", education: "about", skills: "about", contact: "contact", ending: "contact" };
export function currentSection() {
  const mid = window.innerHeight / 2;
  for (const [id, name] of Object.entries(MAP)) {
    const el = document.getElementById(id);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.top <= mid && r.bottom >= mid) return name;
  }
  return "other";
}

export default function ChatPanel({ open = true, onClose, onPhase }) {
  const { lang } = useLang();
  const tx = TEXT[lang === "ar" ? "ar" : "en"];
  const dir = lang === "ar" ? "rtl" : "ltr";
  const [msgs, setMsgs] = useState([]);              // lives only in this component, gone on reload
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef(null);
  const abort = useRef(null);

  useEffect(() => { end.current && open && end.current.scrollIntoView({ block: "end" }); }, [msgs, open]);
  useEffect(() => () => { abort.current && abort.current.abort(); onPhase && onPhase(null); }, []); // eslint-disable-line

  const ask = async (q) => {
    q = q.trim().slice(0, MAX_CHARS);
    if (!q || busy) return;
    const history = [...msgs, { role: "user", content: q }];
    setMsgs([...history, { role: "assistant", content: "" }]);
    setText(""); setBusy(true); onPhase && onPhase("thinking");
    const ctl = new AbortController(); abort.current = ctl;
    const setLast = (c) => setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content: c }]);
    const FALL = ["link_email", "link_whatsapp"];
    const EMAIL = "\n[[ACTIONS: " + FALL.join(",") + "]]";      // every failure still hands the visitor the contact buttons
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST", signal: ctl.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-8).map((m) => ({ role: m.role, content: m.content })), section: currentSection(), greeted: true }),
      });
      if (!res.ok || !res.body) { setLast((res.status === 429 || res.status === 503 ? tx.busy : tx.fail) + EMAIL); return; }
      const rd = res.body.getReader(), dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await rd.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setLast(acc); onPhase && onPhase("talking");
      }
      if (!acc.trim()) setLast(tx.busy + EMAIL);
      else if (!/\[\[/.test(acc) && /contact@asad-allah\.com|wa\.me/i.test(acc)) setLast(acc.replace(/\s*$/, "") + "\n[[ACTIONS: link_email,link_whatsapp]]");
      else if (!/\[\[ACTIONS/i.test(acc) && /\[\[SRC:\s*none/i.test(acc)) setLast(acc.replace(/\s*$/, "") + "\n[[ACTIONS: " + FALL.join(",") + "]]");
    } catch (e) {
      if (e.name !== "AbortError") setLast(tx.fail + EMAIL);
    } finally {
      setBusy(false); onPhase && onPhase(null);
    }
  };

  const showPrompts = msgs.length === 0;
  return (
    <div
      dir={dir}
      role="dialog"
      aria-label={tx.title}
      className={`fixed z-[65] bottom-0 inset-x-0 md:inset-x-auto md:bottom-[150px] md:end-6 md:w-[390px] h-[80vh] max-h-[560px] md:h-[540px] md:max-h-[72vh] ${open ? "flex" : "hidden"} flex-col overflow-hidden bg-[#F3F4F6] text-[#111827] border border-[#111827] md:border-2 shadow-[0_-10px_30px_rgba(17,24,39,0.35)] md:shadow-[10px_10px_0_rgba(17,24,39,0.16),0_22px_48px_rgba(17,24,39,0.38)]`}
      style={{ fontFamily: lang === "ar" ? '"IBM Plex Sans Arabic", sans-serif' : undefined }}
    >
      {/* Header: who you are talking to */}
      <div className="flex items-center gap-3 px-4 py-3 bg-[#111827] text-white">
        <span aria-hidden className="relative shrink-0 w-10 h-10 rounded-full bg-[radial-gradient(circle_at_35%_30%,#60A5FA,#1D4ED8_55%,#0B1B4D)] shadow-[0_0_14px_rgba(59,130,246,0.7)]">
          <span className="absolute -bottom-0.5 -end-0.5 w-3 h-3 rounded-full bg-[#22C55E] border-2 border-[#111827]" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-mono font-bold text-[13px] tracking-widest rtl:tracking-normal uppercase leading-tight truncate">{tx.title}</div>
          <div className="text-[12px] text-gray-300 mt-0.5 leading-tight">{tx.sub}</div>
        </div>
        <button type="button" onClick={onClose} aria-label={tx.close} className="p-2 -m-2 font-mono text-gray-300 hover:text-[#FDE047]">✕</button>
      </div>

      {/* Conversation */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-3" aria-live="polite">
        <Bubble who="assistant" label={tx.bot}>{tx.hello}</Bubble>
        {msgs.map((m, i) => {
          if (m.role === "user") return <Bubble key={i} who="user" label={tx.you}>{m.content}</Bubble>;
          const r = parseReply(m.content);
          const acts = r.actions;
          return (
            <div key={i} className="space-y-1.5">
              <Bubble who="assistant" label={tx.bot} typing={!r.text}>{r.text}</Bubble>
              {acts.length > 0 && (
                <div className="flex flex-wrap gap-2 ps-9">
                  {acts.map((id) => (
                    <button key={id} type="button" onClick={() => ACTIONS[id].run()} className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider rtl:tracking-normal px-3 py-2 bg-white border border-[#111827] text-[#111827] hover:bg-[#111827] hover:text-[#FDE047] transition-colors">
                      <span aria-hidden>{ACTIONS[id].icon}</span>{ACTIONS[id].label[lang === "ar" ? "ar" : "en"]}
                    </button>
                  ))}
                </div>
              )}
              {r.src && r.src !== "none" && <div className="font-mono text-[10px] uppercase tracking-wider rtl:tracking-normal text-gray-400 ps-9">{tx.source}: {r.src}</div>}
            </div>
          );
        })}
        <div ref={end} />
      </div>

      {/* Quick questions, then the message bar */}
      {showPrompts && (
        <div className="flex flex-wrap gap-2 px-3 pb-3">
          {tx.prompts.map((p) => (
            <button key={p} type="button" onClick={() => ask(p)} className="text-[13px] px-3 py-1.5 bg-white border border-[#111827] hover:bg-[#FDE047] transition-colors">{p}</button>
          ))}
        </div>
      )}
      <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="flex items-center gap-2 px-3 py-3 bg-white border-t border-[#111827]">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => !busy && onPhase && onPhase("listening")}
          onBlur={() => !busy && onPhase && onPhase(null)}
          maxLength={MAX_CHARS}
          placeholder={tx.placeholder}
          aria-label={tx.placeholder}
          className="flex-1 min-w-0 rounded-none bg-[#F3F4F6] border border-gray-300 px-3 py-2.5 text-base outline-none focus:border-[#111827]"
        />
        <button type="submit" disabled={busy || !text.trim()} aria-label={tx.send} className="shrink-0 w-11 h-11 flex items-center justify-center bg-[#FDE047] border border-[#111827] text-[#111827] text-xl font-bold disabled:opacity-30 hover:bg-[#111827] hover:text-[#FDE047] transition-colors">
          <span className="rtl:-scale-x-100" aria-hidden>➤</span>
        </button>
      </form>
      <div className="px-4 pb-2 bg-white text-center font-mono text-[10px] uppercase tracking-wider rtl:tracking-normal text-gray-400">{tx.note}</div>
    </div>
  );
}

function Bubble({ who, label, typing, children }) {
  const mine = who === "user";
  return (
    <div className={`flex items-end gap-2 ${mine ? "flex-row-reverse" : ""}`}>
      {!mine && <span aria-hidden className="shrink-0 w-7 h-7 rounded-full bg-[radial-gradient(circle_at_35%_30%,#60A5FA,#1D4ED8_55%,#0B1B4D)]" />}
      <div className={`max-w-[80%] ${mine ? "text-end" : ""}`}>
        <div className="font-mono text-[10px] uppercase tracking-wider rtl:tracking-normal text-gray-500 mb-0.5 px-0.5">{label}</div>
        <div className={`text-start whitespace-pre-wrap break-words px-3.5 py-2.5 text-[15px] leading-snug ${mine ? "bg-[#FDE047] text-[#111827] border border-[#111827] shadow-[3px_3px_0_rgba(17,24,39,0.9)]" : "bg-white border border-gray-300 shadow-[3px_3px_0_rgba(17,24,39,0.12)]"}`}>
          {typing ? <span className="inline-flex gap-1 py-1" aria-label="…"><i className="dot" /><i className="dot" style={{ animationDelay: "0.15s" }} /><i className="dot" style={{ animationDelay: "0.3s" }} /></span> : children}
        </div>
      </div>
    </div>
  );
}
