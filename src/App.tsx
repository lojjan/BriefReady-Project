
import React, { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';

import { AppProvider, useApp } from './context/AppContext';
import { ToastProvider } from './context/ToastContext';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';
import { RequestInputPage } from './pages/RequestInputPage';
import { AnalysisDashboardPage } from './pages/AnalysisDashboardPage';
import { GeneratedBriefPage } from './pages/GeneratedBriefPage';
import { ProjectsPage } from './pages/ProjectsPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useApp();
  const location = useLocation();

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return <>{children}</>;
};

const ScrollManager: React.FC = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '');

      const timer = window.setTimeout(() => {
        const target = document.getElementById(id);

        if (target) {
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        } else {
          window.scrollTo({ top: 0 });
        }
      }, 40);

      return () => window.clearTimeout(timer);
    }

    window.scrollTo({
      top: 0,
      behavior: 'instant' as ScrollBehavior,
    });
  }, [pathname, hash]);

  return null;
};

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <AppProvider>
        <BrowserRouter>
          <ScrollManager />

          <Routes>
            <Route path="/" element={<LandingPage />} />

            <Route path="/login" element={<LoginPage />} />

            <Route path="/signup" element={<SignUpPage />} />

            <Route
              path="/new-brief"
              element={
                <ProtectedRoute>
                  <RequestInputPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/analysis"
              element={
                <ProtectedRoute>
                  <AnalysisDashboardPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/brief"
              element={
                <ProtectedRoute>
                  <GeneratedBriefPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/projects"
              element={
                <ProtectedRoute>
                  <ProjectsPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<LandingPage />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </ToastProvider>
  );
};

export default App;
