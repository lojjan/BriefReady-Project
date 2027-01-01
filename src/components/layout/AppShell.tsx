import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  FileInput,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { Logo } from '../brand/Logo';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';

interface AppShellProps {
  children: React.ReactNode;
  pageTitle: string;
  pageSubtitle?: string;
}

const WORKSPACE_LINKS = [
  {
    to: '/new-brief',
    label: 'Request Input',
    step: '01',
    icon: FileInput,
  },
  {
    to: '/analysis',
    label: 'Analysis Dashboard',
    step: '02',
    icon: LayoutDashboard,
  },
  {
    to: '/brief',
    label: 'Generated Brief',
    step: '03',
    icon: FileText,
  },
];

export const AppShell: React.FC<AppShellProps> = ({
  children,
  pageTitle,
  pageSubtitle,
}) => {
  const { user, analysis, activeBriefId, savedBriefs, saveStatus, logoutAccount } = useApp();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isInputRoute = location.pathname === '/new-brief';
  const isAnalysisRoute = location.pathname === '/analysis' || location.pathname.startsWith('/analysis/');
  const isBriefRoute = location.pathname === '/brief' || location.pathname.startsWith('/brief/');
  const isHistoryRoute = location.pathname === '/history';

  const analysisPath = activeBriefId ? `/analysis/${activeBriefId}` : '/analysis';
  const briefPath = activeBriefId ? `/brief/${activeBriefId}` : '/brief';

  const statusChip = (() => {
    if (saveStatus === 'saving') {
      return { label: 'Saving…', dotClass: 'bg-[#D97706]' };
    }
    if (saveStatus === 'unsaved') {
      return { label: 'Unsaved changes', dotClass: 'bg-[#D97706]' };
    }
    if (saveStatus === 'error') {
      return { label: 'Save failed', dotClass: 'bg-[#DC2626]' };
    }
    if (activeBriefId) {
      return { label: 'Saved to workspace', dotClass: 'bg-[#16A34A]' };
    }
    if (analysis?.isSampleMatch) {
      return { label: 'Sample preview', dotClass: 'bg-[#737373]' };
    }
    return { label: 'Synced workspace', dotClass: 'bg-[#16A34A]' };
  })();

  const profileName = user?.name || 'Freelancer';
  const profileEmail = user?.email || '';
  const profileRole = user?.roleLabel || 'Freelancer Account';
  const initials = profileName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'BR';

  const handleLogout = async () => {
    const result = await logoutAccount();
    if (!result.ok) {
      showToast(result.error || 'Could not sign out. Please try again.', 'error');
      return;
    }
    showToast('Signed out of BriefReady.', 'info');
    navigate('/');
  };

  const renderSidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link
          to="/"
          onClick={onNavigate}
          className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
          aria-label="BriefReady Landing Page"
        >
          <Logo variant="dark" size="sm" />
        </Link>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            className="rounded-lg p-1.5 text-[#A3A3A3] hover:bg-white/10 hover:text-white cursor-pointer lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-5">
        <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#737373]">
          Workflow
        </p>
        <nav className="mt-2.5 space-y-1" aria-label="Workspace navigation">
          {WORKSPACE_LINKS.map((item) => {
            const Icon = item.icon;
            const targetPath =
              item.to === '/analysis'
                ? analysisPath
                : item.to === '/brief'
                ? briefPath
                : item.to;
            const isActive =
              item.to === '/analysis'
                ? isAnalysisRoute
                : item.to === '/brief'
                ? isBriefRoute
                : location.pathname === item.to;
            const hasAnalysisDot =
              (item.to === '/analysis' || item.to === '/brief') && Boolean(analysis);

            return (
              <Link
                key={item.to}
                to={targetPath}
                onClick={onNavigate}
                className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#DC2626] text-white shadow-[0_6px_16px_-8px_rgba(220,38,38,0.8)]'
                    : 'text-[#D4D4D4] hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-white' : 'text-[#A3A3A3] group-hover:text-white'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  {hasAnalysisDot && !isActive && (
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-[#16A34A]"
                      aria-label="Analysis ready"
                    />
                  )}
                  <span
                    className={`text-[10px] font-semibold tabular-nums ${
                      isActive ? 'text-white/80' : 'text-[#737373]'
                    }`}
                  >
                    {item.step}
                  </span>
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 border-t border-white/10 pt-5">
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#737373]">
            Workspace
          </p>
          <Link
            to="/history"
            onClick={onNavigate}
            className={`mt-2.5 flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              isHistoryRoute
                ? 'bg-[#DC2626] text-white shadow-[0_6px_16px_-8px_rgba(220,38,38,0.8)]'
                : 'text-[#D4D4D4] hover:bg-white/10 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <History
                className={`h-4 w-4 shrink-0 ${
                  isHistoryRoute ? 'text-white' : 'text-[#A3A3A3]'
                }`}
                aria-hidden="true"
              />
              <span className="truncate">Saved Projects</span>
            </span>
            <span
              className={`text-[10px] font-semibold tabular-nums ${
                isHistoryRoute ? 'text-white/80' : 'text-[#737373]'
              }`}
            >
              {savedBriefs.length}
            </span>
          </Link>
        </div>

        <div className="mt-6 border-t border-white/10 pt-5">
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#737373]">
            Site
          </p>
          <Link
            to="/"
            onClick={onNavigate}
            className="mt-2.5 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#A3A3A3] hover:bg-white/10 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            Back to Landing Page
          </Link>
        </div>

        {/* Active brief chip */}
        {analysis && (
          <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.04] p-3.5 mx-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#737373]">
              Active Brief
            </p>
            <p className="mt-1 truncate text-xs font-semibold text-white">
              {analysis.projectName}
            </p>
            <p className="mt-0.5 text-[11px] text-[#A3A3A3]">
              {analysis.confirmed.length} confirmed · {analysis.unclear.length} unclear ·{' '}
              {analysis.missing.length} missing
            </p>
          </div>
        )}
      </div>

      {/* User profile + Logout */}
      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-xl bg-white/[0.05] px-3 py-2.5">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DC2626] text-xs font-bold text-white">
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">{profileName}</p>
            <p className="truncate text-[11px] text-[#A3A3A3]">{profileEmail}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs font-medium text-[#D4D4D4] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Logout
        </button>
        <p className="mt-2 text-center text-[10px] text-[#737373]">{profileRole}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#0A0A0A] lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col bg-[#0A0A0A] z-30">
        {renderSidebarContent()}
      </aside>

      {/* Mobile sidebar drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative flex w-64 max-w-[85vw] flex-col bg-[#0A0A0A] shadow-2xl">
            {renderSidebarContent(() => setSidebarOpen(false))}
          </aside>
        </div>
      )}

      {/* Main content area */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#E5E5E5] bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5E5E5] text-[#0A0A0A] hover:bg-[#F5F5F5] lg:hidden cursor-pointer"
              aria-label="Open workspace navigation"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#0A0A0A]">{pageTitle}</p>
              {pageSubtitle && (
                <p className="truncate text-xs text-[#737373] hidden sm:block">
                  {pageSubtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Central Workflow Indicator (PDF Page 8) */}
            <nav aria-label="Workflow steps" className="hidden xl:flex items-center gap-1.5 text-[11px] font-semibold">
              {[
                { label: 'Input', active: isInputRoute, done: !isInputRoute || Boolean(analysis) },
                { label: 'Analyse', active: false, done: Boolean(analysis) },
                { label: 'Clarify', active: isAnalysisRoute, done: isBriefRoute },
                { label: 'Generate Brief', active: isBriefRoute, done: false },
              ].map((step, idx, list) => (
                <React.Fragment key={step.label}>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 ${
                      step.active
                        ? 'bg-[#DC2626] text-white'
                        : step.done
                        ? 'bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]'
                        : 'bg-[#F5F5F5] text-[#737373]'
                    }`}
                  >
                    {step.done && !step.active && <Check className="h-3 w-3" aria-hidden="true" />}
                    {step.label}
                  </span>
                  {idx < list.length - 1 && (
                    <ChevronRight className="h-3 w-3 text-[#D4D4D4]" aria-hidden="true" />
                  )}
                </React.Fragment>
              ))}
            </nav>

            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-1 text-[11px] font-medium text-[#525252]">
              <span className={`h-1.5 w-1.5 rounded-full ${statusChip.dotClass}`} aria-hidden="true" />
              {statusChip.label}
            </span>
          </div>
        </header>

        <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mx-auto w-full min-w-0 max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
};
