import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type {
  AnalysisResult,
  BackendUser,
  BriefSaveStatus,
  ClarificationQuestion,
  ProjectBriefData,
  SavedAnalysis,
  SavedAnalysisSummary,
  UpdateBriefPayload,
  UserSession,
} from '../types/brief';
import { apiRequest } from '../lib/api';
import {
  analyzeRequestApi,
  deleteBriefApi,
  getBriefByIdApi,
  listBriefsApi,
  saveBriefApi,
  updateBriefApi,
} from '../lib/briefApi';
import { buildPdfSampleAnalysis } from '../lib/requestAnalyzer';

// Legacy localStorage keys removed on startup and logout to guarantee user isolation
const LEGACY_STORAGE_KEY_ANALYSIS = 'briefready_demo_analysis_v1';
const LEGACY_STORAGE_KEY_USER = 'briefready_demo_user_v1';
const LEGACY_STORAGE_KEY_ACCOUNTS = 'briefready_demo_accounts_v1';

const AUTO_SAVE_DEBOUNCE_MS = 800;

export interface AuthActionResult {
  ok: boolean;
  error?: string;
}

export interface AnalyzeAndSaveResult {
  ok: boolean;
  analysis?: AnalysisResult;
  savedId?: string;
  saved: boolean;
  error?: string;
  saveError?: string;
}

export interface SaveBriefActionResult {
  ok: boolean;
  id?: string;
  error?: string;
}

