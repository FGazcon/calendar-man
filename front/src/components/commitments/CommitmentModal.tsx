import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type {
  AccentColor,
  Category,
  Commitment,
  CommitmentStatus,
  Priority,
  ResourceLink,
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
import { LinksEditor } from '../ui/LinksEditor';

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
  links: ResourceLink[];
}

interface CommitmentModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (values: CommitmentFormValues) => void;
  initial?: Commitment | null;
}

const inputCls =
  'w-full border border-[#3A404B] bg-[#16181C] px-3 py-2 text-sm text-[#F4F4F5] placeholder:text-[#6E7582] focus:border-[#6E7582] focus:outline-none transition-colors';
const labelCls =
  'block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8B929E] mb-1.5';

export function CommitmentModal({
  open,
  onClose,
  onSave,
  initial,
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
  const [links, setLinks] = useState<ResourceLink[]>([]);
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
      setLinks(initial.links ?? []);
    } else {
      setTitle('');
      setDescription('');
      setWhy('');
      setCategory('personal');
      setPriority('media');
      setStatus('en_curso');
      setTargetDate('');
      setColor('spruce');
      setSubGoals([]);
      setLinks([]);
    }
    setNewStepTitle('');
  }, [open, initial]);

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
      links,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Editar compromiso' : 'Nuevo compromiso'}
      subtitle="Define la meta principal y los pasos concretos para alcanzarla."
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelCls}>Título del compromiso *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej: Correr 10K sin detenerme"
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Descripción</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Qué quieres lograr exactamente..."
              className={`${inputCls} resize-none`}
            />
          </div>
          <div>
            <label className={labelCls}>Motivación (opcional)</label>
            <textarea
              rows={2}
              value={why}
              onChange={(e) => setWhy(e.target.value)}
              placeholder="Por qué es importante para ti..."
              className={`${inputCls} resize-none`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className={labelCls}>Categoría</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className={inputCls}
            >
              {CATEGORY_OPTIONS.map((key) => (
                <option key={key} value={key}>
                  {CATEGORY_META[key].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Prioridad</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className={inputCls}
            >
              {(Object.keys(PRIORITY_META) as Priority[]).map((key) => (
                <option key={key} value={key}>
                  {PRIORITY_META[key].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Fecha objetivo</label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div>
            <label className={labelCls}>Estado</label>
            <div className="flex items-center border border-[#2F333B] bg-[#16181C] p-0.5">
              {(Object.keys(COMMITMENT_STATUS_META) as CommitmentStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatus(st)}
                  className={`flex-1 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                    status === st
                      ? 'bg-[#323742] text-[#F4F4F5]'
                      : 'text-[#8B929E] hover:text-[#D4D4D8]'
                  }`}
                >
                  {COMMITMENT_STATUS_META[st].label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={labelCls}>Color de barra</label>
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
                    className={`h-6 w-6 transition-transform cursor-pointer border border-black/40 ${
                      selected
                        ? `scale-110 ring-2 ring-offset-2 ring-offset-[#1C1E23] ${c.ring}`
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.solid }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Sub-metas */}
        <div className="border border-[#2F333B] bg-[#16181C] p-4">
          <div className="flex items-center justify-between mb-2.5">
            <label className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8B929E]">
              Sub-metas ({subGoals.length})
            </label>
            <span className="font-mono text-[10px] text-[#6E7582]">
              Editables luego en el detalle
            </span>
          </div>

          <div className="space-y-1.5 mb-3">
            {subGoals.map((sg, idx) => (
              <div
                key={sg.id}
                className="flex items-center gap-2.5 bg-[#22252B] border border-[#2F333B] px-3 py-1.5 text-sm"
              >
                <span className="font-mono text-[11px] font-semibold text-[#6E7582] tabular-nums w-5">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="flex-1 truncate text-[#E4E4E7] text-xs">{sg.title}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveDraftStep(sg.id)}
                  className="p-1 text-[#8B929E] hover:text-[#D89999] cursor-pointer"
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
              placeholder="Agregar una sub-meta (Enter)..."
              className="flex-1 border border-[#3A404B] bg-[#16181C] px-3 py-2 text-xs text-[#F4F4F5] placeholder:text-[#6E7582] focus:border-[#6E7582] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddDraftStep}
              className="inline-flex items-center gap-1 border border-[#3A404B] bg-[#252830] px-3 py-2 font-mono text-[11px] font-semibold text-[#F4F4F5] hover:border-[#6E7582] transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Añadir
            </button>
          </div>
        </div>

        <LinksEditor links={links} onChange={setLinks} />

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#2F333B]">
          <button
            type="button"
            onClick={onClose}
            className="border border-[#3A404B] bg-[#252830] px-4 py-2 text-xs font-medium text-[#D4D4D8] hover:border-[#545B6A] cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="bg-[#F4F4F5] px-5 py-2 text-xs font-semibold text-[#141518] hover:bg-white transition-colors cursor-pointer"
          >
            {initial ? 'Guardar cambios' : 'Crear compromiso'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
