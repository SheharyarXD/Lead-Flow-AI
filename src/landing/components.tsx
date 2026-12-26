import { useRef, type ReactNode, type AnchorHTMLAttributes, type ImgHTMLAttributes } from "react";
import { Link } from "react-router";
import { useMagnetic, scrollToHash } from "./motion";
import { SHOTS } from "./content";

export function LogoMark({ className = "w-7 h-7" }: { className?: string }) {
  // A core with one incoming stream: the product idea in a glyph.
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <circle cx="19" cy="16" r="7.2" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="19" cy="16" r="2.6" fill="#8cff5a" />
      <path d="M2.5 9.5c5.5 0 7.5 6.5 12.8 6.5" fill="none" stroke="#8cff5a" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M2.5 22.5c3.4 0 5.2-2.2 7.4-3.9" fill="none" stroke="currentColor" strokeOpacity=".45" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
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
