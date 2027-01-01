
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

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
const STORAGE_KEY_PROJECTS = 'briefready_demo_projects_v1';
const STORAGE_KEY_ACTIVE_PROJECT = 'briefready_demo_active_project_v1';

interface DemoAccount {
  name: string;
  password: string;
}

export interface ProjectRecord {
  id: string;
  projectName: string;
  updatedAt: string;
  analysis: AnalysisResult;
}

export interface AuthResult {
  ok: boolean;
  message?: string;
}

interface AppContextValue {
  user: UserSession | null;
  draftProjectName: string;
  draftRequestText: string;
  analysis: AnalysisResult | null;
  projects: ProjectRecord[];
  currentProjectId: string | null;

  setDraftProjectName: (value: string) => void;
  setDraftRequestText: (value: string) => void;

  registerDemo: (name: string, email: string, password: string) => AuthResult;
  loginDemo: (email: string, password: string) => AuthResult;
  hasRegisteredEmail: (email: string) => boolean;
  logoutDemo: () => void;

  saveAnalysis: (result: AnalysisResult) => void;
  loadSampleAnalysis: () => AnalysisResult;
  updateQuestions: (questions: ClarificationQuestion[]) => void;
  updateBrief: (brief: ProjectBriefData) => void;

  openProject: (id: string) => void;
  deleteProject: (id: string) => void;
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

function readAccounts(): Record<string, DemoAccount> {
  const raw = readStorage<Record<string, unknown>>(STORAGE_KEY_PROFILES);

  if (!raw || typeof raw !== 'object') return {};

  const accounts: Record<string, DemoAccount> = {};

  for (const [email, value] of Object.entries(raw)) {
    if (!value || typeof value !== 'object') continue;

    const record = value as Partial<DemoAccount>;

    if (
      typeof record.name !== 'string' ||
      typeof record.password !== 'string'
    ) {
      continue;
    }

    accounts[email] = {
      name: record.name,
      password: record.password,
    };
  }

  return accounts;
}

function writeAccounts(accounts: Record<string, DemoAccount>) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY_PROFILES,
      JSON.stringify(accounts)
    );
  } catch {
    // Storage may be unavailable.
  }
}

function readProjects(): ProjectRecord[] {
  const stored = readStorage<ProjectRecord[]>(STORAGE_KEY_PROJECTS);

  if (!Array.isArray(stored)) return [];

  return stored.filter(
    (project) =>
      project &&
      typeof project.id === 'string' &&
      typeof project.updatedAt === 'string' &&
      project.analysis &&
      typeof project.analysis === 'object'
  );
}

