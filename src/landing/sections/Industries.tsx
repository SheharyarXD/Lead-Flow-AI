import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, m } from "framer-motion";
import { Eyebrow, TiltCard } from "../components";
import { INDUSTRIES, type Industry } from "../content";

function Glyph({ kind, className = "" }: { kind: Industry["glyph"]; className?: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.1, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true" focusable="false">
      {kind === "home" && (<g {...p}><path d="M18 58 60 24l42 34" /><path d="M28 50v46h64V50" /><path d="M50 96V70h20v26" /><path d="M78 36V22h10v22" /><circle cx="60" cy="52" r="5" /></g>)}
      {kind === "key" && (<g {...p}><circle cx="40" cy="60" r="18" /><circle cx="40" cy="60" r="7" /><path d="M58 60h46" /><path d="M88 60v14M98 60v10" /><path d="M14 30h30M14 90h30" opacity=".5" /></g>)}
      {kind === "brief" && (<g {...p}><rect x="18" y="38" width="84" height="56" rx="6" /><path d="M46 38v-8a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v8" /><path d="M18 62h84" /><path d="M54 62v8h12v-8" /></g>)}
      {kind === "car" && (<g {...p}><path d="M14 74V62l10-20h50l16 18h14a6 6 0 0 1 6 6v8" /><circle cx="34" cy="78" r="9" /><circle cx="86" cy="78" r="9" /><path d="M43 78h34M24 42h46v18H18" /></g>)}
      {kind === "clock" && (<g {...p}><circle cx="60" cy="62" r="36" /><path d="M60 38v24l16 10" /><path d="M42 18h36M60 18v8" /><path d="M96 34l6-6" /></g>)}
      {kind === "spark" && (<g {...p}><path d="M60 16v22M60 82v22M16 60h22M82 60h22" /><path d="M60 38c3 14 8 19 22 22-14 3-19 8-22 22-3-14-8-19-22-22 14-3 19-8 22-22z" /><path d="M30 30l8 8M82 82l8 8M90 30l-8 8M38 82l-8 8" opacity=".5" /></g>)}
    </svg>
  );
}

export default function Industries() {
  const [i, setI] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const ind = INDUSTRIES[i];

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, k: number) => {
    const n = INDUSTRIES.length;
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (k + 1) % n;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (k - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next >= 0) { e.preventDefault(); setI(next); tabs.current[next]?.focus(); }
  };

  return (
    <section id="industries" className="paper on-paper relative" aria-labelledby="industries-title">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 py-24 lg:py-32">
        <div className="grid lg:grid-cols-[1fr_auto] items-end gap-6">
          <div className="max-w-[44rem]">
            <Eyebrow className="text-[var(--signal-deep)]">Built for businesses that run on inquiries</Eyebrow>
            <h2 id="industries-title" className="h2 mt-5">
              Same workspace. <span className="font-serif-i">Your kind of customer.</span>
            </h2>
          </div>
          <p className="max-w-[24rem] text-[0.98rem] text-[var(--paper-fog)] leading-relaxed">
            Choose an industry to see how an everyday inquiry would move through LeadFlow. Examples are illustrative.
          </p>
        </div>

        <div role="tablist" aria-label="Industries" className="no-scrollbar mt-10 flex gap-2 overflow-x-auto -mx-5 px-5 sm:mx-0 sm:px-0 sm:flex-wrap" data-lenis-prevent>
          {INDUSTRIES.map((x, k) => (
            <button
              key={x.id}
              ref={(el) => { tabs.current[k] = el; }}
              role="tab"
              type="button"
              id={`ind-tab-${x.id}`}
              aria-selected={k === i}
              aria-controls={`ind-panel-${x.id}`}
              tabIndex={k === i ? 0 : -1}
              onClick={() => setI(k)}
              onKeyDown={(e) => onKey(e, k)}
              className={`shrink-0 inline-flex items-center gap-2 h-11 pl-2 pr-4 rounded-full border text-[0.9rem] font-medium transition-colors ${k === i ? "bg-[var(--paper-ink)] text-[var(--paper)] border-[var(--paper-ink)]" : "border-[rgba(9,9,11,0.14)] hover:border-[rgba(9,9,11,0.4)]"}`}
            >
              <span className={`grid place-items-center w-7 h-7 rounded-full ${k === i ? "bg-white/10" : "bg-[var(--paper-2)]"}`}>
                <Glyph kind={x.glyph} className="w-5 h-5" />
              </span>
              {x.name}
            </button>
          ))}
        </div>

        <div data-tilt-in="up" className="mt-8 relative min-h-[30rem]">
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={ind.id}
              id={`ind-panel-${ind.id}`}
              role="tabpanel"
              aria-labelledby={`ind-tab-${ind.id}`}
              initial={{ opacity: 0, y: 28, rotateX: -16 }}
              animate={{ opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } }}
              exit={{ opacity: 0, y: -12, rotateX: 10, transition: { duration: 0.22 } }}
              style={{ transformPerspective: 1400, transformOrigin: "50% 0%" }}
              className="grid lg:grid-cols-[1.05fr_1fr] gap-4 lg:gap-5"
            >
              {/* Scenario card */}
              <TiltCard max={5} className="rounded-[24px]">
              <div className="relative h-full overflow-hidden rounded-[24px] bg-[var(--ink)] text-[var(--snow)] p-6 sm:p-8 min-h-[22rem] flex flex-col">
                <Glyph kind={ind.glyph} className="absolute -right-8 -bottom-10 w-[22rem] h-[22rem] text-[var(--signal)] opacity-[0.13]" />
                <span className="eyebrow !text-[0.64rem] text-[var(--fog)]">Example · {ind.business}</span>
                <div className="mt-auto pt-10 max-w-[30rem]">
                  <span className="inline-flex items-center gap-1.5 text-[0.7rem] text-[var(--fog-2)] mb-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--signal)]" aria-hidden="true" /> Incoming {ind.channel}
                  </span>
                  <blockquote className="text-[1.35rem] sm:text-[1.6rem] leading-[1.25] tracking-[-0.02em] font-medium">
                    “{ind.inquiry}”
                  </blockquote>
                </div>
              </div>

              </TiltCard>

              {/* How LeadFlow helps */}
              <TiltCard max={5} className="rounded-[24px]" glare="rgba(79,70,229,0.08)">
              <div className="h-full rounded-[24px] bg-white border border-[rgba(9,9,11,0.08)] p-6 sm:p-8 flex flex-col">
                <h3 className="text-[1.2rem] font-medium tracking-[-0.02em]">How LeadFlow handles it</h3>
                <ol className="mt-5 space-y-4">
                  {ind.steps.map((st, n) => (
                    <li key={st} className="grid grid-cols-[1.75rem_1fr] gap-3 text-[0.96rem] leading-relaxed">
                      <span className="grid place-items-center w-7 h-7 rounded-full bg-[var(--paper-2)] font-mono text-[0.7rem]" aria-hidden="true">{n + 1}</span>
                      <span>{st}</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-auto pt-6 grid sm:grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[var(--paper)] p-3.5">
                    <p className="eyebrow !text-[0.6rem] text-[var(--paper-fog)]">Workflow rule</p>
                    <p className="mt-1 text-[0.86rem] font-medium">{ind.rule}</p>
                  </div>
                  <div className="rounded-xl bg-[var(--paper)] p-3.5">
                    <p className="eyebrow !text-[0.6rem] text-[var(--paper-fog)]">The result</p>
                    <p className="mt-1 text-[0.86rem] font-medium">{ind.value}</p>
                  </div>
                </div>
              </div>
              </TiltCard>
            </m.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
