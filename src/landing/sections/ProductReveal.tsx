import { useRef } from "react";
import { BrowserBar, Eyebrow, Shot } from "../components";
import { MQ, motion, useIsoLayoutEffect } from "../motion";

// Panels cropped from the same dashboard screenshot, placed at their exact positions (CSS px of
// the 1440×900 capture). They float above the base at different depths, then settle flush.
const LAYERS = [
  { name: "dash-sidebar", box: [0, 0, 240, 900], z: 70, alt: "" },
  { name: "dash-stats", box: [272, 189, 1134, 192], z: 150, alt: "" },
  { name: "dash-tasks", box: [272, 413, 745, 377], z: 110, alt: "" },
  { name: "dash-status", box: [1051, 413, 355, 287], z: 190, alt: "" },
] as const;

const NOTES = [
  { text: "Open conversations, tasks and calls at a glance", style: { left: "40%", top: "17%" } },
  { text: "Today's priority follow-ups", style: { left: "22%", top: "62%" } },
  { text: "SMS, email routing and AI auto-reply status", style: { left: "73%", top: "50%" } },
];

export default function ProductReveal() {
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const { gsap } = motion();
    const mm = gsap.matchMedia();
    const flat = { rotateX: 0, rotateZ: 0, rotateY: 0, scale: 1, y: 0 };
    mm.add(MQ.desktop, () => {
      // Start: the copy reads at the top while the product lies tilted below it. Scrolling lifts
      // the copy away and stands the product up until it fills the screen, flush and readable.
      // The full-screen "scene" layout only exists while this animation does, so without JS, before
      // hydration and with reduced motion the section is a plain stacked layout.
      el.classList.add("is-scene");
      const tilt = { rotateX: 52, rotateZ: -26, rotateY: 6, scale: 0.66, y: () => window.innerHeight * 0.37 };
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "+=160%", scrub: 0.36, pin: ".reveal-pin", anticipatePin: 1, invalidateOnRefresh: true },
      });
      tl.fromTo(".reveal-stream", { scaleY: 1, opacity: 1 }, { scaleY: 0, opacity: 0, duration: 0.2 }, 0);
      tl.to(".reveal-copy", { y: -70, opacity: 0, duration: 0.18, ease: "power1.in" }, 0.22);
      tl.fromTo(".reveal-frame", tilt, { ...flat, duration: 0.7, ease: "power2.inOut" }, 0.05);
      gsap.utils.toArray<HTMLElement>(".reveal-layer", el).forEach((l) => {
        const z = Number(l.dataset.z);
        tl.fromTo(l, { z, boxShadow: "0 40px 80px -20px rgba(0,0,0,0.55)" }, { z: 0, boxShadow: "0 0 0 0 rgba(0,0,0,0)", duration: 0.55, ease: "power2.inOut" }, 0.2);
      });
      tl.fromTo(".reveal-sweep", { xPercent: -120 }, { xPercent: 120, duration: 0.35 }, 0.62);
      tl.fromTo(".reveal-note", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.08, stagger: 0.06 }, 0.8);
      tl.to(".reveal-note", { opacity: 0, y: -6, duration: 0.08 }, 1.08);
      tl.to({}, { duration: 0.12 });
      return () => el.classList.remove("is-scene");
    });
    mm.add(MQ.compact, () => {
      gsap.fromTo(".reveal-frame", { rotateX: 38, rotateZ: -12, scale: 0.88, y: 0 }, { ...flat, ease: "none", scrollTrigger: { trigger: ".reveal-frame", start: "top 95%", end: "center 55%", scrub: true } });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="product" className="relative bg-[var(--ink)]" aria-labelledby="reveal-title">
      <div className="reveal-pin relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute left-1/2 top-[55%] -translate-x-1/2 -translate-y-1/2 w-[110%] h-[90%] bg-[radial-gradient(closest-side,rgba(40,120,255,0.10),transparent)]" />
          <div className="absolute left-1/2 top-[60%] -translate-x-1/2 -translate-y-1/2 w-[70%] h-[60%] bg-[radial-gradient(closest-side,rgba(129,140,248,0.10),transparent)]" />
        </div>
        {/* Continues the line the problem scene ends on (same x as the centre of its stage). */}
        <span className="reveal-stream absolute top-0 w-px h-[26vh] origin-top bg-gradient-to-b from-[var(--signal)] to-transparent" style={{ left: "min(calc(72.5% + 3.2px), calc(50% + 309.2px))" }} aria-hidden="true" />

        <div className="reveal-inner relative mx-auto max-w-[1360px] px-5 sm:px-8 pt-24 pb-20 lg:pb-28 flex flex-col">
          <div className="reveal-copy relative text-center max-w-[46rem] mx-auto">
            <Eyebrow className="justify-center text-[var(--signal)]">Scene 02 · The transformation</Eyebrow>
            <h2 id="reveal-title" className="h2 mt-5">
              Now every conversation <span className="font-serif-i">has a home.</span>
            </h2>
            <p className="mt-5 text-[1.05rem] text-[var(--fog-2)] leading-relaxed">
              LeadFlow pulls texts, emails, calls and follow-ups into one workspace your whole team can see, so nothing depends on who happened to pick up the phone.
            </p>
          </div>

          <div className="reveal-stage mt-10 lg:mt-12 [perspective:2200px] w-full max-w-[1120px] mx-auto">
            <div className="reveal-frame relative [transform-style:preserve-3d] will-change-transform origin-center">
              <div className="reveal-shell relative rounded-[14px] bg-[#fcfcfd] [transform-style:preserve-3d] shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_50px_140px_-30px_rgba(0,0,0,0.85),0_0_90px_-20px_rgba(129,140,248,0.14)]">
                <div className="rounded-t-[14px] overflow-hidden"><BrowserBar path="/dashboard" /></div>
                <div className="relative [transform-style:preserve-3d]">
                  <Shot
                    name="dashboard"
                    alt="The LeadFlow dashboard for a demo cleaning business, showing totals for leads, open conversations, pending tasks, appointments, calls and messages, priority tasks and system status"
                    sizes="(min-width: 1180px) 1120px, 94vw"
                    className="rounded-b-[14px]"
                  />
                  {LAYERS.map((l) => {
                    const [x, y, w, h] = l.box;
                    return (
                      <div
                        key={l.name}
                        className="reveal-layer absolute hidden lg:block will-change-transform rounded-[6px] overflow-hidden"
                        data-z={l.z}
                        style={{ left: `${(x / 1440) * 100}%`, top: `${(y / 900) * 100}%`, width: `${(w / 1440) * 100}%`, height: `${(h / 900) * 100}%` }}
                        aria-hidden="true"
                      >
                        <Shot name={l.name} alt="" sizes="(min-width: 1180px) 900px, 60vw" className="!h-full object-cover" />
                      </div>
                    );
                  })}
                  <div className="absolute inset-0 overflow-hidden rounded-b-[14px] pointer-events-none" style={{ transform: "translateZ(1px)" }} aria-hidden="true">
                    <div className="reveal-sweep hidden lg:block absolute inset-y-0 w-[30%] bg-gradient-to-r from-transparent via-[rgba(129,140,248,0.14)] to-transparent" />
                  </div>
                </div>
              </div>
              {NOTES.map((n) => (
                <span key={n.text} className="reveal-note hidden lg:flex absolute items-center gap-2 rounded-full bg-[rgba(9,9,11,0.92)] backdrop-blur-md border border-[var(--line-2)] px-3 py-1.5 text-[0.75rem] text-[var(--snow)] shadow-xl" style={n.style}>
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--signal)]" aria-hidden="true" />
                  {n.text}
                </span>
              ))}
            </div>
          </div>
          <p className="mt-6 text-center text-[0.75rem] text-[var(--fog)]">Real product screen · demo workspace with fictional data</p>
        </div>
      </div>
    </section>
  );
}
