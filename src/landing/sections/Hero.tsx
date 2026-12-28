import { useEffect, useRef, useState } from "react";
import { Arrow, HashLink, TrialButton } from "../components";
import { REGISTER_URL, PLAN } from "../config";
import { motion, prefersReducedMotion } from "../motion";
import type { CoreSceneApi, Tier } from "../three/coreScene";

// The four stages of the story the hero tells, as the product shows them (fictional customer).
const CARDS = [
  { k: "in", label: "Inbound SMS", tone: "indigo", title: "(614) 555-0171", body: "Do you do move-out cleans? 3 bed 2 bath, hoping for Saturday.", pos: "left-[-6%] top-[14%] lg:left-[-3%] lg:top-[10%]" },
  { k: "ai", label: "AI reply · from your knowledge base", tone: "signal", title: "Sent on the same channel", body: "Yes! For a 3 bed / 2 bath most quotes land between $380 and $460…", pos: "right-[-4%] top-[6%] lg:right-[-2%]" },
  { k: "crm", label: "Customer profile", tone: "indigo", title: "New contact saved", body: "Thread linked · activity logged", pos: "left-[-2%] bottom-[16%] lg:left-[-2%]" },
  { k: "task", label: "Follow-up task", tone: "amber", title: "Follow up with Maria", body: "Due tomorrow · assigned to Dana", pos: "right-[0%] bottom-[8%] lg:right-[-2%]" },
] as const;

function detectTier(): Tier | null {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return null;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const mem = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 4;
  if (window.innerWidth < 768 || mem < 4 || cores < 4 || (coarse && cores < 6)) return null;
  if (coarse) return "low";
  if (cores >= 8 && mem >= 8) return "high";
  return "medium";
}

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

