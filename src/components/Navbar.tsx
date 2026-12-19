import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GitBranch, LayoutDashboard, Menu, Terminal, X, ArrowRight } from 'lucide-react';
import { NAV_LINKS } from '../data/curriculum';
import { getNextUnlockedMission, loadPlayerProgress } from '../missions/progress';
import { PLAYABLE_MISSIONS } from '../missions/registry';
import { scrollToSection } from '../utils/scroll';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const progress = loadPlayerProgress();
  const nextMissionRoute =
    getNextUnlockedMission(PLAYABLE_MISSIONS, progress.completedMissionIds)?.route ??
    '/play/mission-01';

  const handleNavClick = (targetId: string) => {
    setMobileMenuOpen(false);
    scrollToSection(targetId);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#263244] bg-[#0B1120]/85 backdrop-blur-md">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        {/* Left: Brand */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="group flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E]"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#22C55E]/40 bg-[#151D2E] text-[#22C55E] shadow-[0_0_15px_rgba(34,197,94,0.12)] transition-colors group-hover:border-[#22C55E]">
            <Terminal className="h-4 w-4" aria-hidden="true" />
            <GitBranch
              className="absolute -right-1 -bottom-1 h-3.5 w-3.5 rounded-full bg-[#0B1120] p-0.5 text-[#06B6D4]"
              aria-hidden="true"
            />
          </span>
          <span className="font-mono text-lg font-bold tracking-tight text-[#F9FAFB]">
            Git<span className="text-[#22C55E]">Quest</span>
          </span>
        </a>

        {/* Center: Desktop links */}
        <ul className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.targetId}>
              <a
                href={`#${link.targetId}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.targetId);
                }}
                className="text-sm font-medium text-[#94A3B8] transition-colors hover:text-[#F9FAFB] focus:outline-none focus-visible:text-[#22C55E]"
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <a
              href="#git-command-library"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('git-command-library');
              }}
              className="text-sm font-medium text-[#94A3B8] transition-colors hover:text-[#F9FAFB] focus:outline-none focus-visible:text-[#22C55E]"
            >
              Commands
            </a>
          </li>
          <li>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#06B6D4] transition-colors hover:text-[#22C55E] focus:outline-none focus-visible:text-[#22C55E]"
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Dashboard
            </Link>
          </li>
        </ul>

        {/* Right: Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <Link
            to={nextMissionRoute}
            className="hidden items-center gap-2 rounded-lg bg-[#22C55E] px-4 py-2 text-sm font-semibold text-[#0B1120] shadow-[0_0_20px_rgba(34,197,94,0.2)] transition-all hover:bg-[#16A34A] hover:shadow-[0_0_24px_rgba(34,197,94,0.35)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22C55E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1120] sm:inline-flex"
          >
            Start Your Quest
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#263244] bg-[#151D2E] text-[#F9FAFB] transition-colors hover:border-[#22C55E]/50 md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-[#263244] bg-[#111827] px-4 py-4 md:hidden"
        >
          <ul className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <li key={link.targetId}>
                <a
                  href={`#${link.targetId}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.targetId);
                  }}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#94A3B8] transition-colors hover:bg-[#151D2E] hover:text-[#F9FAFB]"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a
                href="#git-command-library"
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick('git-command-library');
                }}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#94A3B8] transition-colors hover:bg-[#151D2E] hover:text-[#F9FAFB]"
              >
                Commands
              </a>
            </li>
            <li>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-[#06B6D4] transition-colors hover:bg-[#151D2E]"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                Dashboard
              </Link>
            </li>
          </ul>
          <div className="mt-4 border-t border-[#263244] pt-4">
            <Link
              to={nextMissionRoute}
              onClick={() => setMobileMenuOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#22C55E] px-4 py-2.5 text-sm font-semibold text-[#0B1120] transition-colors hover:bg-[#16A34A]"
            >
              Start Your Quest
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
