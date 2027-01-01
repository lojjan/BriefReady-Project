import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  AnalysisResult,
  ClarificationQuestion,
  ProjectBriefData,
  UserSession,
} from '../types/brief';
import { buildPdfSampleAnalysis } from '../lib/requestAnalyzer';

const STORAGE_KEY_USER = 'briefready_demo_user_v1';
const STORAGE_KEY_PROFILES = 'briefready_demo_profiles_v1';
const STORAGE_KEY_ANALYSIS = 'briefready_demo_analysis_v1';

interface AppContextValue {
  user: UserSession | null;
  draftProjectName: string;
  draftRequestText: string;
  analysis: AnalysisResult | null;
  setDraftProjectName: (value: string) => void;
  setDraftRequestText: (value: string) => void;
  loginDemo: (name: string, email: string) => void;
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

  const loginDemo = useCallback((name: string, email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const profiles = readStorage<Record<string, string>>(STORAGE_KEY_PROFILES) ?? {};
    const savedName = profiles[cleanEmail];

    const derivedName =
      name.trim() ||
      savedName ||
      email
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase()) ||
      'Freelancer';

    if (name.trim()) {
      profiles[cleanEmail] = name.trim();
      try {
        window.localStorage.setItem(STORAGE_KEY_PROFILES, JSON.stringify(profiles));
      } catch {
        // Ignore storage errors
      }
    }

    setUser({
      name: derivedName,
      email: email.trim(),
      roleLabel: 'Freelancer · Demo Session',
      signedInAt: new Date().toISOString(),
    });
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
    setAnalysis((prev) =>
      prev ? { ...prev, projectName: brief.projectName || prev.projectName, brief } : prev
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
        loginDemo,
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
