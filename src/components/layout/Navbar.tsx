import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from '../brand/Logo';
import { Container } from '../ui/Container';
import { buttonClasses } from '../ui/Button';
import { NAV_ITEMS } from '../../data/landingContent';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  const { user, logoutDemo } = useApp();
  const { showToast } = useToast();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isHome) return;

    const sectionIds = ['home', 'how-it-works', 'about', 'features', 'contact'];
    // Compute active section deterministically from scroll position
    const updateActive = () => {
      if (window.scrollY < 120) {
        setActiveSection('home');
        return;
      }

      const activationLine = 160;
      let current = 'home';

      // Order by actual DOM vertical position
      const sections = sectionIds
        .map((id) => {
          const el = document.getElementById(id);
          return el ? { id, top: el.getBoundingClientRect().top } : null;
        })
        .filter((item): item is { id: string; top: number } => item !== null)
        .sort((a, b) => a.top - b.top);

      for (const section of sections) {
        if (section.top <= activationLine) {
          current = section.id === 'how-it-works' ? 'home' : section.id;
        }
      }

      setActiveSection(current);
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, [isHome]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const handleLogout = () => {
    logoutDemo();
    setMobileOpen(false);
    showToast('Signed out of demo session.', 'info');
    if (location.pathname !== '/') {
      navigate('/');
    }
  };

  const handleSectionClick = (sectionId: string) => {
    setMobileOpen(false);

    if (isHome) {
      if (sectionId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setActiveSection('home');
        window.history.replaceState(null, '', '#home');
        return;
      }

      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveSection(sectionId);
        window.history.replaceState(null, '', `#${sectionId}`);
      }
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-200 ${
        scrolled || mobileOpen
          ? 'bg-white/95 backdrop-blur-md border-b border-[#E5E5E5]'
          : 'bg-white/80 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <Container>
        <nav
          className="flex h-16 items-center justify-between gap-4"
          aria-label="Primary navigation"
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleSectionClick('home');
            }}
            className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:ring-offset-2"
            aria-label="BriefReady Home"
          >
            <Logo />
          </a>

          <ul className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = isHome && activeSection === item.sectionId;
              return (
                <li key={item.sectionId}>
                  <a
                    href={`#${item.sectionId}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleSectionClick(item.sectionId);
                    }}
                    className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] ${
                      isActive
                        ? 'text-[#0A0A0A]'
                        : 'text-[#525252] hover:text-[#0A0A0A] hover:bg-[#F5F5F5]'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span
                        className="absolute inset-x-3.5 -bottom-[1px] h-[2px] rounded-full bg-[#DC2626]"
                        aria-hidden="true"
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="hidden md:flex items-center gap-2.5">
            {user ? (
              <>
                <span
                  className="max-w-[10rem] truncate text-sm font-medium text-[#0A0A0A]"
                  title={user.name}
                >
                  {user.name}
                </span>
                <Link
                  to="/new-brief"
                  className={buttonClasses({ variant: 'ghost', size: 'sm' })}
                >
                  Workspace
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={buttonClasses({ variant: 'dark', size: 'sm' })}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={buttonClasses({ variant: 'ghost', size: 'sm' })}
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className={buttonClasses({ variant: 'dark', size: 'sm' })}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-xl border border-[#E5E5E5] text-[#0A0A0A] hover:bg-[#F5F5F5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>
      </Container>

      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="md:hidden border-t border-[#E5E5E5] bg-white px-5 pb-5 pt-3 shadow-lg"
        >
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = isHome && activeSection === item.sectionId;
              return (
                <li key={item.sectionId}>
                  <a
                    href={`#${item.sectionId}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleSectionClick(item.sectionId);
                    }}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#FEF2F2] text-[#B91C1C]'
                        : 'text-[#404040] hover:bg-[#F5F5F5] hover:text-[#0A0A0A]'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 border-t border-[#F0F0F0] pt-4">
            {user ? (
              <div className="space-y-2.5">
                <p className="truncate px-1 text-sm font-semibold text-[#0A0A0A]">
                  {user.name}
                </p>
                <Link
                  to="/new-brief"
                  className={buttonClasses({ variant: 'dark', size: 'md', fullWidth: true })}
                >
                  Workspace
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={buttonClasses({ variant: 'secondary', size: 'md', fullWidth: true })}
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  className={buttonClasses({ variant: 'secondary', size: 'md', fullWidth: true })}
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className={buttonClasses({ variant: 'dark', size: 'md', fullWidth: true })}
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
