import React from 'react';
import { Loader2 } from 'lucide-react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, authLoading } = useApp();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] px-4">
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#E5E5E5] bg-white px-8 py-6 shadow-[0_1px_2px_rgba(10,10,10,0.04)]">
          <Loader2 className="h-6 w-6 animate-spin text-[#DC2626]" aria-hidden="true" />
          <p className="text-sm font-medium text-[#525252]">Checking your session…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
};
