import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Arrow, HashLink, Logo } from "../components";
import { LOGIN_URL, REGISTER_URL } from "../config";

const LINKS: [string, `#${string}`][] = [["Product", "#product"], ["How it works", "#how"], ["Workspace", "#workspace"], ["Pricing", "#pricing"], ["FAQ", "#faq"]];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [overPaper, setOverPaper] = useState(false);
  const [open, setOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const progress = useRef<SVGCircleElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // The bar takes the tone of the section beneath it: dark over ink, light over paper.
    let raf = 0;
    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > 24);
      setPastHero(window.scrollY >= window.innerHeight - 64);
      if (progress.current) {
        const range = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        progress.current.style.strokeDashoffset = String(100 - 100 * Math.min(1, Math.max(0, window.scrollY / range)));
      }
      let paper = false;
      for (const s of document.querySelectorAll<HTMLElement>(".lf .paper")) {
        const r = s.getBoundingClientRect();
        if (r.top <= 32 && r.bottom >= 32) { paper = true; break; }
      }
      setOverPaper(paper);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);
  const light = overPaper && !open;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); menuBtn.current?.focus(); } };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("a")?.focus();
    return () => { document.removeEventListener("keydown", onKey); document.documentElement.style.overflow = ""; };
  }, [open]);

  return (
    <>
    <header
      data-tone={light ? "light" : "dark"}
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,color] duration-500 border-b ${
        light ? "bg-[rgba(244,244,245,0.8)] backdrop-blur-xl border-[rgba(9,9,11,0.08)] text-[var(--ink)]" : scrolled || open ? "bg-[rgba(9,9,11,0.72)] backdrop-blur-xl border-[var(--line)]" : "bg-transparent border-transparent"
      }`}
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        <Link to="/" className="shrink-0" aria-label="LeadFlow AI home">
          <Logo />
        </Link>
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1 text-[0.9rem]">
            {LINKS.map(([l, h]) => (
              <li key={h}><HashLink href={h} className={`px-3 py-2 rounded-full transition-colors ${light ? "text-[#3f3f46] hover:text-[var(--ink)]" : "text-[var(--fog-2)] hover:text-[var(--snow)]"}`}>{l}</HashLink></li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link to={LOGIN_URL} className={`hidden sm:inline-flex h-10 items-center px-4 rounded-full text-[0.9rem] transition-colors ${light ? "text-[#3f3f46] hover:text-[var(--ink)]" : "text-[var(--fog-2)] hover:text-[var(--snow)]"}`}>Sign in</Link>
          <Link to={REGISTER_URL} className={`hidden sm:inline-flex h-10 items-center gap-2 px-4 rounded-full text-[0.9rem] font-medium transition-colors ${light ? "bg-[var(--ink)] text-[var(--paper)] hover:bg-black" : "bg-[var(--snow)] text-[var(--ink)] hover:bg-white"}`}>
            Start free trial <Arrow className="w-3.5 h-3.5" />
          </Link>
          <button
            ref={menuBtn}
            type="button"
            className={`lg:hidden grid place-items-center w-10 h-10 rounded-full border transition-colors ${light ? "border-[rgba(9,9,11,0.18)]" : "border-[var(--line-2)]"}`}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 16 16" className="w-4 h-4" aria-hidden="true">
              {open ? <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /> : <path d="M2.5 5.5h11M2.5 10.5h11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />}
            </svg>
          </button>
        </div>
      </div>
      <div id="mobile-menu" ref={panel} hidden={!open} className="lg:hidden h-[calc(100svh-4rem)] overflow-y-auto border-t border-[var(--line)] bg-[var(--ink)]">
        <nav aria-label="Mobile" className="px-5 sm:px-8 py-6">
          <ul className="space-y-1">
            {LINKS.map(([l, h]) => (
              <li key={h}>
                <HashLink href={h} onNavigate={() => { document.documentElement.style.overflow = ""; setOpen(false); }} className="flex items-center justify-between py-4 text-[1.5rem] tracking-[-0.03em] border-b border-[var(--line)]">
                  {l} <Arrow className="w-4 h-4 text-[var(--fog)]" />
                </HashLink>
              </li>
            ))}
          </ul>
          <div className="mt-8 grid gap-3">
            <Link to={REGISTER_URL} className="btn-primary">Start your free trial <Arrow /></Link>
            <Link to={LOGIN_URL} className="btn-ghost">Sign in</Link>
          </div>
        </nav>
      </div>
    </header>
    <HashLink
      href="#top"
      aria-label="Back to top"
      className="back-to-top"
      data-visible={pastHero && !open}
      tabIndex={pastHero && !open ? 0 : -1}
    >
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="22" stroke="#ffffff38" />
        <circle ref={progress} cx="24" cy="24" r="22" pathLength="100" strokeDasharray="100"
          strokeWidth="2.5" stroke="#a99bff" strokeLinecap="round" transform="rotate(-90 24 24)" />
        <path d="M24 33V15M16 23l8-8 8 8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </HashLink>
    </>
  );
}
