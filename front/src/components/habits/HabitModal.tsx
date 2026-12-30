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

const inputCls =
  'w-full border border-[#3A404B] bg-[#16181C] px-3 py-2 text-sm text-[#F4F4F5] placeholder:text-[#6E7582] focus:border-[#6E7582] focus:outline-none transition-colors';
const labelCls =
  'block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8B929E] mb-1.5';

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
        <div>
          <label className={labelCls}>Tipo de hábito</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setType('bueno')}
              className={`flex items-center gap-2.5 border p-3 text-left transition-colors cursor-pointer ${
                type === 'bueno'
                  ? 'bg-[#1B2A22] border-[#8DC2A1] text-[#A9D6B9]'
                  : 'bg-[#181A1F] border-[#353A44] text-[#B4B9C2] hover:border-[#4D5361]'
              }`}
            >
              <Sprout className="h-4 w-4 shrink-0" />
              <div>
                <div className="text-xs font-semibold">Bueno</div>
                <div className="font-mono text-[10px] opacity-75">Construir</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => {
                setType('malo');
                if (!initial) setTargetPerWeek(7);
              }}
              className={`flex items-center gap-2.5 border p-3 text-left transition-colors cursor-pointer ${
                type === 'malo'
                  ? 'bg-[#2A1C1C] border-[#C47878] text-[#D89999]'
                  : 'bg-[#181A1F] border-[#353A44] text-[#B4B9C2] hover:border-[#4D5361]'
              }`}
            >
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <div>
                <div className="text-xs font-semibold">Malo</div>
                <div className="font-mono text-[10px] opacity-75">Evitar</div>
              </div>
            </button>
          </div>
        </div>

        <div>
          <label className={labelCls}>Nombre del hábito *</label>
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
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Descripción (opcional)</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Criterio simple para saber si el día contó..."
            className={`${inputCls} resize-none`}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            <label className={labelCls}>
              {type === 'bueno' ? 'Meta semanal (días)' : 'Días limpios / semana'}
            </label>
            <div className="flex items-center border border-[#2F333B] bg-[#16181C] p-0.5">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setTargetPerWeek(n)}
                  className={`flex-1 py-1.5 font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                    targetPerWeek === n
                      ? 'bg-[#383D48] text-[#F4F4F5]'
                      : 'text-[#8B929E] hover:text-[#D4D4D8]'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className={labelCls}>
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
            className={inputCls}
          />
        </div>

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
            className={`px-5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              type === 'malo'
                ? 'bg-[#AC6161] text-white hover:bg-[#C47878]'
                : 'bg-[#F4F4F5] text-[#141518] hover:bg-white'
            }`}
          >
            {initial ? 'Guardar cambios' : 'Crear hábito'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