function openSession(name: string, email: string): UserSession {
  return {
    name,
    email,
    roleLabel: 'Freelancer · Demo Session',
    signedInAt: new Date().toISOString(),
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<UserSession | null>(() =>
    readStorage<UserSession>(STORAGE_KEY_USER)
  );

  const [analysis, setAnalysis] = useState<AnalysisResult | null>(() =>
    readStorage<AnalysisResult>(STORAGE_KEY_ANALYSIS)
  );

  const [projects, setProjects] = useState<ProjectRecord[]>(readProjects);

  const [currentProjectId, setCurrentProjectId] = useState<string | null>(
    () => readStorage<string>(STORAGE_KEY_ACTIVE_PROJECT)
  );

  const [draftProjectName, setDraftProjectName] = useState<string>(
    () => analysis?.projectName ?? ''
  );

  const [draftRequestText, setDraftRequestText] = useState<string>(
    () => analysis?.originalRequest ?? ''
  );

  // Save the signed-in demo user.
  useEffect(() => {
    try {
      if (user) {
        window.localStorage.setItem(
          STORAGE_KEY_USER,
          JSON.stringify(user)
        );
      } else {
        window.localStorage.removeItem(STORAGE_KEY_USER);
      }
    } catch {
      // Storage may be unavailable.
    }
  }, [user]);

  // Check that the demo account still exists.
  useEffect(() => {
    if (!user) return;

    const account = readAccounts()[user.email.trim().toLowerCase()];

    if (!account) {
      setUser(null);
    }
  }, [user]);

  // Save the currently open analysis for compatibility with the existing app.
  useEffect(() => {
    try {
      if (analysis) {
        window.localStorage.setItem(
          STORAGE_KEY_ANALYSIS,
          JSON.stringify(analysis)
        );
      } else {
        window.localStorage.removeItem(STORAGE_KEY_ANALYSIS);
      }
    } catch {
      // Storage may be unavailable.
    }
  }, [analysis]);

  // Save the project library.
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY_PROJECTS,
        JSON.stringify(projects)
      );
    } catch {
      // Storage may be unavailable.
    }
  }, [projects]);

  // Remember which project is currently open.
  useEffect(() => {
    try {
      if (currentProjectId) {
        window.localStorage.setItem(
          STORAGE_KEY_ACTIVE_PROJECT,
          JSON.stringify(currentProjectId)
        );
      } else {
        window.localStorage.removeItem(STORAGE_KEY_ACTIVE_PROJECT);
      }
    } catch {
      // Storage may be unavailable.
    }
  }, [currentProjectId]);

  // Automatically save changes to the currently open project.
  useEffect(() => {
    if (!analysis) return;

    const projectId = currentProjectId || `project-${Date.now()}`;

    if (!currentProjectId) {
      setCurrentProjectId(projectId);
    }

    const record: ProjectRecord = {
      id: projectId,
      projectName: analysis.projectName || 'Untitled Project',
      updatedAt: new Date().toISOString(),
      analysis,
    };

    setProjects((previous) => {
      const exists = previous.some((project) => project.id === projectId);

      if (exists) {
        return previous.map((project) =>
          project.id === projectId ? record : project
        );
      }

      return [record, ...previous];
    });
  }, [analysis, currentProjectId]);

  const registerDemo = useCallback(
    (name: string, email: string, password: string): AuthResult => {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = name.trim();
      const accounts = readAccounts();

      if (accounts[cleanEmail]) {
        return {
          ok: false,
          message: 'An account with this email already exists. Please log in.',
        };
      }

      accounts[cleanEmail] = {
        name: cleanName,
        password,
      };

      writeAccounts(accounts);
      setUser(openSession(cleanName, cleanEmail));

      return { ok: true };
    },
    []
  );

  const loginDemo = useCallback(
    (email: string, password: string): AuthResult => {
      const cleanEmail = email.trim().toLowerCase();
      const account = readAccounts()[cleanEmail];

      if (!account) {
        return {
          ok: false,
          message: 'No account found for this email. Please create an account.',
        };
      }

      if (account.password !== password) {
        return {
          ok: false,
          message: 'Incorrect password for this email.',
        };
      }

      setUser(openSession(account.name, cleanEmail));

      return { ok: true };
    },
    []
  );

  const hasRegisteredEmail = useCallback((email: string) => {
    return Boolean(readAccounts()[email.trim().toLowerCase()]);
  }, []);

  const logoutDemo = useCallback(() => {
    setUser(null);
  }, []);

  const saveAnalysis = useCallback((result: AnalysisResult) => {
    const id = `project-${Date.now()}`;

    setCurrentProjectId(id);
    setAnalysis(result);
    setDraftProjectName(result.projectName);
    setDraftRequestText(result.originalRequest);
  }, []);

  const loadSampleAnalysis = useCallback((): AnalysisResult => {
    const sample = buildPdfSampleAnalysis();

    saveAnalysis(sample);

    return sample;
  }, [saveAnalysis]);

  const updateQuestions = useCallback(
    (questions: ClarificationQuestion[]) => {
      setAnalysis((previous) =>
        previous ? { ...previous, questions } : previous
      );
    },
    []
  );

  const updateBrief = useCallback((brief: ProjectBriefData) => {
    setAnalysis((previous) =>
      previous
        ? {
            ...previous,
            projectName: brief.projectName || previous.projectName,
            brief,
          }
        : previous
    );

    setDraftProjectName(brief.projectName);
  }, []);

  const openProject = useCallback(
    (id: string) => {
      const project = projects.find((item) => item.id === id);

      if (!project) return;

      setCurrentProjectId(project.id);
      setAnalysis(project.analysis);
      setDraftProjectName(project.analysis.projectName);
      setDraftRequestText(project.analysis.originalRequest);
    },
    [projects]
  );

  const deleteProject = useCallback(
    (id: string) => {
      setProjects((previous) =>
        previous.filter((project) => project.id !== id)
      );

      if (currentProjectId === id) {
        setCurrentProjectId(null);
        setAnalysis(null);
        setDraftProjectName('');
        setDraftRequestText('');
      }
    },
    [currentProjectId]
  );

  const startNewBriefFlow = useCallback(() => {
    // Clear the current workspace, but keep saved projects.
    setDraftProjectName('');
    setDraftRequestText('');
    setAnalysis(null);
    setCurrentProjectId(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        draftProjectName,
        draftRequestText,
        analysis,
        projects,
        currentProjectId,
        setDraftProjectName,
        setDraftRequestText,
        registerDemo,
        loginDemo,
        hasRegisteredEmail,
        logoutDemo,
        saveAnalysis,
        loadSampleAnalysis,
        updateQuestions,
        updateBrief,
        openProject,
        deleteProject,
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
