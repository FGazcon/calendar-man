import { useEffect, useState, type FormEvent } from 'react';
import type { Category, Interest, InterestFormat, InterestStatus } from '../../types';
import {
  CATEGORY_META,
  CATEGORY_OPTIONS,
  INTEREST_FORMAT_META,
  INTEREST_FORMAT_OPTIONS,
  INTEREST_STATUS_META,
  INTEREST_STATUS_ORDER,
} from '../../lib/constants';
import { Modal } from '../ui/Modal';

export interface InterestFormValues {
  title: string;
  description: string;
  format: InterestFormat;
  category: Category;
  status: InterestStatus;
  curiosity: 1 | 2 | 3;
  resourceUrl: string;
  notes: string;
  tags: string[];
}

interface InterestModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (values: InterestFormValues) => void;
  initial?: Interest | null;
  defaultStatus?: InterestStatus;
}

export function InterestModal({
  open,
  onClose,
  onSave,
  initial,
  defaultStatus = 'en_lista',
}: InterestModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [format, setFormat] = useState<InterestFormat>('tema');
  const [category, setCategory] = useState<Category>('personal');
  const [status, setStatus] = useState<InterestStatus>(defaultStatus);
  const [curiosity, setCuriosity] = useState<1 | 2 | 3>(2);
  const [resourceUrl, setResourceUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [tagsRaw, setTagsRaw] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setTitle(initial.title);
      setDescription(initial.description);
      setFormat(initial.format);
      setCategory(initial.category);
      setStatus(initial.status);
      setCuriosity(initial.curiosity);
      setResourceUrl(initial.resourceUrl ?? '');
      setNotes(initial.notes ?? '');
      setTagsRaw(initial.tags.join(', '));
    } else {
      setTitle('');
      setDescription('');
      setFormat('tema');
      setCategory('personal');
      setStatus(defaultStatus);
      setCuriosity(2);
      setResourceUrl('');
      setNotes('');
      setTagsRaw('');
    }
  }, [open, initial, defaultStatus]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const tags = tagsRaw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    onSave({
      title: title.trim(),
      description: description.trim(),
      format,
      category,
      status,
      curiosity,
      resourceUrl: resourceUrl.trim(),
      notes: notes.trim(),
      tags,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Editar interés' : 'Nuevo interés'}
      subtitle="Registra temas, habilidades, libros o cursos que quieras explorar."
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-1.5">
            Título *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej: Cerámica en torno, Docker en AWS, historia del arte..."
            className="w-full rounded-xl border border-[#DDD6C7] bg-[#FCFBF8] px-3.5 py-2.5 text-sm text-[#1C1B18] placeholder:text-[#A19A8C] focus:border-[#3B5387] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-1.5">
            Descripción breve
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Qué te atrae de esto o qué te gustaría lograr aprendiéndolo..."
            className="w-full rounded-xl border border-[#DDD6C7] bg-[#FCFBF8] px-3.5 py-2 text-sm text-[#1C1B18] placeholder:text-[#A19A8C] focus:border-[#3B5387] focus:bg-white focus:outline-none resize-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-1.5">
              Formato
            </label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as InterestFormat)}
              className="w-full rounded-xl border border-[#DDD6C7] bg-[#FCFBF8] px-3 py-2.5 text-sm text-[#1C1B18] focus:border-[#3B5387] focus:bg-white focus:outline-none"
            >
              {INTEREST_FORMAT_OPTIONS.map((key) => (
                <option key={key} value={key}>
                  {INTEREST_FORMAT_META[key].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-1.5">
              Categoría
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full rounded-xl border border-[#DDD6C7] bg-[#FCFBF8] px-3 py-2.5 text-sm text-[#1C1B18] focus:border-[#3B5387] focus:bg-white focus:outline-none"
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
              Estado
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as InterestStatus)}
              className="w-full rounded-xl border border-[#DDD6C7] bg-[#FCFBF8] px-3 py-2.5 text-sm text-[#1C1B18] focus:border-[#3B5387] focus:bg-white focus:outline-none"
            >
              {INTEREST_STATUS_ORDER.map((key) => (
                <option key={key} value={key}>
                  {INTEREST_STATUS_META[key].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-1.5">
              Nivel de curiosidad
            </label>
            <div className="flex items-center gap-1.5 rounded-xl bg-[#F2EFE8] p-1">
              {([1, 2, 3] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setCuriosity(level)}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    curiosity === level
                      ? 'bg-white text-[#3B5387] shadow-xs'
                      : 'text-[#6B665B] hover:text-[#1C1B18]'
                  }`}
                >
                  {level === 1 ? 'Ligera' : level === 2 ? 'Alta' : 'Muy alta'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-1.5">
              Etiquetas (separadas por coma)
            </label>
            <input
              type="text"
              value={tagsRaw}
              onChange={(e) => setTagsRaw(e.target.value)}
              placeholder="ui, lectura, fin de semana"
              className="w-full rounded-xl border border-[#DDD6C7] bg-[#FCFBF8] px-3.5 py-2 text-sm text-[#1C1B18] placeholder:text-[#A19A8C] focus:border-[#3B5387] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-1.5">
            Recurso o enlace (opcional)
          </label>
          <input
            type="url"
            value={resourceUrl}
            onChange={(e) => setResourceUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-xl border border-[#DDD6C7] bg-[#FCFBF8] px-3.5 py-2 text-sm text-[#1C1B18] placeholder:text-[#A19A8C] focus:border-[#3B5387] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#6B665B] mb-1.5">
            Notas o próximos pasos
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ideas, recomendaciones o apuntes sueltos..."
            className="w-full rounded-xl border border-[#DDD6C7] bg-[#FCFBF8] px-3.5 py-2 text-sm text-[#1C1B18] placeholder:text-[#A19A8C] focus:border-[#3B5387] focus:bg-white focus:outline-none resize-none"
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
            className="rounded-xl bg-[#3B5387] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#2F436E] transition-colors shadow-sm cursor-pointer"
          >
            {initial ? 'Guardar cambios' : 'Guardar interés'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
