import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { Container } from '../ui/Container';
import { buttonClasses } from '../ui/Button';
import { DashboardPreview } from './DashboardPreview';
import { useApp } from '../../context/AppContext';

export const HeroSection: React.FC = () => {
  const { user } = useApp();
  const handleLearnMore = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById('how-it-works');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', '#how-it-works');
    }
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-white pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28 scroll-mt-16"
    >
      {/* Subtle architectural hairline grid backdrop */}
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#0a0a0a0a_1px,transparent_1px),linear-gradient(to_bottom,#0a0a0a0a_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_0%,#000_60%,transparent_100%)]"
        aria-hidden="true"
      />

      <Container className="relative">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1.5 text-[11px] sm:text-xs font-medium text-[#404040] shadow-[0_1px_2px_rgba(10,10,10,0.04)] whitespace-nowrap">
            <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626] shrink-0" aria-hidden="true" />
            <span>
              AI Requirement Analysis for Freelancers
              <span className="hidden sm:inline"> &amp; Developers</span>
            </span>
          </div>

          <h1 className="mt-6 text-4xl font-bold tracking-[-0.04em] text-[#0A0A0A] leading-[1.06] sm:text-5xl lg:text-[62px]">
            Turn Unclear Requests Into{' '}
            <span className="text-[#DC2626]">Clear Project Briefs.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#525252] sm:text-lg">
            BriefReady helps freelancers and software developers turn vague client
            messages into structured, evidence-based project briefs—spotting unclear
            terms, missing details, and scope risks before development begins.
          </p>

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-3.5">
            <Link
              to={user ? '/new-brief' : '/signup'}
              className={buttonClasses({ variant: 'primary', size: 'lg' })}
            >
              Get Started
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="#how-it-works"
              onClick={handleLearnMore}
              className={buttonClasses({ variant: 'secondary', size: 'lg' })}
            >
              Learn More
              <ArrowDown className="h-4 w-4 text-[#737373]" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Product Dashboard Preview */}
        <div className="mt-14 sm:mt-16">
          <DashboardPreview />
          <p className="mt-4 text-center text-xs text-[#737373]">
            Interactive interface preview using sample client request data. Click the tabs
            above to explore each stage.
          </p>
        </div>
      </Container>
    </section>
  );
};
