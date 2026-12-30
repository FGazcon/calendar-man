import { useEffect, useState, type FormEvent } from 'react';
import { ShieldAlert, Sprout } from 'lucide-react';
import type { Category, Habit, HabitType } from '../../types';
import { CATEGORY_META, CATEGORY_OPTIONS } from '../../lib/constants';
import { Modal } from '../ui/Modal';

export interface HabitFormValues {
  title: string;
  description: string;
  type: HabitType;
  category: Category;
  targetPerWeek: number;
  cue: string;
}

interface HabitModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (values: HabitFormValues) => void;
  initial?: Habit | null;
  defaultType?: HabitType;
}

export function HabitModal({
  open,
  onClose,
  onSave,
  initial,
  defaultType = 'bueno',
}: HabitModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<HabitType>(defaultType);
  const [category, setCategory] = useState<Category>('salud');
  const [targetPerWeek, setTargetPerWeek] = useState(5);
  const [cue, setCue] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setTitle(initial.title);
      setDescription(initial.description ?? '');
      setType(initial.type);
      setCategory(initial.category);
      setTargetPerWeek(initial.targetPerWeek);
      setCue(initial.cue ?? '');
    } else {
      setTitle('');
      setDescription('');
      setType(defaultType);
      setCategory('salud');
      setTargetPerWeek(defaultType === 'malo' ? 7 : 5);
      setCue('');
    }
  }, [open, initial, defaultType]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      description: description.trim(),
      type,
      category,
      targetPerWeek,
      cue: cue.trim(),
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Editar hábito' : 'Nuevo hábito'}
      subtitle="Define si quieres construir un hábito positivo o evitar uno negativo."
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Selector Bueno / Malo */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-2">
            Tipo de hábito
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setType('bueno')}
              className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                type === 'bueno'
                  ? 'bg-[#EAF3EE] border-[#2F6F4E] text-[#1D4A33]'
                  : 'bg-[#FCFBF8] border-[#E6E1D6] text-[#5C574D] hover:bg-white'
              }`}
            >
              <Sprout className="h-5 w-5 shrink-0" />
              <div>
                <div className="text-sm font-semibold">Bueno</div>
                <div className="text-[11px] opacity-80">Construir y repetir</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => {
                setType('malo');
                if (!initial) setTargetPerWeek(7);
              }}
              className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                type === 'malo'
                  ? 'bg-[#F8ECEC] border-[#9E3B3B] text-[#7A2A2A]'
                  : 'bg-[#FCFBF8] border-[#E6E1D6] text-[#5C574D] hover:bg-white'
              }`}
            >
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <div>
                <div className="text-sm font-semibold">Malo</div>
                <div className="text-[11px] opacity-80">Reducir o evitar</div>
              </div>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-1.5">
            Nombre del hábito *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              type === 'bueno'
                ? 'Ej: Leer 20 minutos antes de dormir'
                : 'Ej: Scrollear redes en la cama'
            }
            className="w-full rounded-xl border border-[#DDD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm text-[#1C1B18] placeholder:text-[#A19A8C] focus:border-[#1E4D40] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-1.5">
            Descripción (opcional)
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Criterio simple para saber si el día contó..."
            className="w-full rounded-xl border border-[#DDD6C7] bg-[#FCFBF8] px-3.5 py-2 text-sm text-[#1C1B18] placeholder:text-[#A19A8C] focus:border-[#1E4D40] focus:bg-white focus:outline-none resize-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              {type === 'bueno' ? 'Meta semanal (días)' : 'Días limpios objetivo / semana'}
            </label>
            <div className="flex items-center gap-1 rounded-xl bg-[#F2EFE8] p-1">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setTargetPerWeek(n)}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-semibold tabular-nums transition-all cursor-pointer ${
                    targetPerWeek === n
                      ? 'bg-white text-[#1C1B18] shadow-xs'
                      : 'text-[#6B665B] hover:text-[#1C1B18]'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-1.5">
            {type === 'bueno' ? 'Señal o recordatorio' : 'Disparador y reemplazo'}
          </label>
          <input
            type="text"
            value={cue}
            onChange={(e) => setCue(e.target.value)}
            placeholder={
              type === 'bueno'
                ? 'Ej: Justo después del café de la mañana'
                : 'Ej: Si siento estrés a la tarde, caminar 5 minutos'
            }
            className="w-full rounded-xl border border-[#DDD6C7] bg-[#FCFBF8] px-3.5 py-2 text-sm text-[#1C1B18] placeholder:text-[#A19A8C] focus:border-[#1E4D40] focus:bg-white focus:outline-none"
          />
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
            className={`rounded-xl px-5 py-2.5 text-sm font-medium text-white transition-colors shadow-sm cursor-pointer ${
              type === 'malo'
                ? 'bg-[#9E3B3B] hover:bg-[#822E2E]'
                : 'bg-[#1E4D40] hover:bg-[#173D32]'
            }`}
          >
            {initial ? 'Guardar cambios' : 'Crear hábito'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
