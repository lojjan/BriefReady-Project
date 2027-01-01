import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  AnalysisResult,
  BackendUser,
  ClarificationQuestion,
  ProjectBriefData,
  UserSession,
} from '../types/brief';
import { apiRequest } from '../lib/api';
import { buildPdfSampleAnalysis } from '../lib/requestAnalyzer';

// Preserves analysis & project brief data locally until database persistence milestone
const STORAGE_KEY_ANALYSIS = 'briefready_demo_analysis_v1';

// Legacy demo authentication keys to clean up on startup
const LEGACY_STORAGE_KEY_USER = 'briefready_demo_user_v1';
const LEGACY_STORAGE_KEY_ACCOUNTS = 'briefready_demo_accounts_v1';

export interface AuthActionResult {
  ok: boolean;
  error?: string;
}

interface AuthUserResponse {
  user: BackendUser;
}

interface AppContextValue {
  user: UserSession | null;
  authLoading: boolean;
  draftProjectName: string;
  draftRequestText: string;
  analysis: AnalysisResult | null;
  setDraftProjectName: (value: string) => void;
  setDraftRequestText: (value: string) => void;
  signupAccount: (name: string, email: string, password: string) => Promise<AuthActionResult>;
  loginAccount: (email: string, password: string) => Promise<AuthActionResult>;
  logoutAccount: () => Promise<AuthActionResult>;
  saveAnalysis: (result: AnalysisResult) => void;
  loadSampleAnalysis: () => AnalysisResult;
  updateQuestions: (questions: ClarificationQuestion[]) => void;
  updateBrief: (brief: ProjectBriefData) => void;
  startNewBriefFlow: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function readStorage<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function toUserSession(user: BackendUser): UserSession {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    roleLabel: 'Freelancer Account',
    signedInAt: user.createdAt,
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(() =>
    readStorage<AnalysisResult>(STORAGE_KEY_ANALYSIS)
  );
  const [draftProjectName, setDraftProjectName] = useState<string>(
    () => analysis?.projectName ?? ''
  );
  const [draftRequestText, setDraftRequestText] = useState<string>(
    () => analysis?.originalRequest ?? ''
  );

  // Restore authenticated session from backend HTTP-only cookie on startup
  useEffect(() => {
    let active = true;

    try {
      window.localStorage.removeItem(LEGACY_STORAGE_KEY_USER);
      window.localStorage.removeItem(LEGACY_STORAGE_KEY_ACCOUNTS);
    } catch {
      // Ignore storage errors in restricted browsing modes
    }

    apiRequest<AuthUserResponse>('/auth/me', { method: 'GET' }).then((result) => {
      if (!active) return;
      if (result.ok && result.data?.user) {
        setUser(toUserSession(result.data.user));
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      if (analysis) {
        window.localStorage.setItem(STORAGE_KEY_ANALYSIS, JSON.stringify(analysis));
      } else {
        window.localStorage.removeItem(STORAGE_KEY_ANALYSIS);
      }
    } catch {
      // Ignore storage errors
    }
  }, [analysis]);

  const signupAccount = useCallback(
    async (name: string, email: string, password: string): Promise<AuthActionResult> => {
      const result = await apiRequest<AuthUserResponse>('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      if (!result.ok || !result.data?.user) {
        return {
          ok: false,
          error: result.error || 'Could not create account. Please try again.',
        };
      }

      setUser(toUserSession(result.data.user));
      return { ok: true };
    },
    []
  );

  const loginAccount = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const result = await apiRequest<AuthUserResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      if (!result.ok || !result.data?.user) {
        return {
          ok: false,
          error: result.error || 'Invalid email or password.',
        };
      }

      setUser(toUserSession(result.data.user));
      return { ok: true };
    },
    []
  );

  const logoutAccount = useCallback(async (): Promise<AuthActionResult> => {
    const result = await apiRequest<{ message: string }>('/auth/logout', {
      method: 'POST',
    });

    // Clear frontend session state on success or if the session was already expired (401)
    if (result.ok || result.status === 401) {
      setUser(null);
      return { ok: true };
    }

    return {
      ok: false,
      error: result.error || 'Could not sign out right now. Please try again.',
    };
  }, []);

  const saveAnalysis = useCallback((result: AnalysisResult) => {
    setAnalysis(result);
    setDraftProjectName(result.projectName);
    setDraftRequestText(result.originalRequest);
  }, []);

  const loadSampleAnalysis = useCallback((): AnalysisResult => {
    const sample = buildPdfSampleAnalysis();
    setAnalysis(sample);
    setDraftProjectName(sample.projectName);
    setDraftRequestText(sample.originalRequest);
    return sample;
  }, []);

  const updateQuestions = useCallback((questions: ClarificationQuestion[]) => {
    setAnalysis((prev) => (prev ? { ...prev, questions } : prev));
  }, []);

  const updateBrief = useCallback((brief: ProjectBriefData) => {
    const stamped: ProjectBriefData = {
      ...brief,
      updatedAt: new Date().toISOString(),
    };
    setAnalysis((prev) =>
      prev ? { ...prev, projectName: stamped.projectName || prev.projectName, brief: stamped } : prev
    );
  }, []);

  const startNewBriefFlow = useCallback(() => {
    setDraftProjectName('');
    setDraftRequestText('');
    setAnalysis(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        draftProjectName,
        draftRequestText,
        analysis,
        setDraftProjectName,
        setDraftRequestText,
        signupAccount,
        loginAccount,
        logoutAccount,
        saveAnalysis,
        loadSampleAnalysis,
        updateQuestions,
        updateBrief,
        startNewBriefFlow,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
