import React from 'react';
import { Check, Minus } from 'lucide-react';
import { Container } from '../ui/Container';
import { Card } from '../ui/Card';
import { SectionHeader } from '../ui/SectionHeader';
import {
  ABOUT_OUTCOMES,
  ABOUT_PAIN_POINTS,
  CORE_PRINCIPLES,
} from '../../data/landingContent';

export const AboutSection: React.FC = () => {
  return (
    <section
      id="about"
      className="border-y border-[#ECECEC] bg-[#FAFAFA] py-20 sm:py-24 lg:py-28 scroll-mt-16"
    >
      <Container>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Story & Purpose */}
          <div className="lg:col-span-5">
            <SectionHeader
              eyebrow="About BriefReady"
              title="Stop scope confusion before development begins."
              description="Most freelance projects rarely break during coding—they break before kickoff, when brief messages hide missing decisions and mismatched expectations."
            />
            <p className="mt-5 text-[15px] leading-relaxed text-[#525252]">
              BriefReady was created as a single, focused workspace for freelancers,
              software developers, and small development teams. It keeps the client’s
              original request front and center, highlights what is still unclear, and
              helps you agree on an accurate brief before committing to timelines or code.
            </p>
          </div>

          {/* Before / After Comparison */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
            <Card className="p-6 bg-[#F5F5F5]/70 border-[#E5E5E5]">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#525252]">
                Without BriefReady
              </p>
              <h3 className="mt-2 text-base font-semibold text-[#0A0A0A]">
                Unclear requests lead to rework
              </h3>
              <ul className="mt-4 space-y-3">
                {ABOUT_PAIN_POINTS.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#525252]">
                    <span className="mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E5E5E5] text-[#525252]">
                      <Minus className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="relative overflow-hidden p-6 border-[#FECACA]/80 bg-white">
              <div
                className="absolute inset-x-0 top-0 h-[3px] bg-[#DC2626]"
                aria-hidden="true"
              />
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#DC2626]">
                With BriefReady
              </p>
              <h3 className="mt-2 text-base font-semibold text-[#0A0A0A]">
                Clear, evidence-based alignment
              </h3>
              <ul className="mt-4 space-y-3">
                {ABOUT_OUTCOMES.map((outcome) => (
                  <li key={outcome} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#262626]">
                    <span className="mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#FEF2F2] text-[#DC2626]">
                      <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                    </span>
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>

        {/* Core Product Principles */}
        <div className="mt-14 border-t border-[#E5E5E5] pt-10">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_PRINCIPLES.map((principle) => (
              <div key={principle.title}>
                <h3 className="text-sm font-semibold text-[#0A0A0A]">
                  {principle.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#525252]">
                  {principle.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
};
