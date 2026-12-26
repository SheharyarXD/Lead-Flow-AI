import { useRef } from "react";
import { Eyebrow, LogoMark } from "../components";
import { FRAGMENTS, PROBLEMS, type Fragment } from "../content";
import { MQ, motion, useIsoLayoutEffect } from "../motion";

// Resting layout of the fragments on the stage (percent of stage), deliberately uneven.
const LAYOUT = [
  [6, 8, -4], [52, 4, 3], [24, 22, 2], [66, 20, -3], [4, 40, 3], [40, 38, -2],
  [70, 42, 4], [16, 60, -3], [50, 58, 2], [76, 66, -2], [8, 80, 2], [42, 82, -4],
] as const;
// Phones: two loose columns, fewer fragments.
const LAYOUT_SM = [
  [2, 2, -3], [38, 11, 3], [5, 24, 2], [36, 35, -2], [2, 48, 3], [38, 59, -3], [6, 72, 2], [34, 84, -2],
] as const;

function Icon({ ch }: { ch: Fragment["ch"] }) {
  const common = "w-7 h-7 rounded-md grid place-items-center shrink-0";
  const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (ch === "sms") return <span className={`${common} bg-[rgba(129,140,248,0.12)] text-[var(--signal)]`}><svg viewBox="0 0 16 16" className="w-3.5 h-3.5" {...stroke}><path d="M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z" /></svg></span>;
  if (ch === "email") return <span className={`${common} bg-[rgba(199,210,254,0.1)] text-[#c7d2fe]`}><svg viewBox="0 0 16 16" className="w-3.5 h-3.5" {...stroke}><rect x="2" y="3.5" width="12" height="9" rx="1.5" /><path d="m2.5 4.5 5.5 4 5.5-4" /></svg></span>;
  if (ch === "call") return <span className={`${common} bg-[rgba(255,120,100,0.12)] text-[#ff8a7a]`}><svg viewBox="0 0 16 16" className="w-3.5 h-3.5" {...stroke}><path d="M5.5 2.5 4 2.5C3 2.5 2.5 3.2 2.6 4c.6 5 4.4 8.8 9.4 9.4.8.1 1.5-.4 1.5-1.4v-1.5l-2.6-1-1.3 1.3a7 7 0 0 1-3.4-3.4L7.5 6.1z" /></svg></span>;
  if (ch === "voicemail") return <span className={`${common} bg-[rgba(255,181,71,0.12)] text-[var(--amber)]`}><svg viewBox="0 0 16 16" className="w-3.5 h-3.5" {...stroke}><circle cx="4.5" cy="9" r="2.5" /><circle cx="11.5" cy="9" r="2.5" /><path d="M4.5 11.5h7" /></svg></span>;
  return <span className={`${common} bg-white/5 text-[var(--fog-2)]`}><svg viewBox="0 0 16 16" className="w-3.5 h-3.5" {...stroke}><path d="M3 2.5h10v8l-3 3H3z" /><path d="M10 13.5v-3h3" /></svg></span>;
}

