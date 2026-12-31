import { useCallback, useEffect, useState } from 'react';
import type {
  AppData,
  Commitment,
  CommitmentStatus,
  Habit,
  HabitLogStatus,
  HabitType,
  Interest,
  InterestStatus,
  NavSection,
  ToastMessage,
  ToastTone,
} from './types';
import {
  exportAppDataJson,
  loadAppData,
  resetToSeedData,
  saveAppData,
} from './services/storage';
import { createId } from './lib/dates';
import { Sidebar } from './components/Sidebar';
import { OverviewView } from './components/overview/OverviewView';
import { CommitmentsView } from './components/commitments/CommitmentsView';
import {
  CommitmentModal,
  type CommitmentFormValues,
} from './components/commitments/CommitmentModal';
import { InterestsView } from './components/interests/InterestsView';
import {
  InterestModal,
  type InterestFormValues,
} from './components/interests/InterestModal';
import { HabitsView } from './components/habits/HabitsView';
import {
  HabitModal,
  type HabitFormValues,
} from './components/habits/HabitModal';
import { ConfirmDialog } from './components/ui/ConfirmDialog';
import { ToastContainer } from './components/ui/ToastContainer';

type DeleteTarget =
  | { kind: 'commitment'; item: Commitment }
  | { kind: 'interest'; item: Interest }
  | { kind: 'habit'; item: Habit }
  | { kind: 'reset' };

