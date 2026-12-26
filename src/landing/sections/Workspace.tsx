import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, m, useMotionValue, useSpring, useTransform } from "framer-motion";
import { BrowserBar, Check, Eyebrow, Shot } from "../components";
import { MODULES } from "../content";
import { prefersReducedMotion } from "../motion";

const PATHS: Record<string, string> = {
  leads: "/leads", customers: "/customers/4", inbox: "/conversations/1", messaging: "/conversations/3", calls: "/calls",
  tasks: "/tasks", calendar: "/calendar", workflows: "/workflows", reports: "/reports", knowledge: "/settings",
};

export default function Workspace() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const mod = MODULES[active];

  // Product parallax: the frame leans gently toward the pointer (desktop only).
  const px = useMotionValue(0), py = useMotionValue(0);
  const rx = useSpring(useTransform(py, [-1, 1], [3, -3]), { stiffness: 120, damping: 20 });
  const ry = useSpring(useTransform(px, [-1, 1], [-4, 4]), { stiffness: 120, damping: 20 });
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set(((e.clientX - r.left) / r.width) * 2 - 1);
    py.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const onLeave = () => { px.set(0); py.set(0); };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = MODULES.length;
    let next = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (i + 1) % n;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (i - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next >= 0) { e.preventDefault(); setActive(next); tabs.current[next]?.focus(); }
  };

  return (
    <section id="workspace" className="relative bg-[var(--ink)] overflow-hidden" aria-labelledby="workspace-title">
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute right-[-15%] top-[20%] w-[70%] h-[70%] bg-[radial-gradient(closest-side,rgba(129,140,248,0.07),transparent)]" />
      </div>
      <div className="relative mx-auto max-w-[1360px] px-5 sm:px-8 py-24 lg:py-32">
        <div className="max-w-[48rem]">
          <Eyebrow className="text-[var(--signal)]">Scene 04 · The connected workspace</Eyebrow>
          <h2 id="workspace-title" className="h2 mt-5">
            Everything your front desk touches, <span className="font-serif-i">in one place.</span>
          </h2>
          <p className="mt-5 text-[1.05rem] text-[var(--fog-2)] leading-relaxed">
            Ten connected modules, one record of every customer. Choose a module to see the real screen.
          </p>
        </div>

        <div className="mt-12 lg:mt-16 grid lg:grid-cols-[19rem_1fr] gap-8 lg:gap-12 items-start">
          {/* Module list */}
          <div
            role="tablist"
            data-tilt-in="left"
            aria-label="LeadFlow modules"
            aria-orientation="vertical"
            className="no-scrollbar flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible -mx-5 px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0 snap-x"
            data-lenis-prevent
          >
            {MODULES.map((md, i) => {
              const on = i === active;
              return (
                <button
                  key={md.id}
                  ref={(el) => { tabs.current[i] = el; }}
                  id={`tab-${md.id}`}
                  role="tab"
                  type="button"
                  aria-selected={on}
                  aria-controls={`panel-${md.id}`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={`group snap-start shrink-0 flex items-center gap-3 text-left rounded-xl px-3.5 py-2.5 lg:py-3 transition-colors border ${on ? "bg-white/[0.06] border-[var(--line-2)] text-[var(--snow)]" : "border-transparent text-[var(--fog)] hover:text-[var(--snow)] hover:bg-white/[0.03]"}`}
                >
                  <span className={`font-mono text-[0.7rem] ${on ? "text-[var(--signal)]" : "text-[var(--fog)]"}`}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[0.95rem] whitespace-nowrap">{md.name}</span>
                  {on && <span className="hidden lg:block ml-auto w-1.5 h-1.5 rounded-full bg-[var(--signal)]" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          {/* Screen + description */}
          <div className="min-w-0">
            <div data-tilt-in="up" className="[perspective:1600px]" onPointerMove={onMove} onPointerLeave={onLeave}>
              <m.div style={{ rotateX: rx, rotateY: ry }} className="shot-frame">
                <BrowserBar path={PATHS[mod.id]} />
                <div className="relative [perspective:1400px] aspect-[2400/1672] bg-[#fcfcfd]">
                  <AnimatePresence initial={false} mode="sync">
                    <m.div
                      key={mod.id}
                      className="absolute inset-0"
                      initial={{ opacity: 0, scale: 0.97, rotateY: -8, x: 16 }}
                      animate={{ opacity: 1, scale: 1, rotateY: 0, x: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } }}
                      exit={{ opacity: 0, transition: { duration: 0.18 } }}
                    >
                      <Shot name={mod.shot} alt={mod.alt} sizes="(min-width: 1360px) 980px, (min-width: 1024px) 70vw, 94vw" className="!h-full object-cover object-left-top" />
                    </m.div>
                  </AnimatePresence>
                </div>
              </m.div>
            </div>

            {MODULES.map((md, i) => (
              <div key={md.id} id={`panel-${md.id}`} role="tabpanel" aria-labelledby={`tab-${md.id}`} hidden={i !== active} tabIndex={i === active ? 0 : -1} className={`${i === active ? "grid rise" : "hidden"} mt-8 md:grid-cols-[1.2fr_1fr] gap-6 md:gap-10 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--signal)]`} style={{ ["--d" as string]: "0.05s" }}>
                <div>
                  <h3 className="text-[1.5rem] sm:text-[1.75rem] font-medium tracking-[-0.03em] leading-tight">{md.title}</h3>
                  <p className="mt-3 text-[1rem] text-[var(--fog-2)] leading-relaxed">{md.body}</p>
                </div>
                <ul className="space-y-2.5 md:pt-1.5">
                  {md.points.map((p) => (
                    <li key={p} className="flex gap-2.5 text-[0.93rem] text-[var(--fog-2)]">
                      <Check className="w-4 h-4 mt-0.5 shrink-0 text-[var(--signal)]" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="mt-6 text-[0.75rem] text-[var(--fog)]">Real product screens · demo workspace with fictional data</p>
          </div>
        </div>
      </div>
    </section>
  );
}
