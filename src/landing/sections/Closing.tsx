import { Link } from "react-router";
import { Arrow, HashLink, Logo, TrialButton } from "../components";
import { CONTACT_EMAIL, LOGIN_URL, PLAN, REGISTER_URL } from "../config";

export function FinalCta() {
  return (
    <section id="contact" className="relative bg-[var(--ink)] overflow-hidden" aria-labelledby="cta-title">
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute left-1/2 bottom-[-55%] -translate-x-1/2 w-[160%] h-[110%] rounded-[100%] bg-[radial-gradient(closest-side,rgba(99,102,241,0.28),transparent)] blur-2xl" />
        <div className="absolute inset-0 hairline-grid [mask-image:radial-gradient(ellipse_at_50%_100%,#000,transparent_60%)]" />
      </div>
      <div className="relative mx-auto max-w-[1360px] px-5 sm:px-8 pt-28 lg:pt-40 pb-20 text-center">
        <h2 id="cta-title" className="display text-[clamp(2.6rem,7vw,6.4rem)] max-w-[14ch] mx-auto">
          Your next customer is <span className="font-serif-i text-[var(--signal)]">already typing.</span>
        </h2>
        <p className="mt-6 mx-auto max-w-[36rem] text-[1.08rem] text-[var(--fog-2)] leading-relaxed">
          Set up your business in minutes and answer the next inquiry from one workspace.
        </p>
        <div data-tilt-in="up" className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
          <TrialButton to={REGISTER_URL} className="w-full sm:w-auto">
            Start your {PLAN.trialDays}-day free trial <Arrow />
          </TrialButton>
          <Link to={LOGIN_URL} className="btn-ghost w-full sm:w-auto">Sign in</Link>
        </div>

        <div data-tilt-in="up" className="mt-20 lg:mt-24 mx-auto max-w-[56rem] grid sm:grid-cols-2 gap-3 text-left">
          <div className="rounded-2xl border border-[var(--line)] bg-white/[0.02] p-6">
            <p className="eyebrow !text-[0.62rem] text-[var(--fog)]">Contact</p>
            {CONTACT_EMAIL ? (
              <>
                <p className="mt-3 text-[1.05rem] font-medium">Questions before you start?</p>
                <a href={`mailto:${CONTACT_EMAIL}`} className="mt-1 inline-flex items-center gap-2 text-[var(--signal)] hover:underline underline-offset-4">
                  {CONTACT_EMAIL} <Arrow className="w-3.5 h-3.5" />
                </a>
              </>
            ) : (
              <>
                <p className="mt-3 text-[1.05rem] font-medium">Questions before you start?</p>
                <p className="mt-1 text-[0.92rem] text-[var(--fog)] leading-relaxed">
                  The <HashLink href="#faq" className="text-[var(--snow)] underline underline-offset-4 decoration-[var(--line-2)] hover:decoration-[var(--signal)]">FAQ</HashLink> covers trials, billing, calls and integrations.
                </p>
              </>
            )}
          </div>
          <div className="rounded-2xl border border-[var(--line)] bg-white/[0.02] p-6">
            <p className="eyebrow !text-[0.62rem] text-[var(--fog)]">Existing customers</p>
            <p className="mt-3 text-[1.05rem] font-medium">Your workspace is where you left it.</p>
            <Link to={LOGIN_URL} className="mt-1 inline-flex items-center gap-2 text-[var(--signal)] hover:underline underline-offset-4">
              Sign in to LeadFlow <Arrow className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const links: [string, `#${string}`][] = [["Product", "#product"], ["How it works", "#how"], ["Workspace", "#workspace"], ["Pricing", "#pricing"], ["FAQ", "#faq"]];
  return (
    <footer className="relative bg-[var(--ink)] border-t border-[var(--line)]">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 py-12 grid gap-10 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-[22rem] text-[0.88rem] text-[var(--fog)] leading-relaxed">
            Customer communication, lead management and business automation in one workspace.
          </p>
        </div>
        <nav aria-label="Footer">
          <p className="eyebrow !text-[0.62rem] text-[var(--fog)]">Explore</p>
          <ul className="mt-4 space-y-2 text-[0.92rem]">
            {links.map(([l, h]) => (
              <li key={h}><HashLink href={h} className="text-[var(--fog-2)] hover:text-[var(--snow)]">{l}</HashLink></li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="eyebrow !text-[0.62rem] text-[var(--fog)]">Account</p>
          <ul className="mt-4 space-y-2 text-[0.92rem]">
            <li><Link to={REGISTER_URL} className="text-[var(--fog-2)] hover:text-[var(--snow)]">Start free trial</Link></li>
            <li><Link to={LOGIN_URL} className="text-[var(--fog-2)] hover:text-[var(--snow)]">Sign in</Link></li>
            {CONTACT_EMAIL && <li><a href={`mailto:${CONTACT_EMAIL}`} className="text-[var(--fog-2)] hover:text-[var(--snow)]">{CONTACT_EMAIL}</a></li>}
          </ul>
        </div>
      </div>
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 pb-10 flex flex-col sm:flex-row gap-3 justify-between text-[0.76rem] text-[var(--fog)]">
        <p>© 2026 LeadFlow AI</p>
        <p>Product screens show a demo workspace with fictional data. Interactive examples are illustrative.</p>
      </div>
    </footer>
  );
}
