import { Arrow, Check, Eyebrow, TiltCard, TrialButton } from "../components";
import { PLAN, REGISTER_URL } from "../config";
import { PRICING_INCLUDES } from "../content";

const TRIAL_STEPS = [
  { t: "Create your account", d: "Register and set up your business: services, hours and the answers your assistant should know." },
  { t: `Start your ${PLAN.trialDays}-day trial`, d: "Start LeadFlow Pro from Settings → Billing. Stripe Checkout collects your payment details; nothing is charged during the trial." },
  { t: "Keep it, or cancel", d: `After ${PLAN.trialDays} days the plan is $${PLAN.priceUsd}/month. Cancel from Billing before then and you won't be charged.` },
];

export default function Pricing() {
  return (
    <section id="pricing" className="relative bg-[var(--ink)] overflow-hidden" aria-labelledby="pricing-title">
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute left-[62%] top-[45%] -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] max-w-[140vw] bg-[radial-gradient(closest-side,rgba(129,140,248,0.13),transparent)]" />
        <div className="absolute inset-0 hairline-grid opacity-50 [mask-image:radial-gradient(ellipse_at_60%_50%,#000,transparent_70%)]" />
      </div>
      <div className="relative mx-auto max-w-[1360px] px-5 sm:px-8 py-24 lg:py-32 grid lg:grid-cols-[1fr_1.05fr] gap-14 lg:gap-20 items-center">
        <div>
          <Eyebrow className="text-[var(--signal)]">Pricing</Eyebrow>
          <h2 id="pricing-title" className="h2 mt-5">
            One plan. <span className="font-serif-i">The whole workspace.</span>
          </h2>
          <p className="mt-5 text-[1.05rem] text-[var(--fog-2)] leading-relaxed max-w-[34rem]">
            No tiers to compare and no features held back. Every account gets the full product.
          </p>
          <ol data-tilt-in="left" className="mt-10 space-y-6">
            {TRIAL_STEPS.map((s, i) => (
              <li key={s.t} className="grid grid-cols-[2.25rem_1fr] gap-3">
                <span className="grid place-items-center w-8 h-8 rounded-full border border-[var(--line-2)] font-mono text-[0.72rem] text-[var(--signal)]" aria-hidden="true">{i + 1}</span>
                <div>
                  <h3 className="font-medium tracking-[-0.02em]">{s.t}</h3>
                  <p className="mt-1 text-[0.92rem] text-[var(--fog)] leading-relaxed">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div data-tilt-in="right" className="relative">
          <TiltCard max={6} className="rounded-[30px]" glare="rgba(129,140,248,0.2)">
          <div className="absolute -inset-px rounded-[30px] bg-gradient-to-b from-[rgba(129,140,248,0.55)] via-[rgba(129,140,248,0.08)] to-[rgba(255,255,255,0.06)]" aria-hidden="true" />
          <div className="relative rounded-[29px] bg-[linear-gradient(180deg,#131318,#09090b)] p-7 sm:p-10">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-[1.35rem] font-medium tracking-[-0.03em]">{PLAN.name}</h3>
              <span className="rounded-full bg-[rgba(129,140,248,0.12)] text-[var(--signal)] text-[0.74rem] font-medium px-3 py-1">First {PLAN.trialDays} days free</span>
            </div>
            <div className="mt-6 flex items-end gap-2">
              <span className="text-[4.5rem] sm:text-[5.5rem] leading-[0.85] font-medium tracking-[-0.05em]">${PLAN.priceUsd}</span>
              <span className="pb-2 text-[var(--fog)]">USD / month</span>
            </div>
            <p className="mt-3 text-[0.9rem] text-[var(--fog)]">Billed monthly through Stripe after your trial. Cancel anytime.</p>

            <TrialButton to={REGISTER_URL} className="mt-8 w-full">
              Start your {PLAN.trialDays}-day free trial <Arrow />
            </TrialButton>

            <div className="mt-8 grid grid-cols-3 gap-2 text-center">
              {[
                [PLAN.leads, "leads"],
                [PLAN.seats, "team seats"],
                [PLAN.callMinutes, "call minutes / mo"],
              ].map(([n, l]) => (
                <div key={l} className="rounded-xl border border-[var(--line)] py-3 px-1">
                  <p className="text-[1.25rem] font-medium tracking-[-0.03em]">{n}</p>
                  <p className="text-[0.7rem] text-[var(--fog)] mt-0.5">{l}</p>
                </div>
              ))}
            </div>

            <ul className="mt-8 grid sm:grid-cols-2 gap-x-6 gap-y-2.5">
              {PRICING_INCLUDES.map((f) => (
                <li key={f} className="flex gap-2.5 text-[0.88rem] text-[var(--fog-2)]">
                  <Check className="w-4 h-4 mt-0.5 shrink-0 text-[var(--signal)]" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 rounded-2xl border border-[var(--line)] bg-white/[0.02] p-4 text-[0.82rem] leading-relaxed text-[var(--fog)]">
              <p className="text-[var(--fog-2)] font-medium">Third-party usage is billed separately</p>
              <p className="mt-1">
                SMS, phone numbers and calls run on Twilio, AI replies on OpenAI, and outbound email on an SMTP provider. You connect your own accounts in Settings, and those providers bill their usage directly. It isn't included in the ${PLAN.priceUsd} subscription.
              </p>
            </div>
          </div>
          </TiltCard>
        </div>
      </div>
    </section>
  );
}
