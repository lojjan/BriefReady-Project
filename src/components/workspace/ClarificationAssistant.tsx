import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  HelpCircle,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { ClarificationQuestion, QuestionPriority } from '../../types/brief';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import {
  copyTextToClipboard,
  formatClarificationMessage,
} from '../../lib/briefFormatters';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';

const TOPICS = ['Scope', 'Design', 'Timeline', 'Payments', 'Users', 'Audience', 'Content', 'Delivery', 'Technical'];

interface ClarificationAssistantProps {
  projectName: string;
  questions: ClarificationQuestion[];
  onChange: (next: ClarificationQuestion[]) => void;
}

const priorityOrder: Record<QuestionPriority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

const priorityBadgeVariant = (priority: QuestionPriority) => {
  if (priority === 'High') return 'accent';
  if (priority === 'Medium') return 'unclear';
  return 'neutral';
};

export const ClarificationAssistant: React.FC<ClarificationAssistantProps> = ({
  projectName,
  questions,
  onChange,
}) => {
  const { user } = useApp();
  const { showToast } = useToast();
  const [selectedTopic, setSelectedTopic] = useState<string>('All');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [editTopic, setEditTopic] = useState('Scope');
  const [editPriority, setEditPriority] = useState<QuestionPriority>('High');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const [newQuestionText, setNewQuestionText] = useState('');
  const [newTopic, setNewTopic] = useState('Scope');
  const [newPriority, setNewPriority] = useState<QuestionPriority>('Medium');

  const topics = useMemo(() => {
    const unique = Array.from(new Set(questions.map((q) => q.topic)));
    return ['All', ...unique];
  }, [questions]);

  const sortedAndFiltered = useMemo(() => {
    const base =
      selectedTopic === 'All'
        ? questions
        : questions.filter((q) => q.topic === selectedTopic);
    return [...base].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  }, [questions, selectedTopic]);

  const compiledMessage = useMemo(
    () =>
      formatClarificationMessage(
        projectName,
        [...questions].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]),
        user?.name
      ),
    [projectName, questions, user?.name]
  );

  const startEdit = (item: ClarificationQuestion) => {
    setEditingId(item.id);
    setEditText(item.question);
    setEditTopic(item.topic);
    setEditPriority(item.priority);
  };

  const saveEdit = () => {
    if (!editingId || !editText.trim()) return;
    onChange(
      questions.map((q) =>
        q.id === editingId
          ? { ...q, question: editText.trim(), topic: editTopic, priority: editPriority }
          : q
      )
    );
    setEditingId(null);
    setEditText('');
    showToast('Question updated.', 'success');
  };

  const removeQuestion = (id: string) => {
    onChange(questions.filter((q) => q.id !== id));
    showToast('Question removed.', 'info');
  };

  const addQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText.trim()) return;
    const item: ClarificationQuestion = {
      id: `q-custom-${Date.now()}`,
      topic: newTopic.trim() || 'General',
      priority: newPriority,
      question: newQuestionText.trim(),
    };
    onChange([...questions, item]);
    setNewQuestionText('');
    setSelectedTopic('All');
    showToast('Clarification question added.', 'success');
  };

  const handleCopyOne = async (item: ClarificationQuestion) => {
    const ok = await copyTextToClipboard(item.question);
    if (ok) {
      setCopiedId(item.id);
      showToast('Question copied to clipboard.', 'success');
      window.setTimeout(() => setCopiedId(null), 1600);
    } else {
      showToast('Could not copy automatically. Please copy manually.', 'error');
    }
  };

  const handleCopyMessage = async () => {
    const ok = await copyTextToClipboard(compiledMessage);
    if (ok) {
      setCopiedAll(true);
      showToast('Client clarification message copied.', 'success');
      window.setTimeout(() => setCopiedAll(false), 1800);
    } else {
      showToast('Could not copy automatically. Please copy manually.', 'error');
    }
  };

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]">
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-bold tracking-[-0.02em] text-[#0A0A0A]">
              Client Clarification Assistant
            </h2>
            <p className="mt-1 text-sm text-[#525252]">
              Prioritised questions generated from unclear and missing requirements. Edit,
              filter by topic, or copy a complete message to send to your client.
            </p>
          </div>
        </div>
        <Badge variant="neutral" className="self-start">
          <span className="tabular-nums">{questions.length}</span> questions
        </Badge>
      </div>

      {/* Topic filters */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {topics.map((topic) => {
          const active = selectedTopic === topic;
          const count =
            topic === 'All'
              ? questions.length
              : questions.filter((q) => q.topic === topic).length;
          return (
            <button
              key={topic}
              type="button"
              onClick={() => setSelectedTopic(topic)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white'
                  : 'border-[#E5E5E5] bg-white text-[#525252] hover:border-[#D4D4D4] hover:text-[#0A0A0A]'
              }`}
            >
              {topic} ({count})
            </button>
          );
        })}
      </div>

      {/* Question list */}
      <div className="mt-5 space-y-3">
        {sortedAndFiltered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D4D4D4] bg-[#FAFAFA] p-6 text-center text-sm text-[#525252]">
            No questions in this topic yet. Add one below or switch topics.
          </div>
        ) : (
          sortedAndFiltered.map((item) => {
            const isEditing = editingId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-xl border border-[#E5E5E5] bg-[#FCFCFC] p-4 transition-colors hover:border-[#D4D4D4]"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      rows={2}
                      className="w-full rounded-lg border border-[#D4D4D4] bg-white px-3 py-2 text-sm text-[#0A0A0A] focus:border-[#DC2626] focus:outline-none focus:ring-2 focus:ring-[#DC2626]/20"
                      aria-label="Edit clarification question"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <label
                          htmlFor={`topic-${item.id}`}
                          className="text-xs font-medium text-[#525252]"
                        >
                          Topic:
                        </label>
                        <select
                          id={`topic-${item.id}`}
                          value={editTopic}
                          onChange={(e) => setEditTopic(e.target.value)}
                          className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1 text-xs font-medium text-[#0A0A0A] focus:border-[#DC2626] focus:outline-none"
                        >
                          {TOPICS.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                        <label
                          htmlFor={`prio-${item.id}`}
                          className="text-xs font-medium text-[#525252]"
                        >
                          Priority:
                        </label>
                        <select
                          id={`prio-${item.id}`}
                          value={editPriority}
                          onChange={(e) =>
                            setEditPriority(e.target.value as QuestionPriority)
                          }
                          className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1 text-xs font-medium text-[#0A0A0A] focus:border-[#DC2626] focus:outline-none"
                        >
                          <option value="High">High</option>
                          <option value="Medium">Medium</option>
                          <option value="Low">Low</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingId(null)}
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          Cancel
                        </Button>
                        <Button variant="primary" size="sm" onClick={saveEdit}>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Save
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#525252]">
                          {item.topic}
                        </span>
                        <Badge variant={priorityBadgeVariant(item.priority)}>
                          {item.priority} priority
                        </Badge>
                      </div>
                      <p className="mt-2 text-sm font-medium leading-relaxed text-[#0A0A0A]">
                        {item.question}
                      </p>
                      {item.sourceRef && (
                        <p className="mt-1 text-xs text-[#737373]">{item.sourceRef}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopyOne(item)}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5E5E5] bg-white px-2.5 text-xs font-medium text-[#404040] hover:bg-[#F5F5F5] hover:text-[#0A0A0A] cursor-pointer"
                        title="Copy question"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            Copy
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white text-[#525252] hover:bg-[#F5F5F5] hover:text-[#0A0A0A] cursor-pointer"
                        aria-label="Edit question"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeQuestion(item.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white text-[#525252] hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
                        aria-label="Remove question"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Add custom question */}
      <form
        onSubmit={addQuestion}
        className="mt-5 rounded-xl border border-[#ECECEC] bg-[#FAFAFA] p-4"
      >
        <p className="text-xs font-semibold text-[#171717]">Add a custom question</p>
        <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            value={newQuestionText}
            onChange={(e) => setNewQuestionText(e.target.value)}
            placeholder="e.g. Should invoices be generated automatically after payment?"
            className="flex-1 rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-sm text-[#0A0A0A] placeholder:text-[#A3A3A3] focus:border-[#DC2626] focus:outline-none focus:ring-2 focus:ring-[#DC2626]/20"
            aria-label="Custom question text"
          />
          <select
            value={newTopic}
            onChange={(e) => setNewTopic(e.target.value)}
            className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-xs font-medium text-[#0A0A0A] focus:border-[#DC2626] focus:outline-none"
            aria-label="Question topic"
          >
            <option value="Scope">Scope</option>
            <option value="Design">Design</option>
            <option value="Timeline">Timeline</option>
            <option value="Payments">Payments</option>
            <option value="Users">Users</option>
            <option value="Content">Content</option>
            <option value="Technical">Technical</option>
          </select>
          <select
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value as QuestionPriority)}
            className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-xs font-medium text-[#0A0A0A] focus:border-[#DC2626] focus:outline-none"
            aria-label="Question priority"
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <Button type="submit" variant="dark" size="sm">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add
          </Button>
        </div>
      </form>

      {/* Generated client message */}
      <div className="mt-6 border-t border-[#ECECEC] pt-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#0A0A0A]">
              Generated Client Message
            </h3>
            <p className="text-xs text-[#737373]">
              Updates live as you edit, add, or remove questions. Ready to paste into
              email or chat.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={handleCopyMessage}>
            {copiedAll ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                Copied message
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Complete Message
              </>
            )}
          </Button>
        </div>
        <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 font-sans text-[13px] leading-relaxed text-[#262626]">
          {compiledMessage}
        </pre>
      </div>
    </Card>
  );
};
