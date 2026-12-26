import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { Eyebrow, TiltCard } from "../components";
import { DEMO_SCENARIOS, DEMO_STEPS } from "../content";
import { prefersReducedMotion } from "../motion";

const STEP_MS = 1750;
const ease = [0.16, 1, 0.3, 1] as const;
const card = {
  initial: { opacity: 0, y: 18, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

export default function ConversationDemo() {
  const [sIdx, setSIdx] = useState(0);
  const [step, setStep] = useState<number>(DEMO_STEPS.length); // server render + no-JS: the full story
  const [typing, setTyping] = useState(false);
  const [run, setRun] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const s = DEMO_SCENARIOS[sIdx];

  // Start from the beginning once it scrolls into view (unless motion is reduced).
  useEffect(() => {
    if (prefersReducedMotion()) return;
    // The section is below the fold at hydration, so resetting to step 0 is never seen.
    const reset = requestAnimationFrame(() => setStep(0));
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !seen.current) { seen.current = true; setRun((r) => r + 1); }
    }, { threshold: 0.12 });
    if (stageRef.current) io.observe(stageRef.current);
    return () => { cancelAnimationFrame(reset); io.disconnect(); };
  }, []);

  // Play: reveal one step at a time.
  useEffect(() => {
    if (run === 0) return;
    const timers: number[] = [window.setTimeout(() => { setStep(0); setTyping(false); }, 0)];
    for (let i = 1; i <= DEMO_STEPS.length; i++) {
      timers.push(window.setTimeout(() => {
        setStep(i);
        if (i === 3) { setTyping(true); timers.push(window.setTimeout(() => setTyping(false), 1000)); }
      }, 400 + (i - 1) * STEP_MS));
    }
    return () => timers.forEach(clearTimeout);
  }, [run, sIdx]);

  const choose = (i: number) => {
    setSIdx(i);
    if (prefersReducedMotion()) return;
    seen.current = true;
    setRun((r) => r + 1);
  };

  const replyShown = step >= 3 && !typing;
  const current = DEMO_STEPS[Math.max(0, Math.min(step, DEMO_STEPS.length) - 1)];

  return (
    <section id="demo" className="paper on-paper relative" aria-labelledby="demo-title">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 py-24 lg:py-32 grid lg:grid-cols-[0.85fr_1.15fr] gap-12 lg:gap-16 items-start">
        <div className="lg:sticky lg:top-28">
          <Eyebrow className="text-[var(--signal-deep)]">Scene 03 · AI-assisted communication</Eyebrow>
          <h2 id="demo-title" className="h2 mt-5">
            Watch an inquiry <span className="font-serif-i">become a follow-up.</span>
          </h2>
          <p className="mt-5 text-[1.03rem] text-[var(--paper-fog)] leading-relaxed max-w-[34rem]">
            Pick a message to see what LeadFlow does with it. This is an illustrative walkthrough of the product's behaviour: nothing is sent and no AI is called from this page.
          </p>

          <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Example message">
            {DEMO_SCENARIOS.map((sc, i) => (
              <button
                key={sc.id}
                type="button"
                aria-pressed={i === sIdx}
                onClick={() => choose(i)}
                className={`h-10 px-4 rounded-full text-[0.88rem] font-medium border transition-colors ${i === sIdx ? "bg-[var(--paper-ink)] text-[var(--paper)] border-[var(--paper-ink)]" : "border-[rgba(9,9,11,0.16)] text-[var(--paper-ink)] hover:border-[rgba(9,9,11,0.4)]"}`}
              >
                {sc.label}
              </button>
            ))}
          </div>

          <ol className="mt-10 space-y-1">
            {DEMO_STEPS.map((st, i) => {
              const state = i < step - 1 ? "done" : i === step - 1 ? "active" : "pending";
              return (
                <li key={st.key} className={`relative grid grid-cols-[2rem_1fr] gap-x-3 py-3 transition-opacity duration-500 ${state === "pending" ? "opacity-95" : "opacity-100"}`}>
                  <span className={`mt-0.5 grid place-items-center w-7 h-7 rounded-full border text-[0.7rem] font-mono transition-colors duration-500 ${state === "pending" ? "border-[rgba(9,9,11,0.2)] text-[var(--paper-fog)]" : "border-[var(--signal-deep)] bg-[var(--signal-deep)] text-white"}`} aria-hidden="true">
                    {i + 1}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="font-medium tracking-[-0.02em] text-[1.02rem]">{st.title}</h3>
                      <span className="font-mono text-[0.66rem] uppercase tracking-[0.1em] text-[var(--paper-fog)]">{st.who}</span>
                    </div>
                    <p className="mt-1 text-[0.92rem] text-[var(--paper-fog)] leading-relaxed">{st.body}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <button type="button" onClick={() => choose(sIdx)} className="motion-reduce:hidden btn-ghost mt-6 !h-10 !text-[0.88rem]">
            <svg viewBox="0 0 16 16" className="w-4 h-4" aria-hidden="true"><path d="M2.8 8a5.2 5.2 0 1 0 1.6-3.8M2.6 2.5v2.2h2.2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Replay
          </button>
          {step < DEMO_STEPS.length && (
            <button type="button" className="btn-ghost mt-6 ml-2 !h-10 !text-[0.88rem]" onClick={() => {
              seen.current = true;
              setRun(0);
              setTyping(false);
              setStep(DEMO_STEPS.length);
            }}>Show result</button>
          )}
          <p className="sr-only" aria-live="polite">{step > 0 && step <= DEMO_STEPS.length ? `Step ${step} of ${DEMO_STEPS.length}: ${current.title}` : ""}</p>
        </div>

        {/* Stage */}
        <TiltCard max={4} className="rounded-[28px] self-start">
        <div ref={stageRef} data-tilt-in="right" className="relative rounded-[28px] bg-[var(--ink)] text-[var(--snow)] p-4 sm:p-6 lg:p-8 overflow-hidden shadow-[0_40px_100px_-40px_rgba(9,9,11,0.6)]">
          <div className="absolute inset-0 pointer-events-none hairline-grid opacity-60 [mask-image:radial-gradient(ellipse_at_center,#000,transparent_75%)]" aria-hidden="true" />
          <div className="relative flex items-center justify-between gap-3 mb-5">
            <span className="eyebrow !text-[0.62rem] text-[var(--fog)]">Illustrative demo · fictional customer</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-2)] px-2.5 py-1 text-[0.68rem] text-[var(--fog-2)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--amber)]" aria-hidden="true" /> Nothing is sent
            </span>
          </div>

          <div className="relative grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] gap-5 lg:gap-7 items-start">
            {/* Customer's phone */}
            <div className="mx-auto w-full max-w-[17rem] rounded-[2.2rem] border border-[var(--line-2)] bg-[#111113] p-2.5 shadow-2xl" role="group" aria-label="Customer's phone">
              <div className="rounded-[1.75rem] bg-[#f6f6f4] text-[#101413] min-h-[17rem] md:min-h-[25rem] flex flex-col overflow-hidden">
                <div className="px-4 pt-4 pb-3 text-center border-b border-black/5">
                  <div className="mx-auto w-9 h-9 rounded-full bg-[#e0e7ff] grid place-items-center text-[0.7rem] font-semibold">SL</div>
                  <p className="mt-1.5 text-[0.75rem] font-semibold">Sparrow Lane Cleaning</p>
                  <p className="text-[0.62rem] text-zinc-600">Text message · (614) 555-0142</p>
                </div>
                <div className="flex-1 p-3 space-y-2 text-[0.8rem] leading-snug">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {step >= 1 && (
                      <m.div key={`q-${s.id}`} {...card} className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-[#4f46e5] text-white px-3 py-2">
                        {s.question}
                      </m.div>
                    )}
                    {step >= 3 && typing && (
                      <m.div key="typing" {...card} className="max-w-[40%] rounded-2xl rounded-bl-md bg-[#e4e6e3] px-3 py-2.5 flex gap-1" role="status" aria-label="Typing">
                        {[0, 1, 2].map((d) => (
                          <m.span key={d} className="w-1.5 h-1.5 rounded-full bg-black/40" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: d * 0.15 }} />
                        ))}
                      </m.div>
                    )}
                    {replyShown && (
                      <m.div key={`r-${s.id}`} {...card} className="max-w-[88%] rounded-2xl rounded-bl-md bg-[#e4e6e3] px-3 py-2">
                        {s.reply}
                      </m.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* LeadFlow side */}
            <div className="space-y-3 min-h-[34rem] md:min-h-[37rem]" role="group" aria-label="What LeadFlow does">
              <AnimatePresence mode="popLayout" initial={false}>
                {step >= 1 && (
                  <m.div key={`a-${s.id}`} {...card} className="rounded-2xl bg-white text-[#18181b] p-4 shadow-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-[0.66rem] font-bold uppercase tracking-wider text-indigo-600">Inbox · new SMS</span>
                      <span className="text-[0.66rem] text-zinc-600">just now</span>
                    </div>
                    <p className="mt-1.5 text-[0.82rem] font-semibold">{s.phone}</p>
                    <p className="text-[0.8rem] text-zinc-600 truncate">{s.question}</p>
                  </m.div>
                )}
                {step >= 2 && (
                  <m.div key={`b-${s.id}`} {...card} className="rounded-2xl bg-white text-[#18181b] p-4 shadow-lg flex items-center gap-3">
                    <span className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-600 grid place-items-center text-[0.72rem] font-bold shrink-0">
                      {s.known ? s.customerName.split(" ").map((x) => x[0]).join("") : "+1"}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[0.82rem] font-semibold">{s.known ? `Matched: ${s.customerName}` : "New contact saved"}</p>
                      <p className="text-[0.76rem] text-zinc-600">{s.known ? "Existing customer profile · history attached" : `${s.phone} · source: SMS`}</p>
                    </div>
                  </m.div>
                )}
                {step >= 3 && (
                  <m.div key={`c-${s.id}`} {...card} className="rounded-2xl bg-white text-[#18181b] p-4 shadow-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-[0.66rem] font-bold uppercase tracking-wider text-zinc-600">Knowledge base · {s.kbTitle}</span>
                      <span className={`text-[0.66rem] font-semibold ${replyShown ? "text-indigo-600" : "text-zinc-600"}`}>{replyShown ? "Reply sent · SMS" : "Writing reply…"}</span>
                    </div>
                    <p className="mt-2 text-[0.8rem] text-zinc-600 border-l-2 border-indigo-500 pl-2.5 bg-indigo-50/60 py-1.5 rounded-r">{s.kbSnippet}</p>
                  </m.div>
                )}
                {step >= 4 && (
                  <m.div key={`d-${s.id}`} {...card} className="rounded-2xl bg-white text-[#18181b] p-4 shadow-lg">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[0.66rem] font-semibold rounded-md bg-indigo-50 text-indigo-600 px-1.5 py-0.5">AI Active</span>
                      <span className="text-[0.66rem] font-semibold rounded-md bg-zinc-100 text-zinc-600 px-1.5 py-0.5">SMS</span>
                      <span className="text-[0.66rem] font-semibold rounded-md bg-zinc-100 text-zinc-600 px-1.5 py-0.5">Open</span>
                    </div>
                    <ul className="mt-2.5 space-y-1 text-[0.76rem] text-zinc-600">
                      <li>• Received SMS from {s.known ? s.customerName.split(" ")[0] : s.phone}</li>
                      <li>• AI automatically responded</li>
                    </ul>
                  </m.div>
                )}
                {step >= 5 && (
                  <m.div key={`e-${s.id}`} {...card} className="rounded-2xl bg-[#fff7ea] text-[#18181b] p-4 shadow-lg border border-amber-200">
                    <div className="flex items-center justify-between">
                      <span className="text-[0.66rem] font-bold uppercase tracking-wider text-amber-700">Follow-up task</span>
                      <span className="text-[0.66rem] font-semibold text-amber-700">{s.followUp.due}</span>
                    </div>
                    <p className="mt-1.5 text-[0.85rem] font-semibold">{s.followUp.title}</p>
                    <p className="text-[0.76rem] text-zinc-600">{s.followUp.how}</p>
                  </m.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
        </TiltCard>
      </div>
    </section>
  );
}