export default function Problem() {
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const { gsap } = motion();
    const mm = gsap.matchMedia();
    mm.add(MQ.desktop, () => {
      const frags = gsap.utils.toArray<HTMLElement>(".frag", el);
      const items = gsap.utils.toArray<HTMLElement>(".problem-item", el);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "+=140%", scrub: 0.35, invalidateOnRefresh: true, pin: ".problem-pin", anticipatePin: 1 },
      });
      // Chaos: every fragment drifts on its own path.
      frags.forEach((f, i) => {
        // Keep the drift inside the stage even at tablet widths.
        const x = (offset: number) => () =>
          gsap.utils.clamp(8, f.parentElement!.clientWidth - f.offsetWidth - 8, f.offsetLeft + offset) - f.offsetLeft;
        const phase = i * 2.4;
        tl.fromTo(f,
          { x: x(18 * Math.sin(phase)), y: 8 * Math.cos(phase), rotate: 4 * Math.sin(phase) },
          { x: x(48 * Math.cos(phase)), y: 26 * Math.sin(phase), rotate: 6 * Math.cos(phase), duration: 1 }, 0);
        // Some messages go stale and slip away.
        if (i % 3 === 1) tl.to(f, { opacity: 0.25, y: "+=40", filter: "blur(1.5px)", duration: 0.35 }, 0.35 + (i % 4) * 0.08);
        if (i % 4 === 2) tl.to(f.querySelector(".stale"), { opacity: 1, duration: 0.1 }, 0.25 + i * 0.03);
      });
      items.forEach((it, i) => {
        tl.fromTo(it, { opacity: 0.92 }, { opacity: 1, duration: 0.12 }, 0.06 + i * 0.15);
        tl.fromTo(it.querySelector(".problem-bar"), { scaleX: 0 }, { scaleX: 1, duration: 0.12 }, 0.06 + i * 0.15);
      });
      // Then everything converges into one point, the workspace, which hands off to the next scene.
      const core = el.querySelector<HTMLElement>(".converge-dot")!;
      const toCore = (axis: "x" | "y") => (_i: number, t: HTMLElement) => {
        const c = core.getBoundingClientRect();
        const r = t.getBoundingClientRect();
        const cur = Number(gsap.getProperty(t, axis)) || 0;
        return axis === "x" ? cur + (c.left + c.width / 2) - (r.left + r.width / 2) : cur + (c.top + c.height / 2) - (r.top + r.height / 2);
      };
      tl.to(frags, { x: toCore("x"), y: toCore("y"), scale: 0.2, opacity: 0, rotate: 0, filter: "blur(0px)", duration: 0.26, stagger: 0.008, ease: "power2.in" }, 0.8);
      tl.fromTo(".converge-core", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.12, ease: "back.out(2)" }, 0.95);
      tl.fromTo(".converge-line", { scaleY: 0 }, { scaleY: 1, duration: 0.14, ease: "power1.in" }, 1.02);
    });
    mm.add(MQ.compact, () => {
      gsap.utils.toArray<HTMLElement>(".problem-item", el).forEach((it) => {
        gsap.from(it, { opacity: 0, y: 24, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: it, start: "top 88%" } });
      });
      gsap.utils.toArray<HTMLElement>(".frag", el).forEach((f, i) => {
        gsap.fromTo(f, { y: 18 * ((i % 3) - 1) }, { y: -18 * ((i % 3) - 1), ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="problem" className="relative bg-[var(--ink)]" aria-labelledby="problem-title">
      <div className="problem-pin relative lg:min-h-[100svh] lg:grid lg:items-center overflow-hidden">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 py-24 lg:pt-20 lg:pb-8 lg:w-full grid lg:grid-cols-[0.9fr_1.1fr] gap-12 lg:gap-16 items-center">
          <div>
            <Eyebrow className="text-[var(--fog)]">Scene 01 · The problem</Eyebrow>
            <h2 id="problem-title" className="h2 mt-5">
              Customers reach out everywhere. <span className="font-serif-i text-[var(--fog)]">Then they wait.</span>
            </h2>
            <ol className="mt-10 space-y-5">
              {PROBLEMS.map((p) => (
                <li key={p.n} className="problem-item grid grid-cols-[2.5rem_1fr] gap-x-3">
                  <span className="font-mono text-[0.78rem] text-[var(--signal)] pt-1">{p.n}</span>
                  <div>
                    <h3 className="text-[1.08rem] font-medium tracking-[-0.02em]">{p.title}</h3>
                    <p className="mt-1 text-[0.95rem] text-[var(--fog)] leading-relaxed">{p.body}</p>
                    <span className="problem-bar mt-3 block h-px w-full origin-left bg-gradient-to-r from-[var(--line-2)] to-transparent" aria-hidden="true" />
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="relative h-[420px] sm:h-[480px] lg:h-[min(72vh,640px)]" aria-hidden="true">
            <div className="absolute inset-0 rounded-[28px] border border-[var(--line)] bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.025),transparent_70%)]" />
            {/* Where the fragments end up (desktop scroll scene only). */}
            <div className="absolute left-1/2 top-[62%] hidden lg:block">
              <div className="converge-core relative opacity-0" style={{ transformOrigin: "0 0" }}>
                <span className="converge-dot absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 grid place-items-center w-[4.5rem] h-[4.5rem] rounded-full border border-[rgba(129,140,248,0.4)] bg-[rgba(129,140,248,0.08)] shadow-[0_0_70px_-6px_rgba(129,140,248,0.55)]">
                  <LogoMark className="w-9 h-9 text-[var(--snow)]" />
                </span>
                <span className="absolute left-0 bottom-[3rem] -translate-x-1/2 eyebrow !text-[0.68rem] text-[var(--signal)] whitespace-nowrap">One shared workspace</span>
              </div>
            </div>
            <span className="converge-line hidden lg:block absolute left-1/2 top-[calc(62%+2.25rem)] w-px h-[60vh] origin-top bg-gradient-to-b from-[var(--signal)] via-[var(--signal)] to-transparent" style={{ transform: "scaleY(0)" }} />
            <div className="absolute inset-0">
              {FRAGMENTS.map((f, i) => {
                const [x, y, r] = LAYOUT[i % LAYOUT.length];
                const [sx, sy] = LAYOUT_SM[i % LAYOUT_SM.length];
                return (
                  <div
                    key={i}
                    className={`frag left-[var(--sx)] top-[var(--sy)] sm:left-[var(--x)] sm:top-[var(--y)] ${i >= LAYOUT_SM.length ? "max-sm:!hidden" : ""}`}
                    style={{ ["--x" as string]: `${x}%`, ["--y" as string]: `${y}%`, ["--sx" as string]: `${sx}%`, ["--sy" as string]: `${sy}%`, transform: `rotate(${r}deg)` }}
                  >
                    <Icon ch={f.ch} />
                    <span>
                      <span className="block text-[var(--snow)] text-[0.82rem]">{f.text}</span>
                      <span className="block font-mono text-[0.66rem] text-[var(--fog)]">{f.meta}</span>
                    </span>
                    <span className="stale absolute -top-2 -right-2 rounded-full bg-[#ff6b5a] text-[#1a0503] font-mono text-[0.6rem] px-1.5 py-0.5 opacity-0">late</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
