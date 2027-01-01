import React from 'react';
import {
  ClipboardPaste,
  FileCheck2,
  MessageSquareWarning,
  ScanSearch,
} from 'lucide-react';
import { Container } from '../ui/Container';
import { Card } from '../ui/Card';
import { SectionHeader } from '../ui/SectionHeader';
import { WORKFLOW_STEPS, type WorkflowStep } from '../../data/landingContent';

const iconMap: Record<WorkflowStep['icon'], React.ReactNode> = {
  paste: <ClipboardPaste className="h-5 w-5" aria-hidden="true" />,
  analyze: <ScanSearch className="h-5 w-5" aria-hidden="true" />,
  clarify: <MessageSquareWarning className="h-5 w-5" aria-hidden="true" />,
  brief: <FileCheck2 className="h-5 w-5" aria-hidden="true" />,
};

export const HowItWorksSection: React.FC = () => {
  return (
    <section
      id="how-it-works"
      className="border-y border-[#ECECEC] bg-[#FAFAFA] py-20 sm:py-24 lg:py-28 scroll-mt-16"
    >
      <Container>
        <SectionHeader
          eyebrow="How It Works"
          title="Four focused steps before you write a line of code"
          description="Follow a simple, repeatable workflow from raw client message to an editable project brief—keeping the original request visible throughout."
          align="center"
        />

        <div className="relative mt-14">
          {/* Subtle desktop connector line */}
          <div
            className="hidden lg:block absolute top-10 left-[12.5%] right-[12.5%] h-px bg-[#E5E5E5]"
            aria-hidden="true"
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((step) => (
              <Card
                key={step.number}
                interactive
                className="group relative flex flex-col p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] text-[#0A0A0A] transition-colors duration-200 group-hover:border-[#FECACA] group-hover:bg-[#FEF2F2] group-hover:text-[#DC2626]">
                    {iconMap[step.icon]}
                  </span>
                  <span className="text-xs font-bold tabular-nums tracking-[0.06em] text-[#A3A3A3] group-hover:text-[#DC2626] transition-colors duration-200">
                    {step.number}
                  </span>
                </div>

                <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#DC2626]">
                  {step.stageLabel}
                </p>
                <h3 className="mt-1.5 text-[17px] font-semibold leading-snug tracking-[-0.015em] text-[#0A0A0A]">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#525252]">
                  {step.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
};
