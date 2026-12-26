import { useEffect, useRef } from "react";
import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import { SplitText } from "gsap/SplitText";
import "./landing.css";
import { motion, useIsoLayoutEffect, useSmoothScroll } from "./motion";
import BladeCursor from "./BladeCursor";
import Nav from "./sections/Nav";
import Hero from "./sections/Hero";
import Problem from "./sections/Problem";
import ProductReveal from "./sections/ProductReveal";
import ConversationDemo from "./sections/ConversationDemo";
import Workspace from "./sections/Workspace";
import AutomationFlow from "./sections/AutomationFlow";
import Industries from "./sections/Industries";
import Pricing from "./sections/Pricing";
import Faq from "./sections/Faq";
import { FinalCta, Footer } from "./sections/Closing";

export default function LandingPage() {
  const root = useRef<HTMLDivElement>(null);
  useSmoothScroll();

  // Staggered line reveals for section headings (GSAP SplitText + ScrollTrigger).
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const { gsap, ScrollTrigger } = motion();
    gsap.registerPlugin(SplitText);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const splits = gsap.utils.toArray<HTMLElement>("h2.h2", el).map((h) =>
        SplitText.create(h, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 105,
              duration: 1.05,
              ease: "expo.out",
              stagger: 0.09,
              scrollTrigger: { trigger: h, start: "top 86%", once: true },
            }),
        }),
      );
      return () => splits.forEach((s) => s.revert());
    });
    const refresh = () => { if (el.isConnected) ScrollTrigger.refresh(); };
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);
    return () => { mm.revert(); window.removeEventListener("load", refresh); };
  }, []);

  // 3D scroll entrances, the product reveal's move applied wherever data-tilt-in is set:
  // up (stands up from lying flat), left / right (swings in from the side). Scrubbed, so it
  // follows the scroll in both directions; lighter on small screens; off with reduced motion.
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const { gsap } = motion();
    const FROM: Record<string, gsap.TweenVars> = {
      up: { rotateX: 32, rotateY: 0, x: 0, y: 90, scale: 0.88, transformOrigin: "50% 100%" },
      left: { rotateX: 6, rotateY: 28, x: -80, y: 0, scale: 0.9, transformOrigin: "0% 50%" },
      right: { rotateX: 6, rotateY: -28, x: 80, y: 0, scale: 0.9, transformOrigin: "100% 50%" },
    };
    const mm = gsap.matchMedia();
    mm.add({ wide: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)", narrow: "(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)" }, (ctx) => {
      const k = ctx.conditions?.wide ? 1 : 0.45;
      gsap.utils.toArray<HTMLElement>("[data-tilt-in]", el).forEach((t) => {
        const f = FROM[t.dataset.tiltIn ?? "up"] ?? FROM.up;
        gsap.fromTo(
          t,
          { rotateX: Number(f.rotateX) * k, rotateY: Number(f.rotateY) * k, x: Number(f.x) * k, y: Number(f.y) * k, scale: 1 - (1 - Number(f.scale)) * k, opacity: 0.94, transformOrigin: f.transformOrigin, transformPerspective: 1400 },
          { rotateX: 0, rotateY: 0, x: 0, y: 0, scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: t, start: "top 96%", end: "top 60%", scrub: 0.32 } },
        );
      });
    });
    return () => mm.revert();
  }, []);

  // Honour a hash on first load (e.g. /#pricing) once the layout, pins included, is ready.
  useEffect(() => {
    if (!location.hash) return;
    const id = window.setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView(), 300);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <MotionConfig reducedMotion="user"><LazyMotion features={domAnimation} strict>
      <div ref={root} className="lf min-h-screen">
        <a href="#main" className="skip-link">Skip to content</a>
        <BladeCursor />
        <Nav />
        <main id="main">
          <Hero />
          <Problem />
          <ProductReveal />
          <ConversationDemo />
          <Workspace />
          <AutomationFlow />
          <Industries />
          <Pricing />
          <Faq />
          <FinalCta />
        </main>
        <Footer />
      </div>
    </LazyMotion></MotionConfig>
  );
}