function HeroCore() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  const [stage, setStage] = useState(-1); // -1: all cards visible (server render / no JS / reduced motion)

  // Card sequence: inbound → AI reply → organized → follow-up, looping.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let i = 0;
    const stageEl = stageRef.current!;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(stageEl);
    const first = requestAnimationFrame(() => setStage(0));
    const id = window.setInterval(() => { if (!visible || document.hidden) return; i = (i + 1) % (CARDS.length + 1); setStage(i); }, 2300);
    return () => { observer.disconnect(); cancelAnimationFrame(first); window.clearInterval(id); };
  }, []);

  // WebGL scene: loaded after first paint, only where it will run well.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const tier = detectTier();
    if (!tier) return;
    const canvas = canvasRef.current!;
    const stageEl = stageRef.current!;
    let api: CoreSceneApi | null = null;
    let disposed = false;
    const cleanups: (() => void)[] = [];

    const start = () => {
      if (disposed || !webglAvailable() || stageEl.getBoundingClientRect().bottom < 0) return;
      import("../three/coreScene").then(({ createCoreScene }) => {
        if (disposed) return;
        api = createCoreScene(canvas, {
          tier,
          onReady: () => !disposed && setLive(true),
          onSlow: () => { setLive(false); window.setTimeout(() => { api?.dispose(); api = null; }, 1300); },
        });
        // Cursor-responsive lighting and tilt.
        if (window.matchMedia("(pointer: fine)").matches) {
          const onMove = (e: PointerEvent) => {
            const r = stageEl.getBoundingClientRect();
            api?.setPointer((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2), (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2));
          };
          const resetPointer = () => api?.setPointer(0, 0);
          document.documentElement.addEventListener("pointerleave", resetPointer);
          cleanups.push(() => document.documentElement.removeEventListener("pointerleave", resetPointer));
          window.addEventListener("pointermove", onMove, { passive: true });
          cleanups.push(() => window.removeEventListener("pointermove", onMove));
        }
        // Pause when off-screen or the tab is hidden.
        let visible = true;
        const io = new IntersectionObserver(([e]) => {
          visible = e.isIntersecting;
          api?.setActive(visible && !document.hidden);
        });
        io.observe(stageEl);
        const onVis = () => api?.setActive(visible && !document.hidden);
        document.addEventListener("visibilitychange", onVis);
        cleanups.push(() => { io.disconnect(); document.removeEventListener("visibilitychange", onVis); });
        // Scroll: camera dolly as the hero leaves the viewport.
        const { ScrollTrigger } = motion();
        const st = ScrollTrigger.create({ trigger: "#top", start: "top top", end: "bottom top", onUpdate: (self) => api?.setScroll(self.progress) });
        cleanups.push(() => st.kill());
      }).catch(() => { if (!disposed) setLive(false); });
    };

    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    const idle = w.requestIdleCallback ? w.requestIdleCallback(start, { timeout: 1600 }) : window.setTimeout(start, 700);
    return () => {
      disposed = true;
      if (w.cancelIdleCallback) w.cancelIdleCallback(idle); else window.clearTimeout(idle);
      cleanups.forEach((c) => c());
      api?.dispose();
    };
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-[min(68vw,28svh)] sm:max-w-[min(45svh,460px)] lg:max-w-none">
      <div ref={stageRef} className="core-stage core-mask">
        <img
          src="/landing/core-poster.webp"
          srcSet="/landing/core-small.webp 560w, /landing/core-poster.webp 1200w"
          sizes="(max-width: 767px) 260px, 630px"
          alt=""
          width={1200}
          height={1200}
          loading="lazy" fetchPriority="high"
          decoding="async"
          className={`breathe transition-opacity duration-1000 ${live ? "opacity-0" : "opacity-100"}`}
        />
        <canvas ref={canvasRef} className={`core-canvas ${live ? "is-live" : ""}`} aria-hidden="true" />
      </div>
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {CARDS.map((c, i) => (
          <div key={c.k} className={`sig-card hidden sm:block ${c.pos}`} data-on={stage === -1 || stage === i || stage === CARDS.length ? "true" : "false"}>
            <div className="flex items-center gap-2 mb-1">
              <span className={`w-1.5 h-1.5 rounded-full ${c.tone === "amber" ? "bg-[var(--amber)]" : c.tone === "signal" ? "bg-[var(--signal)]" : "bg-[#c7d2fe]"}`} />
              <span className="eyebrow !text-[0.62rem] text-[var(--fog)]">{c.label}</span>
            </div>
            <p className="text-[var(--snow)] font-medium text-[0.82rem]">{c.title}</p>
            <p className="mt-0.5">{c.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden" aria-labelledby="hero-title">
      {/* Atmosphere */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute inset-0 hairline-grid [mask-image:radial-gradient(ellipse_at_70%_40%,#000_10%,transparent_65%)]" />
        <div className="absolute left-1/2 -bottom-[30%] w-[140%] h-[70%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(closest-side,rgba(99,102,241,0.22),transparent)] blur-2xl" />
        <div className="absolute right-[-10%] top-[10%] w-[60%] h-[70%] bg-[radial-gradient(closest-side,rgba(129,140,248,0.08),transparent)]" />
        <div className="absolute inset-x-0 bottom-0 h-[28%] bg-gradient-to-b from-transparent to-[var(--ink)]" />
      </div>

      <div className="relative mx-auto max-w-[1360px] px-5 sm:px-8 pt-20 sm:pt-28 lg:pt-24 pb-14 lg:pb-10 min-h-[100svh] grid lg:grid-cols-[1.02fr_1fr] items-center gap-4 sm:gap-6 lg:gap-4">
        <div className="relative z-10 order-2 lg:order-1 text-center lg:text-left">
          <p className="eyebrow text-[var(--signal)] rise" style={{ ["--d" as string]: "0.05s" }}>
            Customer communication · CRM · Automation
          </p>
          <h1 id="hero-title" className="display mt-5 text-[clamp(2.5rem,11vw,3rem)] sm:text-[clamp(2.9rem,6.7vw,6.4rem)]">
            <span className="block rise" style={{ ["--d" as string]: "0.12s" }}>Every conversation.</span>
            <span className="block rise" style={{ ["--d" as string]: "0.22s" }}>
              A new <span className="font-serif-i text-[var(--signal)] text-[1.08em] tracking-[-0.02em]">opportunity.</span>
            </span>
          </h1>
          <p className="mt-6 mx-auto lg:mx-0 max-w-[34rem] text-[1.06rem] sm:text-[1.16rem] leading-relaxed text-[var(--fog-2)] rise" style={{ ["--d" as string]: "0.34s" }}>
            See texts, emails and calls in one workspace. Turn inquiries into leads, draft replies with AI and automate follow-ups.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 rise" style={{ ["--d" as string]: "0.44s" }}>
            <TrialButton to={REGISTER_URL} className="w-full sm:w-auto">
              Start your {PLAN.trialDays}-day free trial <Arrow />
            </TrialButton>
            <HashLink href="#product" className="btn-ghost w-full sm:w-auto">Explore LeadFlow</HashLink>
          </div>
          <p className="mt-4 text-[0.82rem] text-[var(--fog)] rise" style={{ ["--d" as string]: "0.52s" }}>
            ${PLAN.priceUsd}/month after the trial · Cancel anytime from Billing
          </p>
        </div>

        <div className="relative order-1 lg:order-2" style={{ ["--d" as string]: "0.1s" }}>
          <HeroCore />
        </div>
      </div>

      <HashLink
        href="#problem"
        className="hidden lg:flex absolute left-1/2 -translate-x-1/2 bottom-6 flex-col items-center gap-3 text-[var(--fog)] hover:text-[var(--snow)] transition-colors"
      >
        <span className="eyebrow !text-[0.64rem]">Scroll · see how it works</span>
        <span className="relative block w-px h-10 bg-[var(--line-2)] overflow-hidden" aria-hidden="true">
          <span className="scroll-line absolute inset-0 bg-[var(--signal)]" />
        </span>
      </HashLink>
    </section>
  );
}
