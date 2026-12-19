import { Link } from 'react-router-dom';
import { ArrowRight, Terminal } from 'lucide-react';
import { getNextUnlockedMission, loadPlayerProgress } from '../missions/progress';
import { PLAYABLE_MISSIONS } from '../missions/registry';

export function CTASection() {
  const progress = loadPlayerProgress();
  const nextMissionRoute =
    getNextUnlockedMission(PLAYABLE_MISSIONS, progress.completedMissionIds)?.route ??
    '/play/mission-01';
  return (
    <section
      aria-labelledby="cta-heading"
      className="relative overflow-hidden border-b border-[#263244]/80 bg-[#111827] py-20 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto h-64 max-w-2xl -translate-y-1/2 rounded-full bg-[#22C55E]/8 blur-3xl"
      />

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl rounded-2xl border border-[#263244] bg-[#151D2E]/90 px-6 py-12 shadow-[0_20px_50px_rgba(0,0,0,0.4)] sm:px-12 sm:py-16">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#22C55E]/35 bg-[#0B1120] text-[#22C55E]">
            <Terminal className="h-6 w-6" aria-hidden="true" />
          </div>

          <h2
            id="cta-heading"
            className="mt-6 text-3xl font-extrabold tracking-tight text-[#F9FAFB] sm:text-4xl"
          >
            Your journey to Git mastery starts here.
          </h2>
          <p className="mt-3 text-base text-[#94A3B8] sm:text-lg">
            Ready to stop fearing merge conflicts?
          </p>

          <div className="mt-8 flex justify-center">
            <Link
              to={nextMissionRoute}
              className="inline-flex items-center gap-2 rounded-lg bg-[#22C55E] px-7 py-3.5 text-sm font-semibold text-[#0B1120] shadow-[0_0_25px_rgba(34,197,94,0.28)] transition-all hover:bg-[#16A34A] hover:shadow-[0_0_32px_rgba(34,197,94,0.42)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#151D2E]"
            >
              Begin Your Quest
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
