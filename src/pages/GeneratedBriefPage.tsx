import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckSquare,
  ClipboardCopy,
  Copy,
  FilePlus2,
  History,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { OriginalRequestBanner } from '../components/workspace/OriginalRequestBanner';
import { EmptyWorkspaceState } from '../components/workspace/EmptyWorkspaceState';
import { SaveStatusIndicator } from '../components/workspace/SaveStatusIndicator';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import {
  copyTextToClipboard,
  formatChecklistText,
  formatFullBriefText,
} from '../lib/briefFormatters';
import type { ChecklistItem } from '../types/brief';

export const GeneratedBriefPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const {
    analysis,
    activeBriefId,
    activeBriefUpdatedAt,
    saveStatus,
    saveError,
    hasUnsavedChanges,
    openSavedBrief,
    flushBriefSave,
    saveCurrentAnalysis,
    deleteSavedBrief,
    updateBrief,
    startNewBriefFlow,
  } = useApp();
  const { showToast } = useToast();

  const [loadingBrief, setLoadingBrief] = useState(Boolean(id && id !== activeBriefId));
  const [loadError, setLoadError] = useState<string | null>(null);

  const [editingOverview, setEditingOverview] = useState(false);
  const [showOptionalAudience, setShowOptionalAudience] = useState(false);
  const [showOptionalConstraints, setShowOptionalConstraints] = useState(false);

  const [newDeliverable, setNewDeliverable] = useState('');
  const [newUnresolvedField, setNewUnresolvedField] = useState('');
  const [newChecklistLabel, setNewChecklistLabel] = useState('');
  const [newChecklistType, setNewChecklistType] = useState<ChecklistItem['type']>('confirmed');

  const [copiedBrief, setCopiedBrief] = useState(false);
  const [copiedChecklist, setCopiedChecklist] = useState(false);
  const [confirmNewOpen, setConfirmNewOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLoadingBrief(false);
      setLoadError(null);
      return;
    }

    if (activeBriefId === id && analysis) {
      setLoadingBrief(false);
      setLoadError(null);
      return;
    }

    let cancelled = false;
    setLoadingBrief(true);
    setLoadError(null);

    openSavedBrief(id).then((res) => {
      if (cancelled) return;
      if (!res.ok) {
        if (res.error !== 'Superseded by newer request.') {
          setLoadError(res.error || 'Could not load this saved project brief.');
        }
      }
      setLoadingBrief(false);
    });

    return () => {
      cancelled = true;
    };
  }, [id, activeBriefId, analysis, openSavedBrief]);

  const handleSaveNow = async () => {
    const res = await flushBriefSave();
    if (res.ok) {
      showToast('Project brief saved.', 'success');
    } else if (res.error) {
      showToast(res.error, 'error');
    }
  };

  const handleRetryInitialSave = async () => {
    const res = await saveCurrentAnalysis();
    if (res.ok && res.id) {
      showToast('Project brief saved to your workspace.', 'success');
      navigate(`/brief/${res.id}`, { replace: true });
    } else if (res.error) {
      showToast(res.error, 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!activeBriefId || isDeleting) return;
    setIsDeleting(true);
    setDeleteError(null);

    const res = await deleteSavedBrief(activeBriefId);
    setIsDeleting(false);

    if (!res.ok) {
      setDeleteError(res.error || 'Could not delete this project brief.');
      return;
    }

    setConfirmDeleteOpen(false);
    showToast('Project brief deleted.', 'info');
    navigate('/history');
  };

  if (loadingBrief) {
    return (
      <AppShell
        pageTitle="Generated Project Brief"
        pageSubtitle="Loading saved brief from your workspace"
      >
        <Card className="mx-auto max-w-xl p-10 text-center">
          <Loader2
            className="mx-auto h-6 w-6 animate-spin text-[#DC2626]"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-medium text-[#525252]">
            Loading saved project brief…
          </p>
        </Card>
      </AppShell>
    );
  }

  if (loadError) {
    return (
      <AppShell
        pageTitle="Generated Project Brief"
        pageSubtitle="Could not open saved brief"
      >
        <Card className="mx-auto max-w-xl p-8 text-center border-[#FECACA]">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-[#0A0A0A]">
            Saved project brief unavailable
          </h2>
          <p className="mt-2 text-sm text-[#525252]">{loadError}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" onClick={() => navigate('/history')}>
              <History className="h-4 w-4" aria-hidden="true" />
              Back to Saved Projects
            </Button>
            <Button variant="secondary" onClick={() => navigate('/new-brief')}>
              New Brief
            </Button>
          </div>
        </Card>
      </AppShell>
    );
  }

  if (!analysis) {
    return (
      <AppShell
        pageTitle="Generated Project Brief"
        pageSubtitle="Page 4 · Editable project brief, unresolved fields & checklist"
      >
        <EmptyWorkspaceState
          title="No project brief generated yet"
          description="Submit and analyse a client request first, open a project from Saved Projects, or explore a local sample preview."
        />
      </AppShell>
    );
  }

  const { brief } = analysis;
  const analysisTargetPath = activeBriefId ? `/analysis/${activeBriefId}` : '/analysis';
  const lastSavedAt = activeBriefUpdatedAt || brief.updatedAt;

  const patchBrief = (partial: Partial<typeof brief>) => {
    updateBrief({ ...brief, ...partial });
  };

  // Deliverables CRUD
  const handleAddDeliverable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeliverable.trim()) return;
    patchBrief({
      confirmedDeliverables: [...brief.confirmedDeliverables, newDeliverable.trim()],
    });
    setNewDeliverable('');
    showToast('Deliverable added.', 'success');
  };

  const handleUpdateDeliverable = (index: number, value: string) => {
    const next = [...brief.confirmedDeliverables];
    next[index] = value;
    patchBrief({ confirmedDeliverables: next });
  };

  const handleRemoveDeliverable = (index: number) => {
    patchBrief({
      confirmedDeliverables: brief.confirmedDeliverables.filter((_, i) => i !== index),
    });
    showToast('Deliverable removed.', 'info');
  };

  // Unresolved Requirements CRUD
  const handleAddUnresolved = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUnresolvedField.trim()) return;
    patchBrief({
      unresolvedFields: [
        ...brief.unresolvedFields,
        {
          id: `uf-custom-${Date.now()}`,
          field: newUnresolvedField.trim(),
          status: 'To be confirmed',
        },
      ],
    });
    setNewUnresolvedField('');
    showToast('Unresolved requirement added.', 'success');
  };

  const handleUpdateUnresolved = (
    id: string,
    key: 'field' | 'status',
    value: string
  ) => {
    patchBrief({
      unresolvedFields: brief.unresolvedFields.map((row) =>
        row.id === id ? { ...row, [key]: value } : row
      ),
    });
  };

  const handleRemoveUnresolved = (id: string) => {
    patchBrief({
      unresolvedFields: brief.unresolvedFields.filter((row) => row.id !== id),
    });
    showToast('Unresolved row removed.', 'info');
  };

  // Checklist CRUD
  const handleToggleChecklist = (id: string) => {
    patchBrief({
      checklist: brief.checklist.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      ),
    });
  };

  const handleUpdateChecklistLabel = (id: string, label: string) => {
    patchBrief({
      checklist: brief.checklist.map((item) =>
        item.id === id ? { ...item, label } : item
      ),
    });
  };

  const handleToggleChecklistType = (id: string) => {
    patchBrief({
      checklist: brief.checklist.map((item) =>
        item.id === id
          ? {
              ...item,
              type: item.type === 'confirmed' ? 'follow-up' : 'confirmed',
            }
          : item
      ),
    });
  };

  const handleRemoveChecklist = (id: string) => {
    patchBrief({
      checklist: brief.checklist.filter((item) => item.id !== id),
    });
    showToast('Checklist item removed.', 'info');
  };

  const handleAddChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChecklistLabel.trim()) return;
    patchBrief({
      checklist: [
        ...brief.checklist,
        {
          id: `cl-custom-${Date.now()}`,
          label: newChecklistLabel.trim(),
          type: newChecklistType,
          checked: false,
        },
      ],
    });
    setNewChecklistLabel('');
    showToast('Checklist item added.', 'success');
  };

  // Actions
  const handleCopyBrief = async () => {
    const ok = await copyTextToClipboard(formatFullBriefText(brief));
    if (ok) {
      setCopiedBrief(true);
      showToast('Complete project brief copied to clipboard.', 'success');
      window.setTimeout(() => setCopiedBrief(false), 1800);
    } else {
      showToast('Could not copy automatically. Please copy manually.', 'error');
    }
  };

  const handleCopyChecklist = async () => {
    const ok = await copyTextToClipboard(formatChecklistText(brief.checklist));
    if (ok) {
      setCopiedChecklist(true);
      showToast('Deliverables checklist copied to clipboard.', 'success');
      window.setTimeout(() => setCopiedChecklist(false), 1800);
    } else {
      showToast('Could not copy automatically. Please copy manually.', 'error');
    }
  };

  const handleStartNew = () => {
    setConfirmNewOpen(false);
    startNewBriefFlow();
    showToast('Ready for a new project request.', 'info');
    navigate('/new-brief');
  };

  const hasAudience = Boolean(brief.targetAudience.trim()) || showOptionalAudience;
  const hasConstraints = Boolean(brief.constraints.trim()) || showOptionalConstraints;

  return (
    <AppShell
      pageTitle="Generated Project Brief"
      pageSubtitle="Page 4 · Edit overview, deliverables, unresolved fields & checklist"
    >
      <div className="space-y-6">
        {/* Top Heading & Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#DC2626]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" aria-hidden="true" />
              Step 3 of 3
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-[#0A0A0A] sm:text-3xl">
              {brief.projectName || 'Project Brief'}
            </h1>
            <p className="mt-1 text-sm text-[#525252]">
              Review and edit every field below before copying your brief to send to the
              client.
              {lastSavedAt && activeBriefId && (
                <span className="ml-2 text-xs text-[#737373]">
                  · Saved {new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" size="sm" onClick={handleCopyBrief}>
              {copiedBrief ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Brief Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy Brief
                </>
              )}
            </Button>
            <Button variant="secondary" size="sm" onClick={handleCopyChecklist}>
              {copiedChecklist ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                  Checklist Copied
                </>
              ) : (
                <>
                  <ClipboardCopy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy Checklist
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Save Status / Manual Save / Retry */}
        <SaveStatusIndicator
          activeBriefId={activeBriefId}
          isSamplePreview={analysis.isSampleMatch}
          saveStatus={saveStatus}
          saveError={saveError}
          hasUnsavedChanges={hasUnsavedChanges}
          updatedAt={lastSavedAt}
          onSaveNow={() => void handleSaveNow()}
          onRetryInitialSave={() => void handleRetryInitialSave()}
        />

        {/* Preserved Original Request (collapsed by default here) */}
        <OriginalRequestBanner
          originalRequest={analysis.originalRequest}
          defaultOpen={false}
        />

        {/* A. Project Overview */}
        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-[#0A0A0A]">Project Overview</h2>
            <Button
              variant={editingOverview ? 'dark' : 'secondary'}
              size="sm"
              onClick={() => setEditingOverview((prev) => !prev)}
            >
              {editingOverview ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Done Editing
                </>
              ) : (
                <>
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit Overview
                </>
              )}
            </Button>
          </div>

          {editingOverview ? (
            <div className="mt-5 space-y-4">
              <Input
                id="brief-name"
                label="Project name"
                value={brief.projectName}
                onChange={(e) => patchBrief({ projectName: e.target.value })}
              />
              <Textarea
                id="brief-description"
                label="Project description"
                rows={3}
                value={brief.description}
                onChange={(e) => patchBrief({ description: e.target.value })}
              />
              <Textarea
                id="brief-objective"
                label="Project objective"
                rows={2}
                value={brief.objective}
                onChange={(e) => patchBrief({ objective: e.target.value })}
              />
              {hasAudience ? (
                <Input
                  id="brief-audience"
                  label="Target audience (optional)"
                  placeholder="Specify only once confirmed with the client"
                  value={brief.targetAudience}
                  onChange={(e) => patchBrief({ targetAudience: e.target.value })}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setShowOptionalAudience(true)}
                  className="text-xs font-semibold text-[#DC2626] hover:text-[#B91C1C] cursor-pointer"
                >
                  + Add target audience (currently omitted because unspecified)
                </button>
              )}
              {hasConstraints ? (
                <div className="pt-1">
                  <Input
                    id="brief-constraints"
                    label="Project constraints (optional)"
                    placeholder="Specify budget, tech, or deadline constraints once confirmed"
                    value={brief.constraints}
                    onChange={(e) => patchBrief({ constraints: e.target.value })}
                  />
                </div>
              ) : (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowOptionalConstraints(true)}
                    className="text-xs font-semibold text-[#DC2626] hover:text-[#B91C1C] cursor-pointer"
                  >
                    + Add project constraints (currently omitted because unspecified)
                  </button>
                </div>
              )}
            </div>
          ) : (
            <dl className="mt-4 space-y-4">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-[#737373]">
                  Project Name
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#0A0A0A]">
                  {brief.projectName || 'Untitled Project'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-[#737373]">
                  Project Description
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-[#262626]">
                  {brief.description}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-[#737373]">
                  Project Objective
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-[#262626]">
                  {brief.objective}
                </dd>
              </div>
              {brief.targetAudience.trim() && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-[#737373]">
                    Target Audience
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-[#262626]">
                    {brief.targetAudience}
                  </dd>
                </div>
              )}
              {brief.constraints.trim() && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-[#737373]">
                    Project Constraints
                  </dt>
                  <dd className="mt-1 text-sm leading-relaxed text-[#262626]">
                    {brief.constraints}
                  </dd>
                </div>
              )}
            </dl>
          )}
        </Card>

        {/* B. Confirmed Deliverables */}
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#0A0A0A]">
                Confirmed Deliverables
              </h2>
              <p className="mt-0.5 text-xs text-[#525252]">
                Deliverables explicitly supported by the client’s original request.
              </p>
            </div>
            <Badge variant="confirmed" dot>
              <span>
                <span className="tabular-nums">{brief.confirmedDeliverables.length}</span> confirmed
              </span>
            </Badge>
          </div>

          <ul className="mt-4 space-y-2.5">
            {brief.confirmedDeliverables.map((item, index) => {
              const source = brief.deliverableSources?.[item];
              return (
                <li key={index} className="rounded-xl border border-[#BBF7D0]/80 bg-[#F0FDF4]/35 p-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => handleUpdateDeliverable(index, e.target.value)}
                      className="flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm font-semibold text-[#0A0A0A] hover:border-[#D4D4D4] focus:border-[#DC2626] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#DC2626]/20"
                      aria-label={`Confirmed deliverable ${index + 1}`}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveDeliverable(index)}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white text-[#737373] hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
                      aria-label="Remove deliverable"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  {source && (
                    <p className="mt-1 px-2 text-xs text-[#15803D]">
                      Source phrase: <q className="font-medium">{source}</q>
                    </p>
                  )}
                </li>
              );
            })}
          </ul>

          <form onSubmit={handleAddDeliverable} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={newDeliverable}
              onChange={(e) => setNewDeliverable(e.target.value)}
              placeholder="Add another confirmed deliverable…"
              className="flex-1 rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2 text-sm text-[#0A0A0A] placeholder:text-[#A3A3A3] focus:border-[#DC2626] focus:outline-none focus:ring-2 focus:ring-[#DC2626]/20"
              aria-label="New confirmed deliverable"
            />
            <Button type="submit" variant="dark" size="sm">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Deliverable
            </Button>
          </form>
        </Card>

        {/* C. Unresolved Requirements */}
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECECEC] px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-base font-bold text-[#0A0A0A]">
                Unresolved Requirements
              </h2>
              <p className="mt-0.5 text-xs text-[#525252]">
                Items awaiting clarification remain labelled “To be confirmed” until
                updated.
              </p>
            </div>
            <Badge variant="unclear" dot>
              <span>
                <span className="tabular-nums">{brief.unresolvedFields.length}</span> fields
              </span>
            </Badge>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAFAFA] border-b border-[#ECECEC] text-xs uppercase tracking-[0.06em] text-[#525252]">
                <tr>
                  <th className="px-5 py-3 font-semibold sm:px-6">Field</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="w-12 px-4 py-3" aria-label="Actions" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0F0] bg-white">
                {brief.unresolvedFields.map((row) => (
                  <tr key={row.id}>
                    <td className="px-5 py-2.5 sm:px-6">
                      <input
                        type="text"
                        value={row.field}
                        onChange={(e) =>
                          handleUpdateUnresolved(row.id, 'field', e.target.value)
                        }
                        className="w-full rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm font-medium text-[#0A0A0A] hover:border-[#E5E5E5] focus:border-[#DC2626] focus:bg-white focus:outline-none"
                        aria-label="Unresolved requirement field"
                      />
                    </td>
                    <td className="px-4 py-2.5">
                      <input
                        type="text"
                        value={row.status}
                        onChange={(e) =>
                          handleUpdateUnresolved(row.id, 'status', e.target.value)
                        }
                        className={`w-full min-w-[160px] rounded-lg border px-2.5 py-1 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#DC2626]/20 ${
                          row.status.trim().toLowerCase() === 'to be confirmed'
                            ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]'
                            : 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]'
                        }`}
                        aria-label="Unresolved requirement status"
                      />
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemoveUnresolved(row.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#737373] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
                        aria-label="Remove unresolved requirement"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form
            onSubmit={handleAddUnresolved}
            className="flex flex-col gap-2 border-t border-[#ECECEC] bg-[#FAFAFA] px-5 py-3.5 sm:flex-row sm:px-6"
          >
            <input
              type="text"
              value={newUnresolvedField}
              onChange={(e) => setNewUnresolvedField(e.target.value)}
              placeholder="Add another unresolved field (defaults to “To be confirmed”)…"
              className="flex-1 rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2 text-sm text-[#0A0A0A] placeholder:text-[#A3A3A3] focus:border-[#DC2626] focus:outline-none focus:ring-2 focus:ring-[#DC2626]/20"
              aria-label="New unresolved field"
            />
            <Button type="submit" variant="dark" size="sm">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Field
            </Button>
          </form>
        </Card>

        {/* D. Deliverables Checklist */}
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <CheckSquare className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />
              <div>
                <h2 className="text-base font-bold text-[#0A0A0A]">
                  Deliverables Checklist
                </h2>
                <p className="text-xs text-[#525252]">
                  Confirmed deliverables and unresolved follow-up items are visibly
                  distinguished. Click the tag to switch type.
                </p>
              </div>
            </div>
            <Badge variant="neutral">
              <span className="tabular-nums">
                {brief.checklist.filter((c) => c.checked).length}/{brief.checklist.length}
              </span>{' '}
              checked
            </Badge>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Confirmed checklist items */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#15803D]">
                Confirmed Deliverables ({brief.checklist.filter((c) => c.type === 'confirmed').length})
              </p>
              <ul className="space-y-2">
                {brief.checklist.filter((c) => c.type === 'confirmed').length === 0 ? (
                  <li className="rounded-xl border border-dashed border-[#D4D4D4] p-4 text-xs text-[#737373]">
                    No confirmed deliverables yet.
                  </li>
                ) : (
                  brief.checklist
                    .filter((c) => c.type === 'confirmed')
                    .map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#BBF7D0]/80 bg-[#F0FDF4]/35 p-3"
                      >
                        <div className="flex flex-1 items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={item.checked}
                            onChange={() => handleToggleChecklist(item.id)}
                            className="h-4 w-4 rounded border-[#D4D4D4] accent-[#16A34A] shrink-0 cursor-pointer"
                            aria-label={`Mark ${item.label} complete`}
                          />
                          <input
                            type="text"
                            value={item.label}
                            onChange={(e) => handleUpdateChecklistLabel(item.id, e.target.value)}
                            className={`flex-1 min-w-0 rounded-lg border border-transparent bg-transparent px-1.5 py-0.5 text-sm font-medium focus:border-[#DC2626] focus:bg-white focus:outline-none ${
                              item.checked ? 'line-through text-[#737373]' : 'text-[#0A0A0A]'
                            }`}
                            aria-label="Checklist item label"
                          />
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleChecklistType(item.id)}
                            className="cursor-pointer"
                            title="Click to move to Follow-up"
                          >
                            <Badge variant="confirmed">Confirmed</Badge>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveChecklist(item.id)}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#737373] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
                            aria-label="Remove checklist item"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    ))
                )}
              </ul>
            </div>

            {/* Unresolved follow-up checklist items */}
            <div className="space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#B45309]">
                Unresolved Follow-up ({brief.checklist.filter((c) => c.type === 'follow-up').length})
              </p>
              <ul className="space-y-2">
                {brief.checklist.filter((c) => c.type === 'follow-up').length === 0 ? (
                  <li className="rounded-xl border border-dashed border-[#D4D4D4] p-4 text-xs text-[#737373]">
                    No unresolved follow-up items pending.
                  </li>
                ) : (
                  brief.checklist
                    .filter((c) => c.type === 'follow-up')
                    .map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#FDE68A]/90 bg-[#FFFBEB]/45 p-3"
                      >
                        <div className="flex flex-1 items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={item.checked}
                            onChange={() => handleToggleChecklist(item.id)}
                            className="h-4 w-4 rounded border-[#D4D4D4] accent-[#D97706] shrink-0 cursor-pointer"
                            aria-label={`Mark ${item.label} complete`}
                          />
                          <input
                            type="text"
                            value={item.label}
                            onChange={(e) => handleUpdateChecklistLabel(item.id, e.target.value)}
                            className={`flex-1 min-w-0 rounded-lg border border-transparent bg-transparent px-1.5 py-0.5 text-sm font-medium focus:border-[#DC2626] focus:bg-white focus:outline-none ${
                              item.checked ? 'line-through text-[#737373]' : 'text-[#0A0A0A]'
                            }`}
                            aria-label="Follow-up item label"
                          />
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleChecklistType(item.id)}
                            className="cursor-pointer"
                            title="Click to mark as Confirmed"
                          >
                            <Badge variant="unclear">Follow-up</Badge>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveChecklist(item.id)}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#737373] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
                            aria-label="Remove follow-up item"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    ))
                )}
              </ul>
            </div>
          </div>

          <form
            onSubmit={handleAddChecklist}
            className="mt-4 flex flex-col gap-2 sm:flex-row"
          >
            <input
              type="text"
              value={newChecklistLabel}
              onChange={(e) => setNewChecklistLabel(e.target.value)}
              placeholder="Add checklist item…"
              className="flex-1 rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2 text-sm text-[#0A0A0A] placeholder:text-[#A3A3A3] focus:border-[#DC2626] focus:outline-none focus:ring-2 focus:ring-[#DC2626]/20"
              aria-label="New checklist item"
            />
            <select
              value={newChecklistType}
              onChange={(e) =>
                setNewChecklistType(e.target.value as ChecklistItem['type'])
              }
              className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-xs font-semibold text-[#0A0A0A] focus:border-[#DC2626] focus:outline-none"
              aria-label="Checklist item type"
            >
              <option value="confirmed">Confirmed</option>
              <option value="follow-up">Follow-up</option>
            </select>
            <Button type="submit" variant="dark" size="sm">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Item
            </Button>
          </form>
        </Card>

        {/* F. Bottom Action Bar (Exact 4 documented actions) */}
        <div className="flex flex-col gap-3 rounded-2xl border border-[#E5E5E5] bg-white p-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="secondary" onClick={() => navigate(analysisTargetPath)}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Analysis
            </Button>
            <Button variant="ghost" onClick={() => setConfirmNewOpen(true)}>
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              Start New Brief
            </Button>
            {activeBriefId && (
              <Button
                variant="ghost"
                onClick={() => {
                  setDeleteError(null);
                  setConfirmDeleteOpen(true);
                }}
                className="text-[#DC2626] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete Brief
              </Button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="secondary" onClick={handleCopyChecklist}>
              {copiedChecklist ? (
                <>
                  <Check className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                  Checklist Copied
                </>
              ) : (
                <>
                  <ClipboardCopy className="h-4 w-4" aria-hidden="true" />
                  Copy Checklist
                </>
              )}
            </Button>
            <Button variant="primary" onClick={handleCopyBrief}>
              {copiedBrief ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Brief Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Copy Brief
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      <Modal
        open={confirmNewOpen}
        title="Start a new project brief?"
        description="This will clear your current draft and return to Request Input. Any saved brief remains available in Saved Projects."
        onClose={() => setConfirmNewOpen(false)}
      >
        <p className="text-sm text-[#525252]">
          Current brief: <strong className="text-[#0A0A0A]">{brief.projectName}</strong>
        </p>
        <div className="mt-5 flex items-center justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={() => setConfirmNewOpen(false)}>
            Keep Editing
          </Button>
          <Button variant="primary" size="sm" onClick={handleStartNew}>
            Start New Brief
          </Button>
        </div>
      </Modal>

      <Modal
        open={confirmDeleteOpen}
        title="Delete saved project brief?"
        description="This permanently removes this analysis and project brief from your account. This action cannot be undone."
        onClose={() => {
          if (isDeleting) return;
          setConfirmDeleteOpen(false);
          setDeleteError(null);
        }}
      >
        <div className="space-y-4">
          <p className="text-sm text-[#525252]">
            Project: <strong className="text-[#0A0A0A]">{brief.projectName}</strong>
          </p>
          {deleteError && (
            <p className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]">
              {deleteError}
            </p>
          )}
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={isDeleting}
              onClick={() => {
                setConfirmDeleteOpen(false);
                setDeleteError(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={isDeleting}
              onClick={() => void handleConfirmDelete()}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Deleting…
                </>
              ) : (
                <>
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete Brief
                </>
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
};
