import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type {
  AccentColor,
  Category,
  Commitment,
  CommitmentStatus,
  Priority,
  SubGoal,
} from '../../types';
import {
  ACCENT_COLORS,
  ACCENT_OPTIONS,
  CATEGORY_META,
  CATEGORY_OPTIONS,
  COMMITMENT_STATUS_META,
  PRIORITY_META,
} from '../../lib/constants';
import { createId } from '../../lib/dates';
import { Modal } from '../ui/Modal';

export interface CommitmentFormValues {
  title: string;
  description: string;
  why: string;
  category: Category;
  priority: Priority;
  status: CommitmentStatus;
  targetDate: string;
  color: AccentColor;
  subGoals: SubGoal[];
}

interface CommitmentModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (values: CommitmentFormValues) => void;
  initial?: Commitment | null;
  activeYear: number;
}

export function CommitmentModal({
  open,
  onClose,
  onSave,
  initial,
  activeYear,
}: CommitmentModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [why, setWhy] = useState('');
  const [category, setCategory] = useState<Category>('personal');
  const [priority, setPriority] = useState<Priority>('media');
  const [status, setStatus] = useState<CommitmentStatus>('en_curso');
  const [targetDate, setTargetDate] = useState('');
  const [color, setColor] = useState<AccentColor>('spruce');
  const [subGoals, setSubGoals] = useState<SubGoal[]>([]);
  const [newStepTitle, setNewStepTitle] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setTitle(initial.title);
      setDescription(initial.description);
      setWhy(initial.why ?? '');
      setCategory(initial.category);
      setPriority(initial.priority);
      setStatus(initial.status);
      setTargetDate(initial.targetDate ?? '');
      setColor(initial.color);
      setSubGoals([...initial.subGoals].sort((a, b) => a.order - b.order));
    } else {
      setTitle('');
      setDescription('');
      setWhy('');
      setCategory('personal');
      setPriority('media');
      setStatus('en_curso');
      setTargetDate(`${activeYear}-12-31`);
      setColor('spruce');
      setSubGoals([]);
    }
    setNewStepTitle('');
  }, [open, initial, activeYear]);

  const handleAddDraftStep = () => {
    const trimmed = newStepTitle.trim();
    if (!trimmed) return;
    setSubGoals((prev) => [
      ...prev,
      {
        id: createId('sg'),
        title: trimmed,
        completed: false,
        order: prev.length,
      },
    ]);
    setNewStepTitle('');
  };

  const handleRemoveDraftStep = (id: string) => {
    setSubGoals((prev) =>
      prev.filter((s) => s.id !== id).map((s, idx) => ({ ...s, order: idx })),
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      description: description.trim(),
      why: why.trim(),
      category,
      priority,
      status,
      targetDate,
      color,
      subGoals: subGoals.map((s, idx) => ({ ...s, order: idx })),
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Editar compromiso' : `Nuevo compromiso ${activeYear}`}
      subtitle="Define la meta principal y los pasos concretos para alcanzarla."
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-1.5">
            Título del compromiso *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej: Correr 10K sin detenerme"
            className="w-full rounded-xl border border-[#DDD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm text-[#1C1B18] placeholder:text-[#A19A8C] focus:border-[#1E4D40] focus:bg-white focus:outline-none transition-colors"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-1.5">
              Descripción
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Qué quieres lograr exactamente..."
              className="w-full rounded-xl border border-[#DDD6C7] bg-[#FCFBF8] px-3.5 py-2 text-sm text-[#1C1B18] placeholder:text-[#A19A8C] focus:border-[#1E4D40] focus:bg-white focus:outline-none transition-colors resize-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-1.5">
              Motivación (opcional)
            </label>
            <textarea
              rows={2}
              value={why}
              onChange={(e) => setWhy(e.target.value)}
              placeholder="Por qué es importante para ti este año..."
              className="w-full rounded-xl border border-[#DDD6C7] bg-[#FCFBF8] px-3.5 py-2 text-sm text-[#1C1B18] placeholder:text-[#A19A8C] focus:border-[#1E4D40] focus:bg-white focus:outline-none transition-colors resize-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-1.5">
              Categoría
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full rounded-xl border border-[#DDD6C7] bg-[#FCFBF8] px-3 py-2.5 text-sm text-[#1C1B18] focus:border-[#1E4D40] focus:bg-white focus:outline-none"
            >
              {CATEGORY_OPTIONS.map((key) => (
                <option key={key} value={key}>
                  {CATEGORY_META[key].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-1.5">
              Prioridad
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="w-full rounded-xl border border-[#DDD6C7] bg-[#FCFBF8] px-3 py-2.5 text-sm text-[#1C1B18] focus:border-[#1E4D40] focus:bg-white focus:outline-none"
            >
              {(Object.keys(PRIORITY_META) as Priority[]).map((key) => (
                <option key={key} value={key}>
                  {PRIORITY_META[key].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-1.5">
              Fecha objetivo
            </label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full rounded-xl border border-[#DDD6C7] bg-[#FCFBF8] px-3 py-2 text-sm text-[#1C1B18] focus:border-[#1E4D40] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-1.5">
              Estado
            </label>
            <div className="flex items-center gap-1.5 rounded-xl bg-[#F2EFE8] p-1">
              {(Object.keys(COMMITMENT_STATUS_META) as CommitmentStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatus(st)}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    status === st
                      ? 'bg-white text-[#1C1B18] shadow-xs'
                      : 'text-[#6B665B] hover:text-[#1C1B18]'
                  }`}
                >
                  {COMMITMENT_STATUS_META[st].label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-1.5">
              Color de referencia
            </label>
            <div className="flex items-center gap-2.5 pt-1">
              {ACCENT_OPTIONS.map((key) => {
                const c = ACCENT_COLORS[key];
                const selected = color === key;
                return (
                  <button
                    key={key}
                    type="button"
                    title={c.label}
                    onClick={() => setColor(key)}
                    className={`h-7 w-7 rounded-full transition-transform cursor-pointer ${
                      selected ? `scale-110 ring-2 ring-offset-2 ${c.ring}` : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.solid }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Sub-metas iniciales (solo en creación o edición rápida) */}
        <div className="rounded-xl border border-[#EAE5DA] bg-[#FAF8F4] p-4">
          <div className="flex items-center justify-between mb-2.5">
            <label className="text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B]">
              Sub-metas / pasos ({subGoals.length})
            </label>
            <span className="text-[11px] text-[#868074]">
              También puedes gestionarlas luego desde el detalle
            </span>
          </div>

          <div className="space-y-1.5 mb-3">
            {subGoals.map((sg, idx) => (
              <div
                key={sg.id}
                className="flex items-center gap-2 rounded-lg bg-white border border-[#E6E1D6] px-3 py-1.5 text-sm"
              >
                <span className="text-xs font-semibold text-[#8A8478] tabular-nums w-5">
                  {idx + 1}.
                </span>
                <span className="flex-1 truncate text-[#2E2B25]">{sg.title}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveDraftStep(sg.id)}
                  className="rounded p-1 text-[#8A8478] hover:text-[#9E3B3B] cursor-pointer"
                  aria-label="Quitar paso"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newStepTitle}
              onChange={(e) => setNewStepTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddDraftStep();
                }
              }}
              placeholder="Agregar una sub-meta (Enter para añadir)..."
              className="flex-1 rounded-lg border border-[#DDD6C7] bg-white px-3 py-2 text-sm text-[#1C1B18] placeholder:text-[#A19A8C] focus:border-[#1E4D40] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddDraftStep}
              className="inline-flex items-center gap-1 rounded-lg border border-[#DDD6C7] bg-white px-3 py-2 text-xs font-semibold text-[#1E4D40] hover:bg-[#E8F0ED] transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Añadir
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#EFEAE0]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-[#5C574D] hover:bg-[#F2EFE8] transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="rounded-xl bg-[#1E4D40] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#173D32] transition-colors shadow-sm cursor-pointer"
          >
            {initial ? 'Guardar cambios' : 'Crear compromiso'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
