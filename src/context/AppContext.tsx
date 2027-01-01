import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  AnalysisResult,
  ClarificationQuestion,
  ProjectBriefData,
  StoredUserAccount,
  UserSession,
} from '../types/brief';
import { buildPdfSampleAnalysis } from '../lib/requestAnalyzer';

const STORAGE_KEY_USER = 'briefready_demo_user_v1';
const STORAGE_KEY_ACCOUNTS = 'briefready_demo_accounts_v1';
const STORAGE_KEY_ANALYSIS = 'briefready_demo_analysis_v1';

export interface AuthActionResult {
  ok: boolean;
  error?: string;
}

interface AppContextValue {
  user: UserSession | null;
  draftProjectName: string;
  draftRequestText: string;
  analysis: AnalysisResult | null;
  setDraftProjectName: (value: string) => void;
  setDraftRequestText: (value: string) => void;
  signupAccount: (name: string, email: string, password: string) => AuthActionResult;
  loginAccount: (email: string, password: string) => AuthActionResult;
  logoutDemo: () => void;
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

function hashLocalPassword(password: string): string {
  let hash = 5381;
  for (let i = 0; i < password.length; i += 1) {
    hash = (hash * 33) ^ password.charCodeAt(i);
  }
  return `br_${(hash >>> 0).toString(16)}`;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(() =>
    readStorage<UserSession>(STORAGE_KEY_USER)
  );
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(() =>
    readStorage<AnalysisResult>(STORAGE_KEY_ANALYSIS)
  );
  const [draftProjectName, setDraftProjectName] = useState<string>(
    () => analysis?.projectName ?? ''
  );
  const [draftRequestText, setDraftRequestText] = useState<string>(
    () => analysis?.originalRequest ?? ''
  );

  useEffect(() => {
    try {
      if (user) {
        window.localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(STORAGE_KEY_USER);
      }
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, [user]);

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
    (name: string, email: string, password: string): AuthActionResult => {
      const cleanName = name.trim();
      const cleanEmail = email.trim().toLowerCase();

      if (cleanName.length < 2) {
        return { ok: false, error: 'Please enter your full name.' };
      }

      const accounts = readStorage<StoredUserAccount[]>(STORAGE_KEY_ACCOUNTS) ?? [];
      if (accounts.some((acc) => acc.email === cleanEmail)) {
        return {
          ok: false,
          error: 'An account with this email already exists. Please log in instead.',
        };
      }

      const newAccount: StoredUserAccount = {
        name: cleanName,
        email: cleanEmail,
        passwordHash: hashLocalPassword(password),
        createdAt: new Date().toISOString(),
      };

      try {
        window.localStorage.setItem(
          STORAGE_KEY_ACCOUNTS,
          JSON.stringify([...accounts, newAccount])
        );
      } catch {
        // Ignore storage errors
      }

      setUser({
        name: cleanName,
        email: cleanEmail,
        roleLabel: 'Freelancer · Local Session',
        signedInAt: new Date().toISOString(),
      });

      return { ok: true };
    },
    []
  );

  const loginAccount = useCallback((email: string, password: string): AuthActionResult => {
    const cleanEmail = email.trim().toLowerCase();
    const accounts = readStorage<StoredUserAccount[]>(STORAGE_KEY_ACCOUNTS) ?? [];
    const matched = accounts.find((acc) => acc.email === cleanEmail);

    if (!matched) {
      return {
        ok: false,
        error: 'No account found for that email address. Create an account first to get started.',
      };
    }

    if (matched.passwordHash !== hashLocalPassword(password)) {
      return {
        ok: false,
        error: 'Incorrect password. Please try again or use Forgot password.',
      };
    }

    setUser({
      name: matched.name,
      email: matched.email,
      roleLabel: 'Freelancer · Local Session',
      signedInAt: new Date().toISOString(),
    });

    return { ok: true };
  }, []);

  const logoutDemo = useCallback(() => {
    setUser(null);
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
        draftProjectName,
        draftRequestText,
        analysis,
        setDraftProjectName,
        setDraftRequestText,
        signupAccount,
        loginAccount,
        logoutDemo,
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
