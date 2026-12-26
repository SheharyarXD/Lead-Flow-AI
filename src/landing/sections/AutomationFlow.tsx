import { useRef, useState } from "react";
import { Eyebrow } from "../components";
import { FLOW } from "../content";
import { MQ, motion, useIsoLayoutEffect } from "../motion";

// Node centres in a 1000×400 board (desktop), alternating rows like a circuit trace.
const PTS = [[70, 120], [242, 290], [414, 120], [586, 290], [758, 120], [930, 290]] as const;
const D = PTS.reduce((acc, [x, y], i) => {
  if (i === 0) return `M${x} ${y}`;
  const [px] = PTS[i - 1];
  const mx = (px + x) / 2;
  return `${acc} H${mx} V${y} H${x}`;
}, "");

const TRIGGERS = ["New lead", "Conversation started", "Call completed", "Appointment booked", "Task due", "No reply in 24 hours", "Quiet lead after 3 days"];
const ACTIONS = ["Send SMS", "Send email", "Create task"];

export default function AutomationFlow() {
  const root = useRef<HTMLElement>(null);
  const [on, setOn] = useState(FLOW.length - 1); // server render / reduced motion: completed flow

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const { gsap, ScrollTrigger } = motion();
    const mm = gsap.matchMedia();
    mm.add(MQ.desktop, () => {
      setOn(-1);
      const path = el.querySelector<SVGPathElement>(".flow-live")!;
      const len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      let last = -1;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el, start: "center center", end: "+=130%", scrub: 0.5, pin: ".flow-pin", anticipatePin: 1,
        },
        onUpdate: () => {
          const p = gsap.utils.clamp(0, 1, (tl.time() - 0.05) / 0.85);
          const idx = p <= 0 ? -1 : Math.min(FLOW.length - 1, Math.floor(p * (FLOW.length - 1) + 0.02));
          if (idx !== last) { last = idx; setOn(idx); }
        },
      });
      tl.to(path, { strokeDashoffset: 0, duration: 0.85 }, 0.05);
      tl.to({}, { duration: 0.1 });
    });
    mm.add(MQ.compact, () => {
      setOn(-1);
      const nodes = gsap.utils.toArray<HTMLElement>(".flow-node-m", el);
      const sts = nodes.map((n, i) => ScrollTrigger.create({ trigger: n, start: "top 70%", onEnter: () => setOn((v) => Math.max(v, i)), onLeaveBack: () => setOn(i - 1) }));
      gsap.fromTo(".flow-rail-fill", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".flow-rail", start: "top 70%", end: "bottom 70%", scrub: true } });
      return () => sts.forEach((s) => s.kill());
    });
    mm.add(MQ.reduce, () => setOn(FLOW.length - 1));
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="how" className="relative bg-[var(--ink-2)] border-y border-[var(--line)]" aria-labelledby="flow-title">
      <div className="flow-pin relative lg:min-h-[100svh] lg:grid lg:items-center overflow-hidden">
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-60" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 1440 900">
          {[
            "M0 140 H260 V60 H620", "M1440 210 H1180 V330 H900", "M0 760 H180 V690 H520 V820 H760",
            "M1440 700 H1240 V800 H980", "M640 0 V40 H880 V0", "M300 900 V860 H560",
          ].map((d, i) => (
            <path key={i} d={d} fill="none" stroke="rgba(129,140,248,0.16)" strokeWidth="1" className="trace" style={{ animationDelay: `${i * 0.7}s` }} />
          ))}
        </svg>

        <div className="relative mx-auto max-w-[1360px] px-5 sm:px-8 py-24 lg:pt-24 lg:pb-14 lg:w-full flex flex-col lg:justify-center">
          <div className="max-w-[46rem]">
            <Eyebrow className="text-[var(--signal)]">Scene 05 · Automation</Eyebrow>
            <h2 id="flow-title" className="h2 mt-5">
              From first message to recorded follow-up, <span className="font-serif-i">on its own.</span>
            </h2>
            <p className="mt-5 text-[1.05rem] text-[var(--fog-2)] leading-relaxed">
              Here's the path a new inquiry takes through LeadFlow. Each step below is something the product does today.
            </p>
          </div>

          {/* Desktop board */}
          <div className="hidden lg:block relative mt-24 mb-14 mx-auto w-[min(92%,1080px)] shrink-0 aspect-[1000/400]">
            <svg viewBox="0 0 1000 400" className="absolute inset-0 w-full h-full overflow-visible" aria-hidden="true">
              <path d={D} fill="none" stroke="rgba(228,228,240,0.12)" strokeWidth="1.5" />
              <path className="flow-live" d={D} fill="none" stroke="url(#flowGrad)" strokeWidth="2.5" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 6px rgba(129,140,248,0.8))" }} />
              <defs>
                <linearGradient id="flowGrad" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0" stopColor="#6366f1" />
                  <stop offset="1" stopColor="#818cf8" />
                </linearGradient>
              </defs>
            </svg>
            <ol className="absolute inset-0">
              {FLOW.map((f, i) => {
                const [x, y] = PTS[i];
                const top = y < 200;
                const lit = i <= on;
                return (
                  <li key={f.title} className="absolute" style={{ left: `${x / 10}%`, top: `${y / 4}%` }}>
                    <span className={`absolute -translate-x-1/2 -translate-y-1/2 grid place-items-center w-11 h-11 rounded-full border-2 transition-all duration-500 ${lit ? "border-[var(--signal)] bg-[rgba(129,140,248,0.12)] shadow-[0_0_24px_rgba(129,140,248,0.45)]" : "border-[var(--line-2)] bg-[var(--ink-2)]"}`} aria-hidden="true">
                      <span className={`w-2.5 h-2.5 rounded-full transition-colors duration-500 ${lit ? "bg-[var(--signal)]" : "bg-[var(--line-2)]"}`} />
                    </span>
                    <div className={`absolute -translate-x-1/2 w-[12.5rem] ${top ? "bottom-8" : "top-8"}`}>
                      <div className={`rounded-xl border p-3.5 transition-colors duration-500 ${lit ? "border-[var(--line-2)] bg-white/[0.045]" : "border-[var(--line)] bg-transparent"}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[0.66rem] text-[var(--fog)]">{String(i + 1).padStart(2, "0")}</span>
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[0.64rem] font-medium transition-colors duration-500 ${lit ? "bg-[rgba(129,140,248,0.12)] text-[var(--signal)]" : "bg-white/[0.04] text-[var(--fog)]"}`}>
                            <span className={`w-1 h-1 rounded-full ${lit ? "bg-[var(--signal)]" : "bg-[var(--fog)]"}`} aria-hidden="true" />
                            {lit ? f.status : "Waiting"}
                          </span>
                        </div>
                        <h3 className="mt-2 text-[0.98rem] font-medium tracking-[-0.02em]">{f.title}</h3>
                        <p className="mt-1 text-[0.8rem] text-[var(--fog)] leading-snug">{f.detail}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Compact: vertical rail */}
          <div className="lg:hidden relative mt-12 pl-10">
            <span className="flow-rail absolute left-[15px] top-2 bottom-2 w-px bg-[var(--line-2)]" aria-hidden="true">
              <span className="flow-rail-fill absolute inset-0 origin-top bg-[var(--signal)] shadow-[0_0_10px_rgba(129,140,248,0.8)]" />
            </span>
            <ol className="space-y-6">
              {FLOW.map((f, i) => {
                const lit = i <= on;
                return (
                  <li key={f.title} className="flow-node-m relative">
                    <span className={`absolute -left-10 top-1 grid place-items-center w-8 h-8 rounded-full border-2 transition-all duration-500 ${lit ? "border-[var(--signal)] bg-[var(--ink-2)] shadow-[0_0_18px_rgba(129,140,248,0.45)]" : "border-[var(--line-2)] bg-[var(--ink-2)]"}`} aria-hidden="true">
                      <span className={`w-2 h-2 rounded-full ${lit ? "bg-[var(--signal)]" : "bg-[var(--line-2)]"}`} />
                    </span>
                    <div className="rounded-xl border border-[var(--line)] bg-white/[0.03] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[1rem] font-medium tracking-[-0.02em]">{f.title}</h3>
                        <span className={`text-[0.66rem] font-medium rounded-full px-2 py-0.5 ${lit ? "bg-[rgba(129,140,248,0.12)] text-[var(--signal)]" : "bg-white/[0.04] text-[var(--fog)]"}`}>{lit ? f.status : "Waiting"}</span>
                      </div>
                      <p className="mt-1 text-[0.85rem] text-[var(--fog)]">{f.detail}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="mt-12 lg:mt-14 grid md:grid-cols-[auto_1fr] gap-x-6 gap-y-3 items-baseline text-[0.85rem]">
            <span className="eyebrow !text-[0.64rem] text-[var(--fog)]">Workflow triggers</span>
            <ul className="flex flex-wrap gap-1.5">
              {TRIGGERS.map((t) => <li key={t} className="rounded-full border border-[var(--line-2)] px-2.5 py-1 text-[var(--fog-2)]">{t}</li>)}
            </ul>
            <span className="eyebrow !text-[0.64rem] text-[var(--fog)]">Actions</span>
            <ul className="flex flex-wrap gap-1.5">
              {ACTIONS.map((t) => <li key={t} className="rounded-full border border-[rgba(129,140,248,0.35)] px-2.5 py-1 text-[var(--signal)]">{t}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
