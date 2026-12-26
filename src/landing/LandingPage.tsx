import { useEffect, useRef } from "react";
import { LazyMotion, domAnimation } from "framer-motion";
import { SplitText } from "gsap/SplitText";
import "./landing.css";
import { motion, useIsoLayoutEffect, useSmoothScroll } from "./motion";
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
    mm.add("(prefers-reduced-motion: no-preference)", () => {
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
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);
    return () => { mm.revert(); window.removeEventListener("load", refresh); };
  }, []);

  // Honour a hash on first load (e.g. /#pricing) once the layout, pins included, is ready.
  useEffect(() => {
    if (!location.hash) return;
    const id = window.setTimeout(() => document.querySelector(location.hash)?.scrollIntoView(), 300);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <LazyMotion features={domAnimation} strict>
      <div ref={root} className="lf min-h-screen">
        <a href="#main" className="skip-link">Skip to content</a>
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
    </LazyMotion>
  );
}
