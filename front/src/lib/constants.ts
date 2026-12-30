import type {
  AccentColor,
  Category,
  CommitmentStatus,
  InterestFormat,
  InterestStatus,
  Priority,
} from '../types';

export const CATEGORY_META: Record<
  Category,
  { label: string; badgeClass: string; dotClass: string }
> = {
  salud: {
    label: 'Salud',
    badgeClass: 'bg-[#EAF3EE] text-[#245A3E] border-[#CBE1D4]',
    dotClass: 'bg-[#2F6F4E]',
  },
  carrera: {
    label: 'Carrera',
    badgeClass: 'bg-[#EDF1F8] text-[#2D4270] border-[#CDD7EB]',
    dotClass: 'bg-[#3B5387]',
  },
  finanzas: {
    label: 'Finanzas',
    badgeClass: 'bg-[#F8F2E4] text-[#7A5714] border-[#E8D9B5]',
    dotClass: 'bg-[#A6791F]',
  },
  creatividad: {
    label: 'Creatividad',
    badgeClass: 'bg-[#F8ECE8] text-[#873F27] border-[#E8CFC6]',
    dotClass: 'bg-[#B85D3B]',
  },
  relaciones: {
    label: 'Relaciones',
    badgeClass: 'bg-[#F4EDF5] text-[#663A6F] border-[#E0CEE3]',
    dotClass: 'bg-[#824D8D]',
  },
  personal: {
    label: 'Personal',
    badgeClass: 'bg-[#EFEDE8] text-[#4C473E] border-[#DAD4C8]',
    dotClass: 'bg-[#6B665B]',
  },
  tecnologia: {
    label: 'Tecnología',
    badgeClass: 'bg-[#E9F2F3] text-[#1F565E] border-[#C6DCE0]',
    dotClass: 'bg-[#2B6F79]',
  },
};

export const PRIORITY_META: Record<
  Priority,
  { label: string; className: string }
> = {
  alta: {
    label: 'Alta',
    className: 'bg-[#F8ECEC] text-[#8F3030] border-[#E7C9C9]',
  },
  media: {
    label: 'Media',
    className: 'bg-[#F8F2E4] text-[#7A5714] border-[#E8D9B5]',
  },
  baja: {
    label: 'Baja',
    className: 'bg-[#F1EFEA] text-[#5C574D] border-[#DDD8CE]',
  },
};

export const ACCENT_COLORS: Record<
  AccentColor,
  { label: string; solid: string; soft: string; bar: string; ring: string }
> = {
  spruce: {
    label: 'Bosque',
    solid: '#1E4D40',
    soft: '#E8F0ED',
    bar: 'bg-[#1E4D40]',
    ring: 'ring-[#1E4D40]',
  },
  terracotta: {
    label: 'Terracota',
    solid: '#B85D3B',
    soft: '#F8ECE8',
    bar: 'bg-[#B85D3B]',
    ring: 'ring-[#B85D3B]',
  },
  cobalt: {
    label: 'Índigo',
    solid: '#3B5387',
    soft: '#EDF1F8',
    bar: 'bg-[#3B5387]',
    ring: 'ring-[#3B5387]',
  },
  amber: {
    label: 'Ámbar',
    solid: '#A6791F',
    soft: '#F8F2E4',
    bar: 'bg-[#A6791F]',
    ring: 'ring-[#A6791F]',
  },
  plum: {
    label: 'Ciruela',
    solid: '#7A4A73',
    soft: '#F4ECF2',
    bar: 'bg-[#7A4A73]',
    ring: 'ring-[#7A4A73]',
  },
  slate: {
    label: 'Pizarra',
    solid: '#4A5560',
    soft: '#ECEFF1',
    bar: 'bg-[#4A5560]',
    ring: 'ring-[#4A5560]',
  },
};

export const COMMITMENT_STATUS_META: Record<
  CommitmentStatus,
  { label: string; badgeClass: string }
> = {
  en_curso: {
    label: 'En curso',
    badgeClass: 'bg-[#E8F0ED] text-[#1E4D40] border-[#C5D8D1]',
  },
  completado: {
    label: 'Completado',
    badgeClass: 'bg-[#EAF3EE] text-[#245A3E] border-[#CBE1D4]',
  },
  pausado: {
    label: 'Pausado',
    badgeClass: 'bg-[#F1EFEA] text-[#5C574D] border-[#DDD8CE]',
  },
};

export const INTEREST_STATUS_META: Record<
  InterestStatus,
  { label: string; shortLabel: string; description: string; badgeClass: string; headerAccent: string }
> = {
  en_lista: {
    label: 'En lista',
    shortLabel: 'En lista',
    description: 'Ideas pendientes por explorar',
    badgeClass: 'bg-[#F1EFEA] text-[#575248] border-[#DBD6CB]',
    headerAccent: 'bg-[#8A8478]',
  },
  explorando: {
    label: 'Explorando',
    shortLabel: 'Explorando',
    description: 'Aprendiendo activamente',
    badgeClass: 'bg-[#EDF1F8] text-[#2D4270] border-[#CDD7EB]',
    headerAccent: 'bg-[#3B5387]',
  },
  pausado: {
    label: 'Pausado',
    shortLabel: 'Pausado',
    description: 'Guardado para retomar luego',
    badgeClass: 'bg-[#F8F2E4] text-[#7A5714] border-[#E8D9B5]',
    headerAccent: 'bg-[#A6791F]',
  },
  dominado: {
    label: 'Integrado',
    shortLabel: 'Integrado',
    description: 'Completado o dominado',
    badgeClass: 'bg-[#EAF3EE] text-[#245A3E] border-[#CBE1D4]',
    headerAccent: 'bg-[#2F6F4E]',
  },
};

export const INTEREST_FORMAT_META: Record<
  InterestFormat,
  { label: string }
> = {
  curso: { label: 'Curso' },
  libro: { label: 'Libro' },
  habilidad: { label: 'Habilidad' },
  proyecto: { label: 'Proyecto' },
  tema: { label: 'Tema' },
  otro: { label: 'Otro' },
};

export const AVAILABLE_YEARS = [2026, 2027, 2028];
export const CATEGORY_OPTIONS = Object.keys(CATEGORY_META) as Category[];
export const ACCENT_OPTIONS = Object.keys(ACCENT_COLORS) as AccentColor[];
export const INTEREST_STATUS_ORDER: InterestStatus[] = [
  'en_lista',
  'explorando',
  'pausado',
  'dominado',
];
export const INTEREST_FORMAT_OPTIONS = Object.keys(INTEREST_FORMAT_META) as InterestFormat[];
