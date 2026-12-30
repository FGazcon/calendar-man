export type NavSection = 'overview' | 'commitments' | 'interests' | 'habits';

export type Category =
  | 'salud'
  | 'carrera'
  | 'finanzas'
  | 'creatividad'
  | 'relaciones'
  | 'personal'
  | 'tecnologia';

export type Priority = 'alta' | 'media' | 'baja';

export type AccentColor = 'spruce' | 'terracotta' | 'cobalt' | 'amber' | 'plum' | 'slate';

export type CommitmentStatus = 'en_curso' | 'completado' | 'pausado';

export interface ResourceLink {
  id: string;
  label: string;
  url: string;
}

export interface SubGoal {
  id: string;
  title: string;
  completed: boolean;
  completedAt?: string;
  dueDate?: string;
  order: number;
}

export interface Commitment {
  id: string;
  title: string;
  description: string;
  why?: string;
  category: Category;
  priority: Priority;
  status: CommitmentStatus;
  year: number;
  targetDate?: string;
  subGoals: SubGoal[];
  links?: ResourceLink[];
  color: AccentColor;
  createdAt: string;
  updatedAt: string;
}

export type InterestStatus = 'en_lista' | 'explorando' | 'pausado' | 'dominado';

export type InterestFormat =
  | 'curso'
  | 'libro'
  | 'habilidad'
  | 'proyecto'
  | 'tema'
  | 'otro';

export interface Interest {
  id: string;
  title: string;
  description: string;
  format: InterestFormat;
  category: Category;
  status: InterestStatus;
  curiosity: 1 | 2 | 3;
  resourceUrl?: string;
  links?: ResourceLink[];
  notes?: string;
  /** Espacio pensado para futuras noticias, novedades o recordatorios vinculados al interés. */
  reminder?: string;
  tags: string[];
  year?: number;
  createdAt: string;
  updatedAt: string;
}

export type HabitType = 'bueno' | 'malo';

/**
 * Para hábitos buenos: 'cumplido' = realizado ese día.
 * Para hábitos malos:  'cumplido' = evitado / día limpio; 'recaida' = recaída registrada.
 */
export type HabitLogStatus = 'cumplido' | 'recaida';

export interface Habit {
  id: string;
  title: string;
  description?: string;
  type: HabitType;
  category: Category;
  targetPerWeek: number;
  cue?: string;
  year: number;
  logs: Record<string, HabitLogStatus>;
  createdAt: string;
  updatedAt: string;
}

export interface AppData {
  activeYear: number;
  commitments: Commitment[];
  interests: Interest[];
  habits: Habit[];
}

export type ToastTone = 'success' | 'info' | 'warning';

export interface ToastMessage {
  id: string;
  text: string;
  tone: ToastTone;
}