export default function App() {
  const [data, setData] = useState<AppData>(() => loadAppData());
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [selectedCommitmentId, setSelectedCommitmentId] = useState<string | null>(null);

  // Modals
  const [commitmentModal, setCommitmentModal] = useState<{
    open: boolean;
    editing: Commitment | null;
  }>({ open: false, editing: null });

  const [interestModal, setInterestModal] = useState<{
    open: boolean;
    editing: Interest | null;
    defaultStatus: InterestStatus;
  }>({ open: false, editing: null, defaultStatus: 'en_lista' });

  const [habitModal, setHabitModal] = useState<{
    open: boolean;
    editing: Habit | null;
    defaultType: HabitType;
  }>({ open: false, editing: null, defaultType: 'bueno' });

  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    saveAppData(data);
  }, [data]);

  const pushToast = useCallback((text: string, tone: ToastTone = 'success') => {
    const id = createId('toast');
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleNavigate = (section: NavSection, focusId?: string) => {
    setActiveSection(section);
    if (section === 'commitments' && focusId) {
      setSelectedCommitmentId(focusId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ==================== COMPROMISOS ====================
  const handleSaveCommitment = (values: CommitmentFormValues) => {
    const now = new Date().toISOString();
    if (commitmentModal.editing) {
      const targetId = commitmentModal.editing.id;
      setData((prev) => ({
        ...prev,
        commitments: prev.commitments.map((c) =>
          c.id === targetId
            ? {
                ...c,
                title: values.title,
                description: values.description,
                why: values.why || undefined,
                category: values.category,
                priority: values.priority,
                status: values.status,
                targetDate: values.targetDate || undefined,
                color: values.color,
                subGoals: values.subGoals,
                links: values.links,
                updatedAt: now,
              }
            : c,
        ),
      }));
      pushToast('Compromiso actualizado');
    } else {
      const created: Commitment = {
        id: createId('com'),
        title: values.title,
        description: values.description,
        why: values.why || undefined,
        category: values.category,
        priority: values.priority,
        status: values.status,
        year: new Date().getFullYear(),
        targetDate: values.targetDate || undefined,
        color: values.color,
        subGoals: values.subGoals,
        links: values.links,
        createdAt: now,
        updatedAt: now,
      };
      setData((prev) => ({
        ...prev,
        commitments: [created, ...prev.commitments],
      }));
      setSelectedCommitmentId(created.id);
      setActiveSection('commitments');
      pushToast('Nuevo compromiso creado');
    }
  };

  const handleUpdateCommitmentStatus = (commitmentId: string, status: CommitmentStatus) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      commitments: prev.commitments.map((c) =>
        c.id === commitmentId ? { ...c, status, updatedAt: now } : c,
      ),
    }));
  };

  const handleAddSubGoal = (commitmentId: string, title: string) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      commitments: prev.commitments.map((c) => {
        if (c.id !== commitmentId) return c;
        return {
          ...c,
          updatedAt: now,
          subGoals: [
            ...c.subGoals,
            {
              id: createId('sg'),
              title,
              completed: false,
              order: c.subGoals.length,
            },
          ],
        };
      }),
    }));
  };

  const handleToggleSubGoal = (commitmentId: string, subGoalId: string) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      commitments: prev.commitments.map((c) => {
        if (c.id !== commitmentId) return c;
        return {
          ...c,
          updatedAt: now,
          subGoals: c.subGoals.map((s) =>
            s.id === subGoalId
              ? {
                  ...s,
                  completed: !s.completed,
                  completedAt: !s.completed ? now : undefined,
                }
              : s,
          ),
        };
      }),
    }));
  };

  const handleUpdateSubGoalTitle = (
    commitmentId: string,
    subGoalId: string,
    title: string,
  ) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      commitments: prev.commitments.map((c) => {
        if (c.id !== commitmentId) return c;
        return {
          ...c,
          updatedAt: now,
          subGoals: c.subGoals.map((s) => (s.id === subGoalId ? { ...s, title } : s)),
        };
      }),
    }));
  };

  const handleDeleteSubGoal = (commitmentId: string, subGoalId: string) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      commitments: prev.commitments.map((c) => {
        if (c.id !== commitmentId) return c;
        const remaining = c.subGoals
          .filter((s) => s.id !== subGoalId)
          .sort((a, b) => a.order - b.order)
          .map((s, idx) => ({ ...s, order: idx }));
        return { ...c, updatedAt: now, subGoals: remaining };
      }),
    }));
  };

  const handleReorderSubGoal = (
    commitmentId: string,
    subGoalId: string,
    direction: 'up' | 'down',
  ) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      commitments: prev.commitments.map((c) => {
        if (c.id !== commitmentId) return c;
        const sorted = [...c.subGoals].sort((a, b) => a.order - b.order);
        const index = sorted.findIndex((s) => s.id === subGoalId);
        const swapIndex = direction === 'up' ? index - 1 : index + 1;
        if (index < 0 || swapIndex < 0 || swapIndex >= sorted.length) return c;
        [sorted[index], sorted[swapIndex]] = [sorted[swapIndex], sorted[index]];
        return {
          ...c,
          updatedAt: now,
          subGoals: sorted.map((s, idx) => ({ ...s, order: idx })),
        };
      }),
    }));
  };

  const handleAddCommitmentLink = (commitmentId: string, label: string, url: string) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      commitments: prev.commitments.map((c) => {
        if (c.id !== commitmentId) return c;
        return {
          ...c,
          updatedAt: now,
          links: [...(c.links ?? []), { id: createId('lnk'), label, url }],
        };
      }),
    }));
    pushToast('Link añadido');
  };

  const handleDeleteCommitmentLink = (commitmentId: string, linkId: string) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      commitments: prev.commitments.map((c) => {
        if (c.id !== commitmentId) return c;
        return {
          ...c,
          updatedAt: now,
          links: (c.links ?? []).filter((l) => l.id !== linkId),
        };
      }),
    }));
  };

  // ==================== INTERESES ====================
  const handleSaveInterest = (values: InterestFormValues) => {
    const now = new Date().toISOString();
    if (interestModal.editing) {
      const targetId = interestModal.editing.id;
      setData((prev) => ({
        ...prev,
        interests: prev.interests.map((item) =>
          item.id === targetId
            ? {
                ...item,
                ...values,
                resourceUrl: values.links[0]?.url,
                links: values.links,
                notes: values.notes || undefined,
                reminder: values.reminder || undefined,
                updatedAt: now,
              }
            : item,
        ),
      }));
      pushToast('Interés actualizado');
    } else {
      const created: Interest = {
        id: createId('int'),
        ...values,
        resourceUrl: values.links[0]?.url,
        links: values.links,
        notes: values.notes || undefined,
        reminder: values.reminder || undefined,
        year: new Date().getFullYear(),
        createdAt: now,
        updatedAt: now,
      };
      setData((prev) => ({
        ...prev,
        interests: [created, ...prev.interests],
      }));
      pushToast('Interés guardado');
    }
  };

  const handleUpdateInterestStatus = (interestId: string, status: InterestStatus) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      interests: prev.interests.map((item) =>
        item.id === interestId ? { ...item, status, updatedAt: now } : item,
      ),
    }));
  };

  // ==================== HÁBITOS ====================
  const handleSaveHabit = (values: HabitFormValues) => {
    const now = new Date().toISOString();
    if (habitModal.editing) {
      const targetId = habitModal.editing.id;
      setData((prev) => ({
        ...prev,
        habits: prev.habits.map((h) =>
          h.id === targetId
            ? {
                ...h,
                title: values.title,
                description: values.description || undefined,
                type: values.type,
                category: values.category,
                targetPerWeek: values.targetPerWeek,
                cue: values.cue || undefined,
                updatedAt: now,
              }
            : h,
        ),
      }));
      pushToast('Hábito actualizado');
    } else {
      const created: Habit = {
        id: createId('hab'),
        title: values.title,
        description: values.description || undefined,
        type: values.type,
        category: values.category,
        targetPerWeek: values.targetPerWeek,
        cue: values.cue || undefined,
        year: new Date().getFullYear(),
        logs: {},
        createdAt: now,
        updatedAt: now,
      };
      setData((prev) => ({
        ...prev,
        habits: [...prev.habits, created],
      }));
      pushToast('Nuevo hábito agregado');
    }
  };

  const handleSetHabitLog = (
    habitId: string,
    dateKey: string,
    status: HabitLogStatus | null,
  ) => {
    const now = new Date().toISOString();
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const nextLogs = { ...h.logs };
        if (status === null) {
          delete nextLogs[dateKey];
        } else {
          nextLogs[dateKey] = status;
        }
        return { ...h, logs: nextLogs, updatedAt: now };
      }),
    }));
  };

  // ==================== ELIMINACIONES & BACKUP ====================
  const confirmDeleteAction = () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === 'commitment') {
      setData((prev) => ({
        ...prev,
        commitments: prev.commitments.filter((c) => c.id !== deleteTarget.item.id),
      }));
      pushToast('Compromiso eliminado', 'info');
    } else if (deleteTarget.kind === 'interest') {
      setData((prev) => ({
        ...prev,
        interests: prev.interests.filter((i) => i.id !== deleteTarget.item.id),
      }));
      pushToast('Interés eliminado', 'info');
    } else if (deleteTarget.kind === 'habit') {
      setData((prev) => ({
        ...prev,
        habits: prev.habits.filter((h) => h.id !== deleteTarget.item.id),
      }));
      pushToast('Hábito eliminado', 'info');
    } else if (deleteTarget.kind === 'reset') {
      const fresh = resetToSeedData();
      setData(fresh);
      setSelectedCommitmentId(null);
      pushToast('Datos de ejemplo restaurados', 'info');
    }
    setDeleteTarget(null);
  };

  const confirmDialogCopy = () => {
    if (!deleteTarget) return { title: '', description: '', label: 'Confirmar' };
    if (deleteTarget.kind === 'commitment') {
      return {
        title: 'Eliminar compromiso',
        description: `¿Seguro que quieres eliminar “${deleteTarget.item.title}” y todas sus sub-metas? Esta acción no se puede deshacer.`,
        label: 'Eliminar',
      };
    }
    if (deleteTarget.kind === 'interest') {
      return {
        title: 'Eliminar interés',
        description: `¿Seguro que quieres quitar “${deleteTarget.item.title}” de tu biblioteca de intereses?`,
        label: 'Eliminar',
      };
    }
    if (deleteTarget.kind === 'habit') {
      return {
        title: 'Eliminar hábito',
        description: `¿Seguro que quieres eliminar “${deleteTarget.item.title}” y todo su historial diario?`,
        label: 'Eliminar',
      };
    }
    return {
      title: 'Restaurar datos de ejemplo',
      description:
        'Esto reemplazará tus compromisos, intereses y hábitos locales por el contenido de demostración inicial.',
      label: 'Restaurar',
    };
  };

  const dialogCopy = confirmDialogCopy();

  return (
    <div className="min-h-screen">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={(sec) => handleNavigate(sec)}
        onExportBackup={() => {
          exportAppDataJson(data);
          pushToast('Respaldo JSON descargado');
        }}
        onResetDemo={() => setDeleteTarget({ kind: 'reset' })}
      />

      {/* Área principal centrada con transición suave entre vistas */}
      <main className="min-w-0 px-5 pt-22 pb-16 sm:px-8 lg:px-12 lg:pt-20">
        <div key={activeSection} className="mx-auto max-w-[1160px] animate-view-enter">
          {activeSection === 'overview' && (
            <OverviewView
              commitments={data.commitments}
              interests={data.interests}
              habits={data.habits}
              onNavigate={handleNavigate}
              onSetHabitLog={handleSetHabitLog}
            />
          )}

          {activeSection === 'commitments' && (
            <CommitmentsView
              commitments={data.commitments}
              selectedId={selectedCommitmentId}
              onSelect={setSelectedCommitmentId}
              onOpenNew={() => setCommitmentModal({ open: true, editing: null })}
              onOpenEdit={(commitment) =>
                setCommitmentModal({ open: true, editing: commitment })
              }
              onDelete={(item) => setDeleteTarget({ kind: 'commitment', item })}
              onUpdateStatus={handleUpdateCommitmentStatus}
              onAddSubGoal={handleAddSubGoal}
              onToggleSubGoal={handleToggleSubGoal}
              onUpdateSubGoalTitle={handleUpdateSubGoalTitle}
              onDeleteSubGoal={handleDeleteSubGoal}
              onReorderSubGoal={handleReorderSubGoal}
              onAddLink={handleAddCommitmentLink}
              onDeleteLink={handleDeleteCommitmentLink}
            />
          )}

          {activeSection === 'interests' && (
            <InterestsView
              interests={data.interests}
              onOpenNew={(defaultStatus = 'en_lista') =>
                setInterestModal({ open: true, editing: null, defaultStatus })
              }
              onOpenEdit={(interest) =>
                setInterestModal({
                  open: true,
                  editing: interest,
                  defaultStatus: interest.status,
                })
              }
              onDelete={(item) => setDeleteTarget({ kind: 'interest', item })}
              onUpdateStatus={handleUpdateInterestStatus}
            />
          )}

          {activeSection === 'habits' && (
            <HabitsView
              habits={data.habits}
              onOpenNew={(defaultType = 'bueno') =>
                setHabitModal({ open: true, editing: null, defaultType })
              }
              onOpenEdit={(habit) =>
                setHabitModal({
                  open: true,
                  editing: habit,
                  defaultType: habit.type,
                })
              }
              onDelete={(item) => setDeleteTarget({ kind: 'habit', item })}
              onSetLog={handleSetHabitLog}
            />
          )}
        </div>
      </main>

      {/* Modales */}
      <CommitmentModal
        open={commitmentModal.open}
        onClose={() => setCommitmentModal({ open: false, editing: null })}
        onSave={handleSaveCommitment}
        initial={commitmentModal.editing}
      />

      <InterestModal
        open={interestModal.open}
        onClose={() =>
          setInterestModal((prev) => ({ ...prev, open: false, editing: null }))
        }
        onSave={handleSaveInterest}
        initial={interestModal.editing}
        defaultStatus={interestModal.defaultStatus}
      />

      <HabitModal
        open={habitModal.open}
        onClose={() =>
          setHabitModal((prev) => ({ ...prev, open: false, editing: null }))
        }
        onSave={handleSaveHabit}
        initial={habitModal.editing}
        defaultType={habitModal.defaultType}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title={dialogCopy.title}
        description={dialogCopy.description}
        confirmLabel={dialogCopy.label}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteAction}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
