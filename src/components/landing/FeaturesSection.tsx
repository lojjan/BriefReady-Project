import React from 'react';
import {
  AlertCircle,
  Check,
  FileText,
  Layers,
  MessageSquareText,
  ShieldAlert,
} from 'lucide-react';
import { Container } from '../ui/Container';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { SectionHeader } from '../ui/SectionHeader';
import { FEATURES, SAMPLE_PREVIEW, type FeatureItem } from '../../data/landingContent';

const featureIcons: Record<FeatureItem['icon'], React.ReactNode> = {
  extraction: <Layers className="h-5 w-5" aria-hidden="true" />,
  ambiguity: <AlertCircle className="h-5 w-5" aria-hidden="true" />,
  risk: <ShieldAlert className="h-5 w-5" aria-hidden="true" />,
  clarification: <MessageSquareText className="h-5 w-5" aria-hidden="true" />,
  brief: <FileText className="h-5 w-5" aria-hidden="true" />,
};

const severityColor: Record<'Low' | 'Medium' | 'High', string> = {
  High: 'bg-[#DC2626]',
  Medium: 'bg-[#D97706]',
  Low: 'bg-[#737373]',
};

const FeatureMiniVisual: React.FC<{ id: FeatureItem['id'] }> = ({ id }) => {
  switch (id) {
    case 'requirement-extraction':
      return (
        <div className="mt-5 rounded-xl border border-[#ECECEC] bg-[#FAFAFA] p-3 space-y-2">
          {SAMPLE_PREVIEW.confirmed.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#0A0A0A]">
                  {item.requirement}
                </p>
                <Badge variant="confirmed" dot>
                  {item.category}
                </Badge>
              </div>
              <p className="mt-1 text-[11px] leading-snug text-[#737373]">
                {item.sourcePhrase}
              </p>
            </div>
          ))}
        </div>
      );

    case 'ambiguity-detection':
      return (
        <div className="mt-5 rounded-xl border border-[#ECECEC] bg-[#FAFAFA] p-3 space-y-2">
          <div className="flex items-center justify-between gap-2 rounded-lg border border-[#FDE68A]/80 bg-[#FFFDF7] px-2.5 py-2">
            <span className="text-xs font-medium text-[#171717]">“Modern website”</span>
            <Badge variant="unclear">Unclear</Badge>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-lg border border-[#FDE68A]/80 bg-[#FFFDF7] px-2.5 py-2">
            <span className="text-xs font-medium text-[#171717]">“ASAP”</span>
            <Badge variant="unclear">Unclear</Badge>
          </div>
          <div className="flex items-center justify-between gap-2 rounded-lg border border-[#FECACA]/80 bg-[#FEF2F2]/60 px-2.5 py-2">
            <span className="text-xs font-medium text-[#171717]">Acceptance criteria</span>
            <Badge variant="missing">Missing</Badge>
          </div>
        </div>
      );

    case 'scope-risk-analysis':
      return (
        <div className="mt-5 rounded-xl border border-[#ECECEC] bg-[#FAFAFA] p-3 space-y-2">
          {SAMPLE_PREVIEW.risks.map((risk) => (
            <div
              key={risk.id}
              className="flex items-start justify-between gap-2.5 rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2"
            >
              <span className="flex items-start gap-2 text-xs font-medium leading-snug text-[#171717] min-w-0">
                <span
                  className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 ${severityColor[risk.severity]}`}
                  aria-hidden="true"
                />
                <span>{risk.title}</span>
              </span>
              <span className="text-[11px] font-semibold text-[#525252] shrink-0 pt-0.5">
                {risk.severity}
              </span>
            </div>
          ))}
        </div>
      );

    case 'client-clarification-assistant':
      return (
        <div className="mt-5 rounded-xl border border-[#ECECEC] bg-[#FAFAFA] p-3.5 space-y-2.5">
          {SAMPLE_PREVIEW.questions.slice(0, 3).map((q) => (
            <div
              key={q.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-[#E5E5E5] bg-white px-3 py-2.5"
            >
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#737373]">
                  {q.topic}
                </p>
                <p className="mt-0.5 text-xs font-medium text-[#0A0A0A]">
                  {q.question}
                </p>
              </div>
              <Badge variant={q.priority === 'High' ? 'accent' : 'unclear'}>
                {q.priority}
              </Badge>
            </div>
          ))}
        </div>
      );

    case 'smart-project-brief-generation':
      return (
        <div className="mt-5 rounded-xl border border-[#ECECEC] bg-[#FAFAFA] p-3.5">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-lg border border-[#E5E5E5] bg-white p-3 space-y-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#737373]">
                Confirmed Deliverables
              </p>
              <div className="flex items-center gap-2 text-xs font-medium text-[#0A0A0A]">
                <Check className="h-3.5 w-3.5 text-[#16A34A] shrink-0" aria-hidden="true" />
                Develop the website
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#0A0A0A]">
                <Check className="h-3.5 w-3.5 text-[#16A34A] shrink-0" aria-hidden="true" />
                Payment functionality
              </div>
            </div>
            <div className="rounded-lg border border-[#E5E5E5] bg-white p-3 space-y-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#737373]">
                Unresolved Fields
              </p>
              {SAMPLE_PREVIEW.unresolvedFields.slice(0, 2).map((row) => (
                <div key={row.field} className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs text-[#262626]">{row.field}</span>
                  <Badge variant="unclear">TBC</Badge>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-2.5 text-[11px] text-[#737373]">
            Unresolved fields remain explicitly labelled “To be confirmed” inside the full brief.
          </p>
        </div>
      );

    default:
      return null;
  }
};

export const FeaturesSection: React.FC = () => {
  const analysisFeatures = FEATURES.slice(0, 3);
  const outputFeatures = FEATURES.slice(3);

  const renderCard = (feature: FeatureItem) => (
    <Card
      key={feature.id}
      interactive
      className="group flex h-full flex-col justify-between p-6"
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A0A0A] text-white transition-colors duration-200 group-hover:bg-[#DC2626]">
            {featureIcons[feature.icon]}
          </span>
          <Badge variant="neutral">{feature.badge}</Badge>
        </div>

        <h3 className="mt-5 text-lg font-semibold tracking-[-0.015em] text-[#0A0A0A]">
          {feature.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#525252]">
          {feature.description}
        </p>
      </div>

      <FeatureMiniVisual id={feature.id} />
    </Card>
  );

  return (
    <section id="features" className="bg-white py-20 sm:py-24 lg:py-28 scroll-mt-16">
      <Container>
        <SectionHeader
          eyebrow="Features"
          title="Built around clarity, evidence, and scope control"
          description="Five core capabilities designed to turn vague client requests into structured briefs without inventing requirements."
        />

        <div className="mt-12 space-y-5">
          {/* Top row: 3 analysis pillars */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {analysisFeatures.map(renderCard)}
          </div>

          {/* Bottom row: 2 clarification & brief generation pillars */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {outputFeatures.map(renderCard)}
          </div>
        </div>
      </Container>
    </section>
  );
};
