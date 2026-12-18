import { ShieldCheck } from 'lucide-react';
import { MVP_STATS } from '../data/curriculum';

export function StatsSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-b border-[#263244]/80 bg-[#111827] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#06B6D4]">
              Planned MVP Scope
            </p>
            <h2
              id="about-heading"
              className="mt-1.5 text-2xl font-bold tracking-tight text-[#F9FAFB] sm:text-3xl"
            >
              Built like OverTheWire Bandit — for Git &amp; GitHub
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-lg border border-[#263244] bg-[#151D2E] px-3 py-1.5 text-xs text-[#94A3B8] sm:self-auto">
            <ShieldCheck className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
            <span>100% simulated browser CLI — zero risk</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MVP_STATS.map((stat) => (
            <div
              key={stat.id}
              className="group rounded-xl border border-[#263244] bg-[#151D2E] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#22C55E]/40 hover:shadow-[0_10px_30px_rgba(0,0,0,0.3)]"
            >
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-3xl font-bold tracking-tight text-[#22C55E] sm:text-4xl">
                  {stat.value}
                </span>
                <span className="font-mono text-[11px] text-[#06B6D4]">
                  MVP
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-[#F9FAFB]">
                {stat.label}
              </h3>
              <p className="mt-1 text-xs text-[#94A3B8]">{stat.scopeNote}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
