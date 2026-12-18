import { BookOpen, CheckCircle2, Terminal, Trophy } from 'lucide-react';
import { HOW_IT_WORKS_STEPS, type WorkflowStep } from '../data/curriculum';

function StepIcon({ name }: { name: WorkflowStep['iconName'] }) {
  switch (name) {
    case 'book':
      return <BookOpen className="h-5 w-5" aria-hidden="true" />;
    case 'terminal':
      return <Terminal className="h-5 w-5" aria-hidden="true" />;
    case 'check':
      return <CheckCircle2 className="h-5 w-5" aria-hidden="true" />;
    case 'trophy':
      return <Trophy className="h-5 w-5" aria-hidden="true" />;
  }
}

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="border-b border-[#263244]/80 bg-[#111827] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#06B6D4]">
            Quest Loop
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-2 text-3xl font-extrabold tracking-tight text-[#F9FAFB] sm:text-4xl"
          >
            How GitQuest Works
          </h2>
          <p className="mt-2 text-base text-[#94A3B8]">
            A tight four-step feedback loop designed to turn command syntax into
            muscle memory.
          </p>
        </div>

        <div className="relative mt-12">
          {/* Connecting line on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-11 right-12 left-12 hidden h-px bg-gradient-to-r from-[#22C55E]/40 via-[#06B6D4]/40 to-[#22C55E]/40 lg:block"
          />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <div
                key={step.number}
                className="relative flex flex-col rounded-xl border border-[#263244] bg-[#151D2E] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#22C55E]/45"
              >
                <div className="flex items-center justify-between">
                  <span className="relative z-10 flex h-11 w-11 items-center justify-center rounded-lg border border-[#22C55E]/35 bg-[#0B1120] text-[#22C55E] shadow-[0_0_16px_rgba(34,197,94,0.12)]">
                    <StepIcon name={step.iconName} />
                  </span>
                  <span className="font-mono text-sm font-bold text-[#06B6D4]">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold text-[#F9FAFB]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
