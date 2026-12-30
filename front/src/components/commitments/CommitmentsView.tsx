import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Check,
  CheckCircle2,
  Pencil,
  Plus,
  Search,
  Target,
  Trash2,
} from 'lucide-react';
import type { Category, Commitment, CommitmentStatus } from '../../types';
import {
  ACCENT_COLORS,
  CATEGORY_META,
  CATEGORY_OPTIONS,
  COMMITMENT_STATUS_META,
  PRIORITY_META,
} from '../../lib/constants';
import { formatShortDate } from '../../lib/dates';
import { getCommitmentProgress } from '../../lib/stats';
import { EmptyState } from '../ui/EmptyState';

interface CommitmentsViewProps {
  activeYear: number;
  commitments: Commitment[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onOpenNew: () => void;
  onOpenEdit: (commitment: Commitment) => void;
  onDelete: (commitment: Commitment) => void;
  onUpdateStatus: (commitmentId: string, status: CommitmentStatus) => void;
  onAddSubGoal: (commitmentId: string, title: string) => void;
  onToggleSubGoal: (commitmentId: string, subGoalId: string) => void;
  onUpdateSubGoalTitle: (commitmentId: string, subGoalId: string, title: string) => void;
  onDeleteSubGoal: (commitmentId: string, subGoalId: string) => void;
  onReorderSubGoal: (commitmentId: string, subGoalId: string, direction: 'up' | 'down') => void;
}

export function CommitmentsView({
  activeYear,
  commitments,
  selectedId,
  onSelect,
  onOpenNew,
  onOpenEdit,
  onDelete,
  onUpdateStatus,
  onAddSubGoal,
  onToggleSubGoal,
  onUpdateSubGoalTitle,
  onDeleteSubGoal,
  onReorderSubGoal,
}: CommitmentsViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | CommitmentStatus>('todos');
  const [categoryFilter, setCategoryFilter] = useState<'todas' | Category>('todas');
  const [newStep, setNewStep] = useState('');
  const [editingStepId, setEditingStepId] = useState<string | null>(null);
  const [editingStepTitle, setEditingStepTitle] = useState('');

  const filtered = commitments.filter((c) => {
    if (statusFilter !== 'todos' && c.status !== statusFilter) return false;
    if (categoryFilter !== 'todas' && c.category !== categoryFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const inTitle = c.title.toLowerCase().includes(q);
      const inDesc = c.description.toLowerCase().includes(q);
      const inSteps = c.subGoals.some((s) => s.title.toLowerCase().includes(q));
      if (!inTitle && !inDesc && !inSteps) return false;
    }
    return true;
  });

  useEffect(() => {
    if (filtered.length > 0 && (!selectedId || !filtered.some((c) => c.id === selectedId))) {
      onSelect(filtered[0].id);
    }
  }, [filtered, selectedId, onSelect]);

  const selected = filtered.find((c) => c.id === selectedId) ?? null;

  const handleAddStep = (e: FormEvent) => {
    e.preventDefault();
    if (!selected || !newStep.trim()) return;
    onAddSubGoal(selected.id, newStep.trim());
    setNewStep('');
  };

  const commitStepEdit = () => {
    if (!selected || !editingStepId) return;
    const trimmed = editingStepTitle.trim();
    if (trimmed) {
      onUpdateSubGoalTitle(selected.id, editingStepId, trimmed);
    }
    setEditingStepId(null);
    setEditingStepTitle('');
  };

  const counts = {
    todos: commitments.length,
    en_curso: commitments.filter((c) => c.status === 'en_curso').length,
    completado: commitments.filter((c) => c.status === 'completado').length,
    pausado: commitments.filter((c) => c.status === 'pausado').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[#E6E1D6] pb-5">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#1C1B18] tracking-tight">
            Compromisos
          </h1>
          <p className="mt-1 text-sm text-[#6B665B]">
            Divide tus resoluciones de {activeYear} en sub-metas concretas y avanza paso a paso.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNew}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E4D40] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#173D32] transition-colors shadow-sm cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Nuevo compromiso
        </button>
      </header>

      {/* Filtros */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['todos', 'en_curso', 'completado', 'pausado'] as const).map((key) => {
            const label =
              key === 'todos' ? 'Todos' : COMMITMENT_STATUS_META[key].label;
            const active = statusFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#1E4D40] text-white shadow-xs'
                    : 'bg-white border border-[#E6E1D6] text-[#5C574D] hover:bg-[#F4F1EA]'
                }`}
              >
                <span>{label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-[#F0ECE3] text-[#7A7468]'
                  }`}
                >
                  {counts[key]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8478]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar meta o sub-meta..."
              className="w-full rounded-xl border border-[#E6E1D6] bg-white pl-9 pr-3 py-2 text-sm text-[#1C1B18] placeholder:text-[#9C9587] focus:border-[#1E4D40] focus:outline-none"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'todas' | Category)}
            className="rounded-xl border border-[#E6E1D6] bg-white px-3 py-2 text-sm text-[#3C3831] focus:border-[#1E4D40] focus:outline-none"
          >
            <option value="todas">Todas las categorías</option>
            {CATEGORY_OPTIONS.map((key) => (
              <option key={key} value={key}>
                {CATEGORY_META[key].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Master-Detail */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Target className="h-6 w-6" />}
          title={
            commitments.length === 0
              ? `Aún no tienes compromisos para ${activeYear}`
              : 'No hay compromisos con estos filtros'
          }
          description={
            commitments.length === 0
              ? 'Empieza creando una meta principal y desglósala en pasos alcanzables.'
              : 'Prueba limpiando el buscador o seleccionando otra categoría o estado.'
          }
          action={
            commitments.length === 0 ? (
              <button
                type="button"
                onClick={onOpenNew}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1E4D40] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#173D32] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Crear mi primer compromiso
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Lista izquierda */}
          <div className="lg:col-span-5 space-y-3">
            {filtered.map((commitment) => {
              const progress = getCommitmentProgress(commitment);
              const active = selected?.id === commitment.id;
              const accent = ACCENT_COLORS[commitment.color];
              const cat = CATEGORY_META[commitment.category];
              const statusMeta = COMMITMENT_STATUS_META[commitment.status];

              return (
                <button
                  key={commitment.id}
                  type="button"
                  onClick={() => onSelect(commitment.id)}
                  className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer relative overflow-hidden ${
                    active
                      ? 'bg-white border-[#1E4D40]/45 shadow-[0_10px_28px_-16px_rgba(28,27,24,0.22)]'
                      : 'bg-white/80 border-[#E6E1D6] hover:bg-white hover:border-[#CFC6B4]'
                  }`}
                >
                  <div
                    className="absolute left-0 top-0 bottom-0 w-1"
                    style={{ backgroundColor: active ? accent.solid : 'transparent' }}
                  />
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${cat.badgeClass}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${cat.dotClass}`} />
                        {cat.label}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                    <span className="font-display text-lg font-medium text-[#1C1B18] tabular-nums">
                      {progress.percent}%
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-[15px] font-semibold text-[#1C1B18] leading-snug">
                    {commitment.title}
                  </h3>

                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#EFEAE0]">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${accent.bar}`}
                      style={{ width: `${progress.percent}%` }}
                    />
                  </div>

                  <div className="mt-2.5 flex items-center justify-between text-xs text-[#7A7468] tabular-nums">
                    <span>
                      {progress.completed} de {progress.total} sub-metas
                    </span>
                    {commitment.targetDate && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatShortDate(commitment.targetDate)}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Panel de detalle derecho */}
          {selected && (
            <section className="lg:col-span-7 lg:sticky lg:top-8 rounded-2xl bg-white border border-[#E6E1D6] overflow-hidden shadow-[0_8px_30px_-20px_rgba(28,27,24,0.2)]">
              <div
                className="h-1.5 w-full"
                style={{ backgroundColor: ACCENT_COLORS[selected.color].solid }}
              />
              <div className="p-6 space-y-6">
                {/* Cabecera */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${CATEGORY_META[selected.category].badgeClass}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${CATEGORY_META[selected.category].dotClass}`}
                        />
                        {CATEGORY_META[selected.category].label}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${PRIORITY_META[selected.priority].className}`}
                      >
                        Prioridad {PRIORITY_META[selected.priority].label.toLowerCase()}
                      </span>
                      {selected.targetDate && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#E6E1D6] bg-[#FAF8F4] px-2 py-0.5 text-[11px] font-medium text-[#5C574D] tabular-nums">
                          <Calendar className="h-3 w-3" />
                          Objetivo: {formatShortDate(selected.targetDate)}
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-2xl font-medium text-[#1C1B18] leading-snug">
                      {selected.title}
                    </h2>
                    {selected.description && (
                      <p className="text-sm leading-relaxed text-[#5C574D]">
                        {selected.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenEdit(selected)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E1D6] bg-white px-3 py-1.5 text-xs font-medium text-[#4C473E] hover:bg-[#F5F2EC] transition-colors cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(selected)}
                      className="rounded-lg border border-[#E6E1D6] bg-white p-1.5 text-[#7A7468] hover:border-[#E5C4C4] hover:bg-[#F8ECEC] hover:text-[#9E3B3B] transition-colors cursor-pointer"
                      aria-label="Eliminar compromiso"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {selected.why && (
                  <blockquote className="rounded-xl border-l-2 border-[#1E4D40]/45 bg-[#F8F6F1] px-4 py-3 text-sm italic text-[#4C473E]">
                    “{selected.why}”
                  </blockquote>
                )}

                {/* Selector de estado + barra de progreso */}
                {(() => {
                  const progress = getCommitmentProgress(selected);
                  const allDone = progress.total > 0 && progress.completed === progress.total;
                  return (
                    <div className="rounded-xl bg-[#FAF8F4] border border-[#EAE5DA] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7A7468]">
                            Progreso actual
                          </div>
                          <div className="mt-0.5 flex items-baseline gap-2">
                            <span className="font-display text-2xl font-medium text-[#1C1B18] tabular-nums">
                              {progress.percent}%
                            </span>
                            <span className="text-xs text-[#6B665B] tabular-nums">
                              ({progress.completed} de {progress.total} pasos)
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 rounded-xl bg-[#ECE7DC] p-1">
                          {(Object.keys(COMMITMENT_STATUS_META) as CommitmentStatus[]).map(
                            (st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => onUpdateStatus(selected.id, st)}
                                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                                  selected.status === st
                                    ? 'bg-white text-[#1C1B18] shadow-xs'
                                    : 'text-[#6B665B] hover:text-[#1C1B18]'
                                }`}
                              >
                                {COMMITMENT_STATUS_META[st].label}
                              </button>
                            ),
                          )}
                        </div>
                      </div>

                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E8E3D8]">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${ACCENT_COLORS[selected.color].bar}`}
                          style={{ width: `${progress.percent}%` }}
                        />
                      </div>

                      {allDone && selected.status !== 'completado' && (
                        <div className="flex items-center justify-between gap-3 rounded-lg bg-[#EAF3EE] border border-[#C6DFCF] px-3 py-2 text-xs text-[#245A3E]">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <CheckCircle2 className="h-4 w-4" />
                            ¡Completaste todas las sub-metas!
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(selected.id, 'completado')}
                            className="rounded-md bg-[#2F6F4E] px-2.5 py-1 font-semibold text-white hover:bg-[#245A3E] cursor-pointer"
                          >
                            Cerrar como completado
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Sub-metas paso a paso */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#7A7468]">
                      Sub-metas paso a paso
                    </h3>
                    <span className="text-[11px] text-[#8A8478]">
                      Ordena con las flechas para priorizar
                    </span>
                  </div>

                  <div className="space-y-2">
                    {[...selected.subGoals]
                      .sort((a, b) => a.order - b.order)
                      .map((step, index, arr) => {
                        const isEditing = editingStepId === step.id;
                        return (
                          <div
                            key={step.id}
                            className={`group flex items-center gap-3 rounded-xl border px-3.5 py-2.5 transition-all ${
                              step.completed
                                ? 'bg-[#F5F8F5] border-[#DCE7DF]'
                                : 'bg-white border-[#EAE5DA] hover:border-[#D4CCBA]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => onToggleSubGoal(selected.id, step.id)}
                              aria-label={step.completed ? 'Marcar pendiente' : 'Marcar completado'}
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer ${
                                step.completed
                                  ? 'bg-[#2F6F4E] border-[#2F6F4E] text-white'
                                  : 'bg-white border-[#CFC8B9] hover:border-[#1E4D40]'
                              }`}
                            >
                              {step.completed && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                            </button>

                            <span className="w-5 shrink-0 text-xs font-semibold text-[#9A9385] tabular-nums">
                              {index + 1}.
                            </span>

                            {isEditing ? (
                              <input
                                type="text"
                                autoFocus
                                value={editingStepTitle}
                                onChange={(e) => setEditingStepTitle(e.target.value)}
                                onBlur={commitStepEdit}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') commitStepEdit();
                                  if (e.key === 'Escape') {
                                    setEditingStepId(null);
                                    setEditingStepTitle('');
                                  }
                                }}
                                className="flex-1 rounded-md border border-[#1E4D40] bg-white px-2 py-1 text-sm text-[#1C1B18] focus:outline-none"
                              />
                            ) : (
                              <span
                                onDoubleClick={() => {
                                  setEditingStepId(step.id);
                                  setEditingStepTitle(step.title);
                                }}
                                className={`flex-1 text-sm leading-snug ${
                                  step.completed
                                    ? 'line-through text-[#6E7F74]'
                                    : 'text-[#1C1B18]'
                                }`}
                              >
                                {step.title}
                              </span>
                            )}

                            <div className="flex items-center gap-0.5 opacity-60 group-hover:opacity-100 transition-opacity">
                              <button
                                type="button"
                                disabled={index === 0}
                                onClick={() => onReorderSubGoal(selected.id, step.id, 'up')}
                                className="rounded p-1 text-[#7A7468] hover:bg-[#F2EFE8] hover:text-[#1C1B18] disabled:opacity-25 cursor-pointer disabled:cursor-default"
                                title="Subir paso"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={index === arr.length - 1}
                                onClick={() => onReorderSubGoal(selected.id, step.id, 'down')}
                                className="rounded p-1 text-[#7A7468] hover:bg-[#F2EFE8] hover:text-[#1C1B18] disabled:opacity-25 cursor-pointer disabled:cursor-default"
                                title="Bajar paso"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingStepId(step.id);
                                  setEditingStepTitle(step.title);
                                }}
                                className="rounded p-1 text-[#7A7468] hover:bg-[#F2EFE8] hover:text-[#1C1B18] cursor-pointer"
                                title="Editar texto"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteSubGoal(selected.id, step.id)}
                                className="rounded p-1 text-[#7A7468] hover:bg-[#F8ECEC] hover:text-[#9E3B3B] cursor-pointer"
                                title="Eliminar paso"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>

                  {/* Añadir paso inline */}
                  <form onSubmit={handleAddStep} className="mt-3 flex gap-2">
                    <input
                      type="text"
                      value={newStep}
                      onChange={(e) => setNewStep(e.target.value)}
                      placeholder="Añadir nueva sub-meta y presionar Enter..."
                      className="flex-1 rounded-xl border border-[#DDD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm text-[#1C1B18] placeholder:text-[#9C9587] focus:border-[#1E4D40] focus:bg-white focus:outline-none transition-colors"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E4D40] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#173D32] transition-colors cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      Añadir
                    </button>
                  </form>
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
