import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, FileInput, History, Sparkles } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';

interface EmptyWorkspaceStateProps {
  title: string;
  description: string;
}

export const EmptyWorkspaceState: React.FC<EmptyWorkspaceStateProps> = ({
  title,
  description,
}) => {
  const navigate = useNavigate();
  const { loadSampleAnalysis } = useApp();
  const { showToast } = useToast();

  const handleLoadSample = () => {
    loadSampleAnalysis();
    showToast('Loaded the sample e-commerce analysis.', 'info');
  };

  return (
    <Card className="mx-auto max-w-xl p-8 sm:p-10 text-center">
      <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]">
        <FileInput className="h-5 w-5" aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-bold tracking-[-0.02em] text-[#0A0A0A]">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[#525252]">{description}</p>
      <div className="mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Button variant="primary" onClick={() => navigate('/new-brief')}>
          Go to Request Input
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button variant="secondary" onClick={() => navigate('/history')}>
          <History className="h-4 w-4" aria-hidden="true" />
          Saved Projects
        </Button>
        <Button variant="ghost" onClick={handleLoadSample}>
          <Sparkles className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
          Load Sample Preview
        </Button>
      </div>
    </Card>
  );
};
