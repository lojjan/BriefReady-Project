import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import { Logo } from '../brand/Logo';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

const HIGHLIGHTS = [
  'Single-user workspace for freelancers and developers.',
  'Keep the client’s original request preserved throughout.',
  'Spot vague wording, missing details, and scope risks early.',
  'Generate editable briefs with unresolved fields marked “To be confirmed.”',
];

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  title,
  subtitle,
  children,
}) => {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white text-[#0A0A0A]">
      {/* Brand Panel (Desktop) */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#0A0A0A] p-10 text-white relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:40px_40px]"
          aria-hidden="true"
        />

        <div className="relative">
          <Link
            to="/"
            className="inline-flex rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
          >
            <Logo variant="dark" />
          </Link>
        </div>

        <div className="relative max-w-sm">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#FCA5A5]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" aria-hidden="true" />
            BriefReady Workspace
          </p>
          <h2 className="mt-4 text-3xl font-bold leading-tight tracking-[-0.03em]">
            Turn unclear requests into structured briefs before kickoff.
          </h2>
          <ul className="mt-7 space-y-3.5">
            {HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm leading-relaxed text-[#D4D4D4]"
              >
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#DC2626]/20 text-[#FCA5A5]">
                  <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative text-xs text-[#737373]">
          Frontend-only demo · No database or external authentication provider connected.
        </div>
      </div>

      {/* Form Panel */}
      <div className="lg:col-span-7 flex flex-col justify-between px-5 py-6 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <Link to="/">
              <Logo size="sm" />
            </Link>
          </div>
          <Link
            to="/"
            className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-[#525252] hover:text-[#0A0A0A] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Landing Page
          </Link>
        </div>

        <div className="mx-auto w-full max-w-md py-10">
          <h1 className="text-3xl font-bold tracking-[-0.03em] text-[#0A0A0A]">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#525252]">{subtitle}</p>
          <div className="mt-7">{children}</div>
        </div>

        <p className="text-center text-xs text-[#737373]">
          © {new Date().getFullYear()} BriefReady · Single-user frontend preview
        </p>
      </div>
    </div>
  );
};
