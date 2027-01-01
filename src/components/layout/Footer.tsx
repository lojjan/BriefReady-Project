import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from '../brand/Logo';
import { Container } from '../ui/Container';
import { useApp } from '../../context/AppContext';

const FOOTER_NAV = [
  { label: 'Home', sectionId: 'home' },
  { label: 'How It Works', sectionId: 'how-it-works' },
  { label: 'Features', sectionId: 'features' },
  { label: 'About', sectionId: 'about' },
  { label: 'Contact', sectionId: 'contact' },
];

export const Footer: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const { user } = useApp();

  const handleScroll = (sectionId: string) => {
    if (isHome) {
      if (sectionId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        window.history.replaceState(null, '', '#home');
        return;
      }
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.history.replaceState(null, '', `#${sectionId}`);
      }
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  return (
    <footer className="bg-[#0A0A0A] text-white">
      <Container className="py-14 sm:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-6">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleScroll('home');
              }}
              className="inline-flex rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
            >
              <Logo variant="dark" />
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A3A3A3]">
              Turn unclear client requests into structured, evidence-based project briefs
              before development begins.
            </p>
          </div>

          {/* Navigation column */}
          <div className="lg:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#737373]">
              Navigation
            </p>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_NAV.map((item) => (
                <li key={item.sectionId}>
                  <a
                    href={`#${item.sectionId}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleScroll(item.sectionId);
                    }}
                    className="text-sm text-[#D4D4D4] hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Account column */}
          <div className="lg:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#737373]">
              Workspace
            </p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link
                  to={user ? '/new-brief' : '/signup'}
                  className="text-sm font-medium text-[#FCA5A5] hover:text-[#DC2626] transition-colors"
                >
                  Get Started
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="text-sm text-[#D4D4D4] hover:text-white transition-colors"
                >
                  Login
                </Link>
              </li>
              <li>
                <Link
                  to="/signup"
                  className="text-sm text-[#D4D4D4] hover:text-white transition-colors"
                >
                  Sign Up
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[#737373]">
            © {new Date().getFullYear()} BriefReady. All rights reserved.
          </p>
          <p className="text-xs text-[#737373]">
            Landing page milestone · No backend or external API connected yet.
          </p>
        </div>
      </Container>
    </footer>
  );
};
