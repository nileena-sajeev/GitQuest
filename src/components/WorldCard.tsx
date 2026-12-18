import { Link } from 'react-router-dom';
import { ArrowRight, Lock, Unlock } from 'lucide-react';
import type { Difficulty, World } from '../data/curriculum';

interface WorldCardProps {
  world: World;
}

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  Beginner: 'border-[#22C55E]/35 bg-[#22C55E]/10 text-[#22C55E]',
  Intermediate: 'border-[#06B6D4]/35 bg-[#06B6D4]/10 text-[#06B6D4]',
  Advanced: 'border-[#F59E0B]/35 bg-[#F59E0B]/10 text-[#F59E0B]',
  Expert: 'border-[#F43F5E]/35 bg-[#F43F5E]/10 text-[#FB7185]',
};

export function WorldCard({ world }: WorldCardProps) {
  return (
    <article
      className={`group relative flex h-full flex-col justify-between rounded-xl border bg-[#151D2E] p-5 transition-all duration-200 hover:-translate-y-1 ${
        world.locked
          ? 'border-[#263244] hover:border-[#06B6D4]/45 hover:shadow-[0_12px_30px_rgba(0,0,0,0.4)]'
          : 'border-[#22C55E]/40 shadow-[0_0_24px_rgba(34,197,94,0.08)] hover:border-[#22C55E]/70 hover:shadow-[0_12px_32px_rgba(34,197,94,0.14)]'
      }`}
    >
      <div>
        {/* Top Metadata Row */}
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold tracking-wider text-[#94A3B8]">
            WORLD {world.level}
          </span>

          <div className="flex items-center gap-2">
            <span
              className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${DIFFICULTY_STYLES[world.difficulty]}`}
            >
              {world.difficulty}
            </span>
            <span
              title={world.locked ? 'Upcoming world in curriculum' : 'Preview unlocked'}
              aria-label={world.locked ? 'Locked world' : 'Unlocked world'}
              className={`inline-flex h-6 w-6 items-center justify-center rounded-md border ${
                world.locked
                  ? 'border-[#263244] bg-[#0B1120] text-[#94A3B8]'
                  : 'border-[#22C55E]/40 bg-[#22C55E]/15 text-[#22C55E]'
              }`}
            >
              {world.locked ? (
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </span>
          </div>
        </div>

        {/* Title & Description */}
        <h3 className="mt-4 text-lg font-bold tracking-tight text-[#F9FAFB] transition-colors group-hover:text-[#22C55E]">
          {world.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
          {world.description}
        </p>
      </div>

      {/* Command / Topic Tags */}
      <div className="mt-5 border-t border-[#263244]/80 pt-4">
        <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
          {world.tagType}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {world.tags.map((tag) => (
            <code
              key={tag}
              className="rounded-md border border-[#263244] bg-[#0B1120] px-2 py-1 font-mono text-[11px] text-[#06B6D4]"
            >
              {tag}
            </code>
          ))}
        </div>

        {!world.locked && (
          <Link
            to="/play/mission-01"
            className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#22C55E]/40 bg-[#22C55E]/15 px-3 py-2 font-mono text-xs font-semibold text-[#22C55E] transition-colors hover:bg-[#22C55E] hover:text-[#0B1120] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
          >
            Play Mission 01
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
}
