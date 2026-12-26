import { Eyebrow } from "../components";
import { FAQ } from "../content";

export default function Faq() {
  return (
    <section id="faq" className="paper on-paper relative" aria-labelledby="faq-title">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 py-24 lg:py-32 grid lg:grid-cols-[0.8fr_1.2fr] gap-12 lg:gap-20">
        <div className="lg:sticky lg:top-28 self-start">
          <Eyebrow className="text-[var(--signal-deep)]">Questions</Eyebrow>
          <h2 id="faq-title" className="h2 mt-5">
            Straight answers <span className="font-serif-i">before you start.</span>
          </h2>
          <p className="mt-5 text-[1rem] text-[var(--paper-fog)] leading-relaxed max-w-[26rem]">
            What LeadFlow does, what it costs, and what it doesn't do yet.
          </p>
        </div>
        <div className="border-t border-[rgba(13,18,16,0.12)]">
          {FAQ.map((f, i) => (
            <details key={f.q} className="faq group border-b border-[rgba(13,18,16,0.12)]" open={i === 0}>
              <summary className="flex items-center justify-between gap-6 py-5 sm:py-6 text-[1.08rem] sm:text-[1.18rem] font-medium tracking-[-0.02em]">
                <h3>{f.q}</h3>
                <span className="faq-icon grid place-items-center w-8 h-8 shrink-0 rounded-full border border-[rgba(13,18,16,0.16)]" aria-hidden="true">
                  <svg viewBox="0 0 16 16" className="w-3.5 h-3.5"><path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                </span>
              </summary>
              <p className="pb-6 pr-12 text-[0.98rem] leading-relaxed text-[var(--paper-fog)]">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
