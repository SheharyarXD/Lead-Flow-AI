import { PhoneCall } from "lucide-react";
import { useRef, type ReactNode, type AnchorHTMLAttributes, type ImgHTMLAttributes, type PointerEvent } from "react";
import { m, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Link } from "react-router";
import { useMagnetic, scrollToHash, prefersReducedMotion } from "./motion";
import { SHOTS } from "./content";

export function LogoMark({ className = "w-7 h-7" }: { className?: string }) {
  // Same mark as the app's sidebar: a phone-call glyph on LeadFlow indigo.
  return (
    <span className={`inline-grid place-items-center shrink-0 rounded-[28%] bg-[#4f46e5] text-white shadow-[0_2px_10px_rgba(79,70,229,0.45)] ${className}`} aria-hidden="true">
      <PhoneCall className="w-[58%] h-[58%]" strokeWidth={2.5} />
    </span>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 font-semibold tracking-[-0.03em] text-[1.06rem] ${className}`}>
      <LogoMark />
      <span>
        LeadFlow<span className="text-[var(--fog)] font-normal"> AI</span>
      </span>
    </span>
  );
}

export function Arrow({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true" focusable="false">
      <path d="M3 8h9.5M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Primary call to action into the real registration flow, with a magnetic pull on desktop. */
// Leans toward the pointer in 3D with a soft light that follows the cursor (mouse only, and never
// with reduced motion). Touch and keyboard users get the card at rest.
export function TiltCard({ children, className = "", max = 7, glare = "rgba(129,140,248,0.16)" }: { children: ReactNode; className?: string; max?: number; glare?: string }) {
  const px = useMotionValue(0.5), py = useMotionValue(0.5), lit = useMotionValue(0);
  const spring = { stiffness: 160, damping: 18, mass: 0.6 };
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring);
  const gx = useTransform(px, (v) => `${v * 100}%`), gy = useTransform(py, (v) => `${v * 100}%`);
  const opacity = useSpring(lit, { stiffness: 200, damping: 30 });
  const background = useMotionTemplate`radial-gradient(520px circle at ${gx} ${gy}, ${glare}, transparent 45%)`;
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width); py.set((e.clientY - r.top) / r.height); lit.set(1);
  };
  const leave = () => { px.set(0.5); py.set(0.5); lit.set(0); };
  return (
    <m.div onPointerMove={move} onPointerLeave={leave} style={{ rotateX, rotateY, transformPerspective: 1200 }} className={`relative ${className}`}>
      {children}
      <m.div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]" style={{ background, opacity }} />
    </m.div>
  );
}

export function TrialButton({ to, children, className = "", ...rest }: { to: string; children: ReactNode; className?: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const ref = useRef<HTMLAnchorElement>(null);
  useMagnetic(ref);
  return (
    <Link ref={ref} to={to} className={`btn-primary ${className}`} {...rest}>
      {children}
    </Link>
  );
}

/** In-page anchor that cooperates with smooth scrolling and moves focus to the target. */
export function HashLink({ href, children, className = "", onNavigate, ...rest }: { href: `#${string}`; children: ReactNode; className?: string; onNavigate?: () => void } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <a
      href={href}
      className={className}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        onNavigate?.();
        scrollToHash(href);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

/** A genuine product screenshot (demo workspace, fictional data) as AVIF/WebP with responsive sizes. */
export function Shot({ name, alt, sizes, eager = false, className = "", ...rest }: { name: string; alt: string; sizes: string; eager?: boolean; className?: string } & Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet">) {
  const meta = SHOTS[name];
  const set = (ext: string) => meta.widths.map((w) => `/landing/shots/${name}-${w}.${ext} ${w}w`).join(", ");
  const fallbackW = meta.widths[0];
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img
        src={`/landing/shots/${name}-${fallbackW}.webp`}
        alt={alt}
        width={meta.w}
        height={meta.h}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={`block w-full h-auto ${className}`}
        {...rest}
      />
    </picture>
  );
}

export function BrowserBar({ path }: { path: string }) {
  return (
    <div className="shot-bar" aria-hidden="true">
      <i /><i /><i />
      <span className="ml-3 font-mono tracking-tight">learnleadflow.com{path}</span>
    </div>
  );
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`eyebrow flex items-center gap-2.5 ${className}`}>
      <span className="inline-block w-1.5 h-1.5 rounded-full bg-current opacity-80" aria-hidden="true" />
      {children}
    </p>
  );
}

export function Check({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true" focusable="false">
      <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
