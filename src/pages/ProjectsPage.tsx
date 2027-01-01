
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderOpen, Plus, Trash2, CalendarDays } from 'lucide-react';

import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';

export const ProjectsPage: React.FC = () => {
  const navigate = useNavigate();
  const { projects, openProject, deleteProject } = useApp();
  const { showToast } = useToast();

  const handleOpen = (id: string) => {
    openProject(id);
    navigate('/brief');
  };

  const handleDelete = (id: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this project?'
    );

    if (!confirmed) return;

    deleteProject(id);
    showToast('Project deleted.', 'success');
  };

  return (
    <AppShell
      pageTitle="Project Library"
      pageSubtitle="View, reopen and manage your saved projects."
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#0A0A0A]">
              Your Projects
            </h1>
            <p className="mt-1 text-sm text-[#525252]">
              Your saved project briefs are collected here.
            </p>
          </div>

          <Button
            variant="primary"
            onClick={() => navigate('/new-brief')}
          >
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        </div>

        {projects.length === 0 ? (
          <Card className="p-8 text-center">
            <FolderOpen className="mx-auto h-10 w-10 text-[#A3A3A3]" />

            <h2 className="mt-4 text-lg font-bold text-[#0A0A0A]">
              No saved projects yet
            </h2>

            <p className="mt-2 text-sm text-[#525252]">
              Create and analyse your first client request to see it here.
            </p>

            <div className="mt-5">
              <Button
                variant="primary"
                onClick={() => navigate('/new-brief')}
              >
                <Plus className="h-4 w-4" />
                Create Your First Project
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {projects.map((project) => (
              <Card key={project.id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="break-words text-base font-bold text-[#0A0A0A]">
                      {project.projectName || 'Untitled Project'}
                    </h2>

                    <div className="mt-2 flex items-center gap-2 text-xs text-[#737373]">
                      <CalendarDays className="h-3.5 w-3.5" />
                      Updated{' '}
                      {new Date(project.updatedAt).toLocaleDateString()}
                    </div>
                  </div>

                  <Badge variant="confirmed">Saved</Badge>
                </div>

                <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-[#525252]">
                  {project.analysis.originalRequest ||
                    'No original request available.'}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#ECECEC] pt-4">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleOpen(project.id)}
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    Open Project
                  </Button>

                  <button
                    type="button"
                    onClick={() => handleDelete(project.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#737373] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
};
