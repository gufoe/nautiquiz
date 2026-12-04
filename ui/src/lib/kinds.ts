/** Display info for each quiz kind, shared by the home page and the mode selector. */
import type { QuizKind } from '@nautiquiz/quiz-catalog';

export interface KindInfo {
  kind: QuizKind;
  label: string;
  /** What one item is called, for counts ("1472 domande"). */
  unit: string;
  icon: string;
  color: string;
  colorDark: string;
}

export const KIND_INFO: Record<QuizKind, KindInfo> = {
  base: {
    kind: 'base',
    label: 'Quizzone',
    unit: 'domande',
    icon: 'directions_boat',
    color: '#1d4ed8',
    colorDark: '#93c5fd',
  },
  vela: {
    kind: 'vela',
    label: 'Quizzone a vela',
    unit: 'domande',
    icon: 'sailing',
    color: '#0e7490',
    colorDark: '#67e8f9',
  },
  '5d': {
    kind: '5d',
    label: 'Carteggio 5D',
    unit: 'esercizi',
    icon: 'map',
    color: '#047857',
    colorDark: '#6ee7b7',
  },
  '42d': {
    kind: '42d',
    label: 'Carteggio 42D',
    unit: 'esercizi',
    icon: 'explore',
    color: '#6d28d9',
    colorDark: '#c4b5fd',
  },
};
