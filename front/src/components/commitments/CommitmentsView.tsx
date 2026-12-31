import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Check,
  CheckCircle2,
  ExternalLink,
  Link2,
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
import { getUrlHostname, normalizeUrl } from '../../lib/links';
import { getCommitmentProgress } from '../../lib/stats';
import { EmptyState } from '../ui/EmptyState';

interface CommitmentsViewProps {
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
  onAddLink: (commitmentId: string, label: string, url: string) => void;
  onDeleteLink: (commitmentId: string, linkId: string) => void;
}

export function CommitmentsView({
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
  onAddLink,
  onDeleteLink,
}: CommitmentsViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | CommitmentStatus>('todos');
  const [categoryFilter, setCategoryFilter] = useState<'todas' | Category>('todas');
  const [newStep, setNewStep] = useState('');
  const [editingStepId, setEditingStepId] = useState<string | null>(null);
  const [editingStepTitle, setEditingStepTitle] = useState('');
  const [newLinkLabel, setNewLinkLabel] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');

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

  const handleAddQuickLink = (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const normalized = normalizeUrl(newLinkUrl);
    if (!normalized) return;
    const label = newLinkLabel.trim() || getUrlHostname(normalized);
    onAddLink(selected.id, label, normalized);
    setNewLinkLabel('');
    setNewLinkUrl('');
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
      {/* Header Swiss */}
      <header className="animate-band">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-5">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8B929E] mb-2.5 flex items-center gap-2.5">
              <span className="text-[#8DC2A1] font-semibold">02</span>
              <span className="h-px w-6 bg-[#414652]" />
              <span>Compromisos</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#F2F2F0] tracking-[-0.04em] leading-none">
              Compromisos
            </h1>
            <p className="mt-2.5 text-xs text-[#8B929E]">
              Divide tus resoluciones en sub-metas concretas y avanza paso a paso.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenNew}
            className="swiss-btn-primary inline-flex items-center justify-center gap-2 bg-[#F2F2F0] px-4 py-2.5 text-xs font-semibold text-[#141518] hover:bg-white cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Nuevo compromiso
          </button>
        </div>
        <div className="h-px w-full bg-[#3A404B] animate-rule" />
      </header>

      {/* Filtros */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between animate-band stagger-1">
        <div className="flex flex-wrap items-center gap-1">
          {(['todos', 'en_curso', 'completado', 'pausado'] as const).map((key) => {
            const label =
              key === 'todos' ? 'Todos' : COMMITMENT_STATUS_META[key].label;
            const active = statusFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2E323C] border-[#6E7582] text-[#F4F4F5]'
                    : 'bg-[#1C1E23] border-[#2F333B] text-[#B4B9C2] hover:border-[#464C59] hover:text-white'
                }`}
              >
                <span>{label}</span>
                <span className="font-mono text-[10px] text-[#8B929E] tabular-nums">
                  {counts[key]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E7582]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar meta o sub-meta..."
              className="w-full border border-[#2F333B] bg-[#181A1F] pl-8 pr-3 py-2 text-xs text-[#F4F4F5] placeholder:text-[#6E7582] focus:border-[#6E7582] focus:outline-none"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'todas' | Category)}
            className="border border-[#2F333B] bg-[#181A1F] px-3 py-2 text-xs text-[#D4D4D8] focus:border-[#6E7582] focus:outline-none"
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
          icon={<Target className="h-5 w-5" />}
          title={
            commitments.length === 0
              ? 'Aún no tienes compromisos'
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
                className="inline-flex items-center gap-2 bg-[#F4F4F5] px-4 py-2 text-xs font-semibold text-[#141518] hover:bg-white cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Crear primer compromiso
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start animate-band stagger-2">
          {/* Lista izquierda */}
          <div className="lg:col-span-5 space-y-2.5">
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
                  className={`w-full text-left border p-4 transition-colors cursor-pointer relative overflow-hidden ${
                    active
                      ? 'bg-[#24272E] border-[#545B6A]'
                      : 'bg-[#1C1E23]/95 border-[#2F333B] hover:border-[#464C59]'
                  }`}
                >
                  <div
                    className="absolute left-0 top-0 bottom-0 w-0.5"
                    style={{ backgroundColor: active ? accent.solid : 'transparent' }}
                  />
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${cat.badgeClass}`}
                      >
                        <span className={`h-1.5 w-1.5 ${cat.dotClass}`} />
                        {cat.label}
                      </span>
                      <span
                        className={`inline-flex items-center border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                    <span className="font-mono text-sm font-semibold text-[#F4F4F5] tabular-nums">
                      {progress.percent}%
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-sm font-semibold text-[#F4F4F5] leading-snug">
                    {commitment.title}
                  </h3>

                  <div className="mt-3 h-1 w-full bg-[#2B2F37] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${accent.bar}`}
                      style={{ width: `${progress.percent}%` }}
                    />
                  </div>

                  <div className="mt-2.5 flex items-center justify-between font-mono text-[11px] text-[#8B929E] tabular-nums">
                    <span>
                      {progress.completed}/{progress.total} pasos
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
            <section key={selected.id} className="lg:col-span-7 lg:sticky lg:top-8 bg-[#1C1E23]/95 border border-[#2F333B] overflow-hidden animate-view-enter">
              <div
                className="h-0.5 w-full"
                style={{ backgroundColor: ACCENT_COLORS[selected.color].solid }}
              />
              <div className="p-6 space-y-5">
                {/* Cabecera */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${CATEGORY_META[selected.category].badgeClass}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 ${CATEGORY_META[selected.category].dotClass}`}
                        />
                        {CATEGORY_META[selected.category].label}
                      </span>
                      <span
                        className={`inline-flex items-center border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${PRIORITY_META[selected.priority].className}`}
                      >
                        P: {PRIORITY_META[selected.priority].label}
                      </span>
                      {selected.targetDate && (
                        <span className="inline-flex items-center gap-1 border border-[#353A44] bg-[#181A1F] px-2 py-0.5 font-mono text-[10px] text-[#B4B9C2] tabular-nums">
                          <Calendar className="h-3 w-3" />
                          {formatShortDate(selected.targetDate)}
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-xl font-semibold text-[#F4F4F5] leading-snug">
                      {selected.title}
                    </h2>
                    {selected.description && (
                      <p className="text-xs leading-relaxed text-[#B4B9C2]">
                        {selected.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenEdit(selected)}
                      className="inline-flex items-center gap-1.5 border border-[#3A404B] bg-[#252830] px-3 py-1.5 text-xs font-medium text-[#D4D4D8] hover:border-[#545B6A] hover:text-white transition-colors cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(selected)}
                      className="border border-[#3A404B] bg-[#252830] p-1.5 text-[#8B929E] hover:border-[#573636] hover:bg-[#2A1C1C] hover:text-[#D89999] transition-colors cursor-pointer"
                      aria-label="Eliminar compromiso"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {selected.why && (
                  <blockquote className="border-l-2 border-[#545B6A] bg-[#181A1F] px-4 py-3 text-xs italic text-[#B4B9C2]">
                    “{selected.why}”
                  </blockquote>
                )}

                {/* Estado + barra de progreso */}
                {(() => {
                  const progress = getCommitmentProgress(selected);
                  const allDone = progress.total > 0 && progress.completed === progress.total;
                  return (
                    <div className="bg-[#181A1F] border border-[#2B2F37] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8B929E]">
                            Progreso
                          </div>
                          <div className="mt-0.5 flex items-baseline gap-2">
                            <span className="font-mono text-2xl font-semibold text-[#F4F4F5] tabular-nums">
                              {progress.percent}%
                            </span>
                            <span className="font-mono text-[11px] text-[#8B929E] tabular-nums">
                              ({progress.completed}/{progress.total} pasos)
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center border border-[#2F333B] bg-[#22252B] p-0.5">
                          {(Object.keys(COMMITMENT_STATUS_META) as CommitmentStatus[]).map(
                            (st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => onUpdateStatus(selected.id, st)}
                                className={`px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                                  selected.status === st
                                    ? 'bg-[#383D48] text-[#F4F4F5]'
                                    : 'text-[#8B929E] hover:text-[#D4D4D8]'
                                }`}
                              >
                                {COMMITMENT_STATUS_META[st].label}
                              </button>
                            ),
                          )}
                        </div>
                      </div>

                      <div className="h-1.5 w-full bg-[#2B2F37] overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${ACCENT_COLORS[selected.color].bar}`}
                          style={{ width: `${progress.percent}%` }}
                        />
                      </div>

                      {allDone && selected.status !== 'completado' && (
                        <div className="flex items-center justify-between gap-3 bg-[#1B2A22] border border-[#345242] px-3 py-2 text-xs text-[#A9D6B9]">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <CheckCircle2 className="h-4 w-4" />
                            Todas las sub-metas completadas.
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(selected.id, 'completado')}
                            className="bg-[#8DC2A1] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-[#111E17] hover:bg-[#A9D6B9] cursor-pointer"
                          >
                            Completar
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Sub-metas paso a paso */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8B929E]">
                      Sub-metas paso a paso
                    </h3>
                    <span className="font-mono text-[10px] text-[#6E7582]">
                      Reordena para priorizar
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {[...selected.subGoals]
                      .sort((a, b) => a.order - b.order)
                      .map((step, index, arr) => {
                        const isEditing = editingStepId === step.id;
                        return (
                          <div
                            key={step.id}
                            className={`group flex items-center gap-3 border px-3 py-2.5 transition-colors ${
                              step.completed
                                ? 'bg-[#1A261F] border-[#2F4A3B]'
                                : 'bg-[#22252B] border-[#2F333B] hover:border-[#464C59]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => onToggleSubGoal(selected.id, step.id)}
                              aria-label={step.completed ? 'Marcar pendiente' : 'Marcar completado'}
                              className={`flex h-4 w-4 shrink-0 items-center justify-center border transition-colors cursor-pointer ${
                                step.completed
                                  ? 'bg-[#8DC2A1] border-[#8DC2A1] text-[#111E17]'
                                  : 'bg-[#16181C] border-[#545B6A] hover:border-[#8DC2A1]'
                              }`}
                            >
                              {step.completed && <Check className="h-3 w-3" strokeWidth={3} />}
                            </button>

                            <span className="w-5 shrink-0 font-mono text-[10px] text-[#6E7582] tabular-nums">
                              {String(index + 1).padStart(2, '0')}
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
                                className="flex-1 border border-[#6E7582] bg-[#16181C] px-2 py-1 text-xs text-[#F4F4F5] focus:outline-none"
                              />
                            ) : (
                              <span
                                onDoubleClick={() => {
                                  setEditingStepId(step.id);
                                  setEditingStepTitle(step.title);
                                }}
                                className={`flex-1 text-xs leading-snug ${
                                  step.completed
                                    ? 'line-through text-[#A9D6B9]/60'
                                    : 'text-[#E4E4E7]'
                                }`}
                              >
                                {step.title}
                              </span>
                            )}

                            <div className="flex items-center gap-0.5 opacity-50 group-hover:opacity-100 transition-opacity">
                              <button
                                type="button"
                                disabled={index === 0}
                                onClick={() => onReorderSubGoal(selected.id, step.id, 'up')}
                                className="p-1 text-[#8B929E] hover:bg-[#313641] hover:text-white disabled:opacity-25 cursor-pointer disabled:cursor-default"
                                title="Subir paso"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={index === arr.length - 1}
                                onClick={() => onReorderSubGoal(selected.id, step.id, 'down')}
                                className="p-1 text-[#8B929E] hover:bg-[#313641] hover:text-white disabled:opacity-25 cursor-pointer disabled:cursor-default"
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
                                className="p-1 text-[#8B929E] hover:bg-[#313641] hover:text-white cursor-pointer"
                                title="Editar texto"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteSubGoal(selected.id, step.id)}
                                className="p-1 text-[#8B929E] hover:bg-[#2A1C1C] hover:text-[#D89999] cursor-pointer"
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
                      className="flex-1 border border-[#3A404B] bg-[#16181C] px-3 py-2 text-xs text-[#F4F4F5] placeholder:text-[#6E7582] focus:border-[#6E7582] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 bg-[#F4F4F5] px-4 py-2 text-xs font-semibold text-[#141518] hover:bg-white transition-colors cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Añadir
                    </button>
                  </form>
                </div>

                {/* Links de acceso rápido */}
                <div className="pt-5 border-t border-[#2F333B]">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8B929E]">
                      <Link2 className="h-3.5 w-3.5" />
                      Links de acceso rápido
                    </h3>
                    <span className="font-mono text-[10px] text-[#6E7582] tabular-nums">
                      {(selected.links ?? []).length}
                    </span>
                  </div>

                  {(selected.links ?? []).length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {(selected.links ?? []).map((link) => (
                        <div
                          key={link.id}
                          className="group/lnk inline-flex items-center border border-[#353A44] bg-[#22252B] hover:border-[#525866] transition-colors"
                        >
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E4E4E7] hover:text-white"
                          >
                            <ExternalLink className="h-3 w-3 text-[#8B929E]" />
                            <span>{link.label}</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => onDeleteLink(selected.id, link.id)}
                            aria-label={`Quitar link ${link.label}`}
                            className="border-l border-[#353A44] px-2 py-1.5 text-[#8B929E] hover:bg-[#2A1C1C] hover:text-[#D89999] transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={handleAddQuickLink}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2"
                  >
                    <input
                      type="text"
                      value={newLinkLabel}
                      onChange={(e) => setNewLinkLabel(e.target.value)}
                      placeholder="Nombre (opcional)"
                      className="sm:col-span-4 border border-[#353A44] bg-[#16181C] px-3 py-2 text-xs text-[#F4F4F5] placeholder:text-[#6E7582] focus:border-[#6E7582] focus:outline-none"
                    />
                    <input
                      type="text"
                      value={newLinkUrl}
                      onChange={(e) => setNewLinkUrl(e.target.value)}
                      placeholder="https://... o dominio.com"
                      className="sm:col-span-6 border border-[#353A44] bg-[#16181C] px-3 py-2 text-xs text-[#F4F4F5] placeholder:text-[#6E7582] focus:border-[#6E7582] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-2 inline-flex items-center justify-center gap-1 border border-[#353A44] bg-[#22252B] px-3 py-2 font-mono text-[11px] font-semibold text-[#F4F4F5] hover:border-[#6E7582] transition-colors cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Link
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