export interface OpenBriefResult {
  ok: boolean;
  status?: number;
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
  activeBriefId: string | null;
  activeBriefUpdatedAt: string | null;
  isAnalysisSaving: boolean;
  savedBriefs: SavedAnalysisSummary[];
  briefsLoading: boolean;
  briefsError: string | null;
  saveStatus: BriefSaveStatus;
  saveError: string | null;
  hasUnsavedChanges: boolean;
  setDraftProjectName: (value: string) => void;
  setDraftRequestText: (value: string) => void;
  signupAccount: (name: string, email: string, password: string) => Promise<AuthActionResult>;
  loginAccount: (email: string, password: string) => Promise<AuthActionResult>;
  logoutAccount: () => Promise<AuthActionResult>;
  analyzeAndSaveRequest: (
    originalRequest: string,
    projectName?: string
  ) => Promise<AnalyzeAndSaveResult>;
  saveCurrentAnalysis: () => Promise<SaveBriefActionResult>;
  refreshSavedBriefs: () => Promise<void>;
  openSavedBrief: (id: string, options?: { force?: boolean }) => Promise<OpenBriefResult>;
  flushBriefSave: () => Promise<SaveBriefActionResult>;
  deleteSavedBrief: (id: string) => Promise<AuthActionResult>;
  saveAnalysis: (result: AnalysisResult) => void;
  loadSampleAnalysis: () => AnalysisResult;
  updateQuestions: (questions: ClarificationQuestion[]) => void;
  updateBrief: (brief: ProjectBriefData) => void;
  startNewBriefFlow: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function clearLegacyLocalStorage(): void {
  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY_ANALYSIS);
    window.localStorage.removeItem(LEGACY_STORAGE_KEY_USER);
    window.localStorage.removeItem(LEGACY_STORAGE_KEY_ACCOUNTS);
  } catch {
    // Ignore storage errors in restricted browsing modes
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

function toSummary(item: SavedAnalysis): SavedAnalysisSummary {
  return {
    id: item.id,
    projectName: item.projectName,
    analysisDate: item.analysis.analysisDate,
    counts: {
      confirmed: item.analysis.confirmed.length,
      unclear: item.analysis.unclear.length,
      missing: item.analysis.missing.length,
      risks: item.analysis.risks.length,
      questions: item.analysis.questions.length,
    },
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

function upsertSummarySorted(
  list: SavedAnalysisSummary[],
  summary: SavedAnalysisSummary
): SavedAnalysisSummary[] {
  const next = list.filter((entry) => entry.id !== summary.id);
  next.unshift(summary);
  next.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  return next;
}

function stripBriefForPatch(brief: ProjectBriefData): Omit<ProjectBriefData, 'updatedAt'> {
  return {
    projectName: brief.projectName,
    description: brief.description,
    objective: brief.objective,
    targetAudience: brief.targetAudience,
    constraints: brief.constraints,
    confirmedDeliverables: brief.confirmedDeliverables,
    ...(brief.deliverableSources !== undefined
      ? { deliverableSources: brief.deliverableSources }
      : {}),
    unresolvedFields: brief.unresolvedFields,
    checklist: brief.checklist,
  };
}

function validatePatchPayload(
  projectName: string,
  brief: ProjectBriefData
): string | null {
  if (!projectName.trim()) {
    return 'Project name cannot be empty. Enter a project name to save your changes.';
  }
  if (projectName.trim().length > 120) {
    return 'Project name must be at most 120 characters long.';
  }
  if (brief.confirmedDeliverables.some((item) => !item.trim())) {
    return 'Confirmed deliverables cannot be empty. Remove or fill in blank rows before saving.';
  }
  return null;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [draftProjectName, setDraftProjectName] = useState<string>('');
  const [draftRequestText, setDraftRequestText] = useState<string>('');
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [activeBriefId, setActiveBriefId] = useState<string | null>(null);
  const [activeBriefUpdatedAt, setActiveBriefUpdatedAt] = useState<string | null>(null);
  const [isAnalysisSaving, setIsAnalysisSaving] = useState<boolean>(false);

  const [savedBriefs, setSavedBriefs] = useState<SavedAnalysisSummary[]>([]);
  const [briefsLoading, setBriefsLoading] = useState<boolean>(false);
  const [briefsError, setBriefsError] = useState<string | null>(null);

  const [saveStatus, setSaveStatus] = useState<BriefSaveStatus>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);

  // Refs for race-condition protection and preventing duplicate requests
  const userRef = useRef<UserSession | null>(null);
  const analysisRef = useRef<AnalysisResult | null>(null);
  const activeBriefIdRef = useRef<string | null>(null);
  const authEpochRef = useRef<number>(0);
  const loadSeqRef = useRef<number>(0);
  const editRevisionRef = useRef<number>(0);
  const saveTimerRef = useRef<number | null>(null);
  const saveInFlightRef = useRef<boolean>(false);
  const queuedSaveRef = useRef<boolean>(false);
  const analysisInFlightRef = useRef<boolean>(false);
  const createInFlightRef = useRef<boolean>(false);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    analysisRef.current = analysis;
  }, [analysis]);

  useEffect(() => {
    activeBriefIdRef.current = activeBriefId;
  }, [activeBriefId]);

  const cancelPendingSaveTimer = useCallback(() => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
  }, []);

  const resetWorkspaceState = useCallback(() => {
    cancelPendingSaveTimer();
    clearLegacyLocalStorage();
    loadSeqRef.current += 1;
    editRevisionRef.current = 0;
    saveInFlightRef.current = false;
    queuedSaveRef.current = false;
    analysisInFlightRef.current = false;
    createInFlightRef.current = false;
    analysisRef.current = null;
    activeBriefIdRef.current = null;

    setDraftProjectName('');
    setDraftRequestText('');
    setAnalysis(null);
    setActiveBriefId(null);
    setActiveBriefUpdatedAt(null);
    setIsAnalysisSaving(false);
    setSavedBriefs([]);
    setBriefsLoading(false);
    setBriefsError(null);
    setSaveStatus('idle');
    setSaveError(null);
    setHasUnsavedChanges(false);
  }, [cancelPendingSaveTimer]);

  const handleUnauthorized = useCallback(() => {
    authEpochRef.current += 1;
    userRef.current = null;
    setUser(null);
    resetWorkspaceState();
  }, [resetWorkspaceState]);

  const applyAuthenticatedUser = useCallback(
    (nextUser: BackendUser) => {
      authEpochRef.current += 1;
      resetWorkspaceState();
      const session = toUserSession(nextUser);
      userRef.current = session;
      setUser(session);
    },
    [resetWorkspaceState]
  );

  // Restore authenticated session from backend HTTP-only cookie on startup
  useEffect(() => {
    let active = true;
    clearLegacyLocalStorage();
    const startEpoch = authEpochRef.current;

    apiRequest<AuthUserResponse>('/auth/me', { method: 'GET' }).then((result) => {
      if (!active || authEpochRef.current !== startEpoch) return;
      if (result.ok && result.data?.user) {
        const session = toUserSession(result.data.user);
        userRef.current = session;
        setUser(session);
      } else {
        userRef.current = null;
        setUser(null);
        resetWorkspaceState();
      }
      setAuthLoading(false);
    });

    return () => {
      active = false;
      cancelPendingSaveTimer();
    };
  }, [cancelPendingSaveTimer, resetWorkspaceState]);

  const refreshSavedBriefs = useCallback(async () => {
    if (!userRef.current) return;
    const epoch = authEpochRef.current;
    setBriefsLoading(true);
    setBriefsError(null);

    const result = await listBriefsApi();
    if (authEpochRef.current !== epoch) return;

    if (result.status === 401) {
      handleUnauthorized();
      return;
    }

    if (!result.ok || !result.data?.items) {
      setBriefsError(result.error || 'Could not load saved projects.');
      setBriefsLoading(false);
      return;
    }

    setSavedBriefs(result.data.items);
    setBriefsLoading(false);
  }, [handleUnauthorized]);

  // Automatically load the logged-in user's saved project history when session changes
  useEffect(() => {
    if (authLoading || !user) return;
    void refreshSavedBriefs();
  }, [authLoading, user, refreshSavedBriefs]);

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

      applyAuthenticatedUser(result.data.user);
      return { ok: true };
    },
    [applyAuthenticatedUser]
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

      applyAuthenticatedUser(result.data.user);
      return { ok: true };
    },
    [applyAuthenticatedUser]
  );

  const logoutAccount = useCallback(async (): Promise<AuthActionResult> => {
    const result = await apiRequest<{ message: string }>('/auth/logout', {
      method: 'POST',
    });

    if (result.ok || result.status === 401) {
      authEpochRef.current += 1;
      userRef.current = null;
      setUser(null);
      resetWorkspaceState();
      return { ok: true };
    }

    return {
      ok: false,
      error: result.error || 'Could not sign out right now. Please try again.',
    };
  }, [resetWorkspaceState]);

  const flushBriefSave = useCallback(async (): Promise<SaveBriefActionResult> => {
    cancelPendingSaveTimer();
    const briefId = activeBriefIdRef.current;
    const currentAnalysis = analysisRef.current;

    if (!briefId || !currentAnalysis) {
      return { ok: false, error: 'This brief is not saved to your workspace yet.' };
    }

    if (saveInFlightRef.current) {
      queuedSaveRef.current = true;
      return { ok: true, id: briefId };
    }

    const syncedName =
      currentAnalysis.brief.projectName || currentAnalysis.projectName;
    const validationError = validatePatchPayload(syncedName, currentAnalysis.brief);
    if (validationError) {
      setSaveStatus('error');
      setSaveError(validationError);
      setHasUnsavedChanges(true);
      return { ok: false, error: validationError };
    }

    const epoch = authEpochRef.current;
    const sentRevision = editRevisionRef.current;

    const cleanBrief = stripBriefForPatch({
      ...currentAnalysis.brief,
      projectName: syncedName.trim(),
      confirmedDeliverables: currentAnalysis.brief.confirmedDeliverables.map((d) => d.trim()),
    });

    const payload: UpdateBriefPayload = {
      projectName: syncedName.trim(),
      brief: cleanBrief,
      questions: currentAnalysis.questions,
    };

    saveInFlightRef.current = true;
    queuedSaveRef.current = false;
    setSaveStatus('saving');
    setSaveError(null);

    const result = await updateBriefApi(briefId, payload);

    if (authEpochRef.current !== epoch) {
      return { ok: false, error: 'Session changed.' };
    }

    saveInFlightRef.current = false;

    if (result.status === 401) {
      handleUnauthorized();
      return { ok: false, error: 'Your session has expired. Please log in again.' };
    }

    if (!result.ok || !result.data?.item) {
      if (activeBriefIdRef.current === briefId) {
        setSaveStatus('error');
        setSaveError(
          result.error || 'Could not save your changes. Your edits are still here.'
        );
        setHasUnsavedChanges(true);
      }
      return {
        ok: false,
        error: result.error || 'Could not save your changes. Please try again.',
      };
    }

    const savedItem = result.data.item;
    setSavedBriefs((prev) => upsertSummarySorted(prev, toSummary(savedItem)));

    // Guard against stale responses overwriting newer local edits
    const stillSameBrief = activeBriefIdRef.current === briefId;
    const hasNewerLocalEdits = editRevisionRef.current !== sentRevision;

    if (stillSameBrief && !hasNewerLocalEdits) {
      analysisRef.current = savedItem.analysis;
      setAnalysis(savedItem.analysis);
      setActiveBriefUpdatedAt(savedItem.updatedAt);
      setDraftProjectName(savedItem.projectName);
      setSaveStatus('saved');
      setSaveError(null);
      setHasUnsavedChanges(false);
    } else if (stillSameBrief && hasNewerLocalEdits) {
      setActiveBriefUpdatedAt(savedItem.updatedAt);
      setHasUnsavedChanges(true);
      setSaveStatus('unsaved');
      if (queuedSaveRef.current || saveTimerRef.current === null) {
        queuedSaveRef.current = false;
        saveTimerRef.current = window.setTimeout(() => {
          void flushBriefSave();
        }, AUTO_SAVE_DEBOUNCE_MS);
      }
    }

    return { ok: true, id: savedItem.id };
  }, [cancelPendingSaveTimer, handleUnauthorized]);

  const scheduleAutoSave = useCallback(() => {
    if (!activeBriefIdRef.current) return;
    cancelPendingSaveTimer();
    setHasUnsavedChanges(true);
    setSaveStatus('unsaved');
    setSaveError(null);

    saveTimerRef.current = window.setTimeout(() => {
      void flushBriefSave();
    }, AUTO_SAVE_DEBOUNCE_MS);
  }, [cancelPendingSaveTimer, flushBriefSave]);

  const saveCurrentAnalysis = useCallback(async (): Promise<SaveBriefActionResult> => {
    const currentAnalysis = analysisRef.current;
    if (!currentAnalysis) {
      return { ok: false, error: 'No analysis available to save.' };
    }

    if (activeBriefIdRef.current) {
      return { ok: true, id: activeBriefIdRef.current };
    }

    if (createInFlightRef.current) {
      return { ok: false, error: 'Save already in progress.' };
    }

    const epoch = authEpochRef.current;
    const savedRevisionAtSend = editRevisionRef.current;
    createInFlightRef.current = true;
    setIsAnalysisSaving(true);
    setSaveStatus('saving');
    setSaveError(null);

    const result = await saveBriefApi(currentAnalysis);

    if (authEpochRef.current !== epoch) {
      return { ok: false, error: 'Session changed.' };
    }

    createInFlightRef.current = false;
    setIsAnalysisSaving(false);

    if (result.status === 401) {
      handleUnauthorized();
      return { ok: false, error: 'Your session has expired. Please log in again.' };
    }

    if (!result.ok || !result.data?.item) {
      setSaveStatus('error');
      setSaveError(
        result.error || 'Analysis generated, but saving to your workspace failed.'
      );
      setHasUnsavedChanges(true);
      return {
        ok: false,
        error: result.error || 'Could not save analysis to your workspace.',
      };
    }

    const savedItem = result.data.item;
    activeBriefIdRef.current = savedItem.id;
    setActiveBriefId(savedItem.id);
    setActiveBriefUpdatedAt(savedItem.updatedAt);
    setSavedBriefs((prev) => upsertSummarySorted(prev, toSummary(savedItem)));

    if (editRevisionRef.current === savedRevisionAtSend) {
      analysisRef.current = savedItem.analysis;
      setAnalysis(savedItem.analysis);
      setDraftProjectName(savedItem.projectName);
      setDraftRequestText(savedItem.originalRequest);
      setSaveStatus('saved');
      setSaveError(null);
      setHasUnsavedChanges(false);
    } else {
      scheduleAutoSave();
    }

    return { ok: true, id: savedItem.id };
  }, [handleUnauthorized, scheduleAutoSave]);

  const analyzeAndSaveRequest = useCallback(
    async (
      originalRequest: string,
      projectName?: string
    ): Promise<AnalyzeAndSaveResult> => {
      if (analysisInFlightRef.current) {
        return {
          ok: false,
          saved: false,
          error: 'An analysis is already running. Please wait.',
        };
      }

      const epoch = authEpochRef.current;
      analysisInFlightRef.current = true;
      cancelPendingSaveTimer();
      editRevisionRef.current += 1;

      const analyzeRes = await analyzeRequestApi(originalRequest, projectName);

      if (authEpochRef.current !== epoch) {
        analysisInFlightRef.current = false;
        return { ok: false, saved: false, error: 'Session changed.' };
      }

      if (analyzeRes.status === 401) {
        analysisInFlightRef.current = false;
        handleUnauthorized();
        return {
          ok: false,
          saved: false,
          error: 'Your session has expired. Please log in again.',
        };
      }

      if (!analyzeRes.ok || !analyzeRes.data?.analysis) {
        analysisInFlightRef.current = false;
        return {
          ok: false,
          saved: false,
          error: analyzeRes.error || 'Could not analyse the project request.',
        };
      }

      const generated = analyzeRes.data.analysis;
      activeBriefIdRef.current = null;
      analysisRef.current = generated;
      setActiveBriefId(null);
      setActiveBriefUpdatedAt(null);
      setAnalysis(generated);
      setDraftProjectName(generated.projectName);
      setDraftRequestText(generated.originalRequest);

      createInFlightRef.current = true;
      setIsAnalysisSaving(true);
      setSaveStatus('saving');
      setSaveError(null);

      const saveRes = await saveBriefApi(generated);

      if (authEpochRef.current !== epoch) {
        analysisInFlightRef.current = false;
        createInFlightRef.current = false;
        return { ok: false, saved: false, error: 'Session changed.' };
      }

      analysisInFlightRef.current = false;
      createInFlightRef.current = false;
      setIsAnalysisSaving(false);

      if (saveRes.status === 401) {
        handleUnauthorized();
        return {
          ok: false,
          saved: false,
          error: 'Your session has expired. Please log in again.',
        };
      }

      if (!saveRes.ok || !saveRes.data?.item) {
        setSaveStatus('error');
        setSaveError(
          saveRes.error ||
            'Analysis completed, but saving to your account failed. Click Retry Save.'
        );
        setHasUnsavedChanges(true);
        return {
          ok: true,
          analysis: generated,
          saved: false,
          saveError: saveRes.error || 'Could not save analysis to your workspace.',
        };
      }

      const savedItem = saveRes.data.item;
      activeBriefIdRef.current = savedItem.id;
      analysisRef.current = savedItem.analysis;
      setActiveBriefId(savedItem.id);
      setActiveBriefUpdatedAt(savedItem.updatedAt);
      setAnalysis(savedItem.analysis);
      setDraftProjectName(savedItem.projectName);
      setDraftRequestText(savedItem.originalRequest);
      setSavedBriefs((prev) => upsertSummarySorted(prev, toSummary(savedItem)));
      setSaveStatus('saved');
      setSaveError(null);
      setHasUnsavedChanges(false);

      return {
        ok: true,
        analysis: savedItem.analysis,
        savedId: savedItem.id,
        saved: true,
      };
    },
    [cancelPendingSaveTimer, handleUnauthorized]
  );

  const openSavedBrief = useCallback(
    async (id: string, options?: { force?: boolean }): Promise<OpenBriefResult> => {
      if (!options?.force && activeBriefIdRef.current === id && analysisRef.current) {
        return { ok: true };
      }

      const epoch = authEpochRef.current;
      const seq = (loadSeqRef.current += 1);
      const result = await getBriefByIdApi(id);

      if (authEpochRef.current !== epoch || loadSeqRef.current !== seq) {
        return { ok: false, error: 'Superseded by newer request.' };
      }

      if (result.status === 401) {
        handleUnauthorized();
        return { ok: false, status: 401, error: 'Your session has expired.' };
      }

      if (!result.ok || !result.data?.item) {
        return {
          ok: false,
          status: result.status,
          error: result.error || 'Saved project not found.',
        };
      }

      const item = result.data.item;
      cancelPendingSaveTimer();
      editRevisionRef.current += 1;
      activeBriefIdRef.current = item.id;
      analysisRef.current = item.analysis;
      setActiveBriefId(item.id);
      setActiveBriefUpdatedAt(item.updatedAt);
      setAnalysis(item.analysis);
      setDraftProjectName(item.projectName);
      setDraftRequestText(item.originalRequest);
      setSavedBriefs((prev) => upsertSummarySorted(prev, toSummary(item)));
      setSaveStatus('saved');
      setSaveError(null);
      setHasUnsavedChanges(false);

      return { ok: true };
    },
    [cancelPendingSaveTimer, handleUnauthorized]
  );

  const deleteSavedBrief = useCallback(
    async (id: string): Promise<AuthActionResult> => {
      const epoch = authEpochRef.current;
      const result = await deleteBriefApi(id);

      if (authEpochRef.current !== epoch) {
        return { ok: false, error: 'Session changed.' };
      }

      if (result.status === 401) {
        handleUnauthorized();
        return { ok: false, error: 'Your session has expired. Please log in again.' };
      }

      if (!result.ok) {
        return {
          ok: false,
          error: result.error || 'Could not delete saved project.',
        };
      }

      setSavedBriefs((prev) => prev.filter((item) => item.id !== id));

      if (activeBriefIdRef.current === id) {
        cancelPendingSaveTimer();
        editRevisionRef.current += 1;
        activeBriefIdRef.current = null;
        analysisRef.current = null;
        setActiveBriefId(null);
        setActiveBriefUpdatedAt(null);
        setAnalysis(null);
        setDraftProjectName('');
        setDraftRequestText('');
        setSaveStatus('idle');
        setSaveError(null);
        setHasUnsavedChanges(false);
      }

      return { ok: true };
    },
    [cancelPendingSaveTimer, handleUnauthorized]
  );

  const saveAnalysis = useCallback(
    (result: AnalysisResult) => {
      cancelPendingSaveTimer();
      editRevisionRef.current += 1;
      activeBriefIdRef.current = null;
      analysisRef.current = result;
      setActiveBriefId(null);
      setActiveBriefUpdatedAt(null);
      setAnalysis(result);
      setDraftProjectName(result.projectName);
      setDraftRequestText(result.originalRequest);
      setSaveStatus('idle');
      setSaveError(null);
      setHasUnsavedChanges(false);
    },
    [cancelPendingSaveTimer]
  );

  const loadSampleAnalysis = useCallback((): AnalysisResult => {
    const sample = buildPdfSampleAnalysis();
    saveAnalysis(sample);
    return sample;
  }, [saveAnalysis]);

  const updateQuestions = useCallback(
    (questions: ClarificationQuestion[]) => {
      const current = analysisRef.current;
      if (!current) return;
      const next: AnalysisResult = { ...current, questions };
      analysisRef.current = next;
      editRevisionRef.current += 1;
      setAnalysis(next);
      if (activeBriefIdRef.current) {
        scheduleAutoSave();
      }
    },
    [scheduleAutoSave]
  );

  const updateBrief = useCallback(
    (brief: ProjectBriefData) => {
      const current = analysisRef.current;
      if (!current) return;
      const stamped: ProjectBriefData = {
        ...brief,
        updatedAt: new Date().toISOString(),
      };
      const nextProjectName = stamped.projectName || current.projectName;
      const next: AnalysisResult = {
        ...current,
        projectName: nextProjectName,
        brief: stamped,
      };
      analysisRef.current = next;
      editRevisionRef.current += 1;
      setAnalysis(next);
      if (activeBriefIdRef.current) {
        scheduleAutoSave();
      }
    },
    [scheduleAutoSave]
  );

  const startNewBriefFlow = useCallback(() => {
    cancelPendingSaveTimer();
    editRevisionRef.current += 1;
    activeBriefIdRef.current = null;
    analysisRef.current = null;
    setDraftProjectName('');
    setDraftRequestText('');
    setAnalysis(null);
    setActiveBriefId(null);
    setActiveBriefUpdatedAt(null);
    setSaveStatus('idle');
    setSaveError(null);
    setHasUnsavedChanges(false);
  }, [cancelPendingSaveTimer]);

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        draftProjectName,
        draftRequestText,
        analysis,
        activeBriefId,
        activeBriefUpdatedAt,
        isAnalysisSaving,
        savedBriefs,
        briefsLoading,
        briefsError,
        saveStatus,
        saveError,
        hasUnsavedChanges,
        setDraftProjectName,
        setDraftRequestText,
        signupAccount,
        loginAccount,
        logoutAccount,
        analyzeAndSaveRequest,
        saveCurrentAnalysis,
        refreshSavedBriefs,
        openSavedBrief,
        flushBriefSave,
        deleteSavedBrief,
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
