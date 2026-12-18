import { Briefcase, GitBranch, Github, Terminal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { NAV_LINKS } from '../data/curriculum';
import { scrollToSection } from '../utils/scroll';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0B1120] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 border-b border-[#263244] pb-10 lg:flex-row lg:items-center lg:justify-between">
          {/* Brand & Tagline */}
          <div>
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('home');
              }}
              className="inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
            >
              <span className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-[#22C55E]/40 bg-[#151D2E] text-[#22C55E]">
                <Terminal className="h-4 w-4" aria-hidden="true" />
                <GitBranch
                  className="absolute -right-1 -bottom-1 h-3 w-3 rounded-full bg-[#0B1120] p-0.5 text-[#06B6D4]"
                  aria-hidden="true"
                />
              </span>
              <span className="font-mono text-lg font-bold tracking-tight text-[#F9FAFB]">
                Git<span className="text-[#22C55E]">Quest</span>
              </span>
            </a>
            <p className="mt-2 font-mono text-xs text-[#94A3B8]">
              Learn Git. Master GitHub.
            </p>
          </div>

          {/* Navigation Links */}
          <nav aria-label="Footer navigation">
            <ul className="flex flex-wrap items-center gap-6">
              {NAV_LINKS.map((link) => (
                <li key={link.targetId}>
                  <a
                    href={`#${link.targetId}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(link.targetId);
                    }}
                    className="text-sm text-[#94A3B8] transition-colors hover:text-[#F9FAFB]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  to="/dashboard"
                  className="text-sm text-[#06B6D4] transition-colors hover:text-[#22C55E]"
                >
                  Dashboard
                </Link>
              </li>
              <li>
                <a
                  href="#terminal-preview"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection('terminal-preview');
                  }}
                  className="text-sm text-[#94A3B8] transition-colors hover:text-[#F9FAFB]"
                >
                  Terminal
                </a>
              </li>
            </ul>
          </nav>

          {/* Repository & Portfolio Placeholders */}
          <div className="flex flex-wrap items-center gap-3">
            <span
              aria-label="GitHub repository link placeholder"
              className="inline-flex items-center gap-2 rounded-lg border border-[#263244] bg-[#151D2E] px-3.5 py-2 font-mono text-xs text-[#94A3B8]"
            >
              <Github className="h-4 w-4 text-[#06B6D4]" aria-hidden="true" />
              <span>GitHub Repo (Placeholder)</span>
            </span>

            <span
              aria-label="Portfolio link placeholder"
              className="inline-flex items-center gap-2 rounded-lg border border-[#263244] bg-[#151D2E] px-3.5 py-2 font-mono text-xs text-[#94A3B8]"
            >
              <Briefcase className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
              <span>Portfolio (Placeholder)</span>
            </span>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-8 flex flex-col gap-2 text-xs text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between">
          <p>© {currentYear} GitQuest. All rights reserved.</p>
          <p className="font-mono text-[11px] text-[#94A3B8]/80">
            Simulated Git &amp; GitHub training environment
          </p>
        </div>
      </div>
    </footer>
  );
}
