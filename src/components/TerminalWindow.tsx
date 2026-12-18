import { useEffect, useState } from 'react';
import { Award, Sparkles } from 'lucide-react';

export function TerminalWindow() {
  const [visibleStep, setVisibleStep] = useState(3);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReducedMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setVisibleStep((prev) => (prev >= 3 ? 1 : prev + 1));
    }, 2600);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-xl pb-5 sm:pb-4">
      {/* Subtle ambient glow behind terminal */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 rounded-2xl bg-[#22C55E]/8 blur-2xl"
      />

      <div className="relative overflow-hidden rounded-xl border border-[#263244] bg-[#0D1424] shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
        {/* Terminal Header */}
        <div className="flex items-center justify-between border-b border-[#263244] bg-[#151D2E] px-4 py-3">
          <div className="flex items-center gap-2" aria-hidden="true">
            <span className="h-3 w-3 rounded-full bg-[#EF4444]/85" />
            <span className="h-3 w-3 rounded-full bg-[#F59E0B]/85" />
            <span className="h-3 w-3 rounded-full bg-[#22C55E]/85" />
          </div>

          <span className="truncate px-2 font-mono text-xs text-[#94A3B8]">
            gitquest@rookie:~/first-repository
          </span>

          <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#06B6D4]/30 bg-[#06B6D4]/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#06B6D4]">
            <Award className="h-3 w-3" aria-hidden="true" />
            Level 01
          </span>
        </div>

        {/* Terminal Body (Subtle Animated Simulation) */}
        <div
          aria-label="Simulated Git terminal preview showing git status, git add, and git commit"
          className="space-y-3 p-5 font-mono text-xs leading-relaxed sm:p-6 sm:text-[13px]"
        >
          <div className="text-[#06B6D4]">gitquest@rookie:~/first-repository</div>

          {/* Command 1 */}
          <div className="transition-opacity duration-300 opacity-100">
            <div className="flex items-center gap-2">
              <span className="text-[#22C55E] select-none">$</span>
              <span className="text-[#F9FAFB]">git status</span>
            </div>
            <div className="mt-2 space-y-1 text-[#94A3B8]">
              <p>
                On branch <span className="text-[#06B6D4]">main</span>
              </p>
              <p>No commits yet</p>
              <p className="pt-1">Untracked files:</p>
              <p className="pl-4 text-[#F87171]">README.md</p>
            </div>
          </div>

          {/* Command 2 */}
          <div
            className={`flex items-center gap-2 pt-1 transition-opacity duration-300 ${
              visibleStep >= 2 ? 'opacity-100' : 'opacity-35'
            }`}
          >
            <span className="text-[#22C55E] select-none">$</span>
            <span className="text-[#F9FAFB]">git add README.md</span>
          </div>

          {/* Command 3 */}
          <div
            className={`pt-1 transition-opacity duration-300 ${
              visibleStep >= 3 ? 'opacity-100' : 'opacity-35'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-[#22C55E] select-none">$</span>
              <span className="text-[#F9FAFB]">git commit -m &quot;Initial commit&quot;</span>
            </div>
            <p className="mt-2 text-[#22C55E]">
              [main (root-commit)] Initial commit
            </p>
          </div>

          {/* Active Prompt Cursor */}
          <div className="flex items-center gap-2 pt-1 pb-2">
            <span className="text-[#22C55E] select-none">$</span>
            <span
              aria-hidden="true"
              className="animate-cursor-blink inline-block h-4 w-2 bg-[#22C55E]"
            />
          </div>
        </div>
      </div>

      {/* Floating XP Card */}
      <div className="absolute right-3 bottom-0 flex items-center gap-2.5 rounded-lg border border-[#22C55E]/40 bg-[#151D2E]/95 px-3.5 py-2 shadow-[0_8px_30px_rgba(34,197,94,0.2)] backdrop-blur-sm sm:-right-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#22C55E]/15 text-[#22C55E]">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <p className="font-mono text-xs font-bold text-[#22C55E]">+100 XP</p>
          <p className="text-[11px] text-[#94A3B8]">First commit unlocked</p>
        </div>
      </div>
    </div>
  );
}
