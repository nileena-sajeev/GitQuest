import {
  Award,
  GitPullRequest,
  GraduationCap,
  Layers,
  Terminal,
  Wrench,
} from 'lucide-react';

const PLATFORM_FEATURES = [
  {
    title: 'Interactive simulated terminal',
    description:
      'Practice real Git syntax inside a safe, responsive CLI with command history, instant feedback, and zero risk to local files.',
    icon: Terminal,
  },
  {
    title: '8 progressive missions',
    description:
      'Advance sequentially from your first repository commit through branching, merging, remotes, and rebase workflows.',
    icon: Layers,
  },
  {
    title: 'GitHub workflow simulation',
    description:
      'Push feature branches, open pull requests, review diffs, approve changes, and merge into main inside a simulated GitHub UI.',
    icon: GitPullRequest,
  },
  {
    title: 'Merge conflict resolution',
    description:
      'Trigger realistic 3-way merge conflicts and resolve conflict markers directly in an interactive virtual code editor.',
    icon: Wrench,
  },
  {
    title: 'XP and achievements',
    description:
      'Earn XP upon completing verified repository objectives, level up your developer rank, and unlock milestone badges.',
    icon: Award,
  },
  {
    title: 'Beginner-friendly learning',
    description:
      'Progressive field hints, clear story briefings, and live repository state inspection make complex concepts intuitive.',
    icon: GraduationCap,
  },
] as const;

export function FeaturesSection() {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="border-b border-[#263244]/80 bg-[#0B1120] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#22C55E]">
            Platform Capabilities
          </p>
          <h2
            id="features-heading"
            className="mt-2 text-3xl font-extrabold tracking-tight text-[#F9FAFB] sm:text-4xl"
          >
            Built for real developer muscle memory
          </h2>
          <p className="mt-2 text-base text-[#94A3B8]">
            Everything you need to go from zero Git knowledge to confident team
            collaboration.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PLATFORM_FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group rounded-xl border border-[#263244] bg-[#151D2E] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#22C55E]/45"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#22C55E]/35 bg-[#0B1120] text-[#22C55E]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-bold text-[#F9FAFB]">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
