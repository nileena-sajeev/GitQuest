import { Briefcase, GitBranch, Github, Terminal } from 'lucide-react';
import { Link } from 'react-router-dom';
import { NAV_LINKS } from '../data/curriculum';
import { scrollToSection } from '../utils/scroll';

interface FooterProps {
  compact?: boolean;
}

function FooterCredit() {
  return (
    <p className="text-center text-xs text-[#94A3B8]">
      GitQuest © 2026 | Built with <span aria-label="love">💚</span> by{' '}
      <a
        href="https://github.com/nileena-sajeev"
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-sm font-medium text-[#F9FAFB] underline decoration-[#22C55E]/50 underline-offset-4 transition-colors hover:text-[#22C55E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
      >
        Nileena Sajeev
      </a>
    </p>
  );
}

export function Footer({ compact = false }: FooterProps) {
  if (compact) {
    return (
      <footer className="border-t border-[#263244] bg-[#0B1120] py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FooterCredit />
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-[#263244]/80 bg-[#0B1120] py-12">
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

        {/* Centered Footer Credit */}
        <div className="mt-8 pt-2">
          <FooterCredit />
        </div>
      </div>
    </footer>
  );
}
