/**
 * Official MIT topics (DD 131/2022) for every quiz question, with short labels
 * and icons for the UI. The id → topic map is generated from the ministry PDF:
 * run `bun run catalog:topics` from the repo root when the official list changes.
 */
import generated from './topics.generated.json';
import type { QuizKind } from './index';

export interface Subtopic {
  key: string;
  label: string;
}

export interface Topic {
  key: string;
  /** Official name, as written in the ministry list. */
  label: string;
  /** Short name for chips and breadcrumbs. */
  short: string;
  /** Material icon name. */
  icon: string;
  /** Accent colour on a light background (hex). */
  color: string;
  /** Accent colour on a dark background (hex). */
  colorDark: string;
  subtopics: Subtopic[];
}

export interface QuestionTopic {
  topic: Topic;
  subtopic?: Subtopic;
  /** Official progressive code, e.g. `1.5.1-23`. */
  code: string;
}

const sub = (key: string, label: string): Subtopic => ({ key, label });

const BASE_TOPICS: Topic[] = [
  {
    key: 'scafo',
    label: 'Teoria dello scafo',
    short: 'Scafo',
    icon: 'directions_boat',
    color: '#475569',
    colorDark: '#cbd5e1',
    subtopics: [
      sub('nomenclatura', 'Nomenclatura dello scafo'),
      sub('elica-timone', 'Elica, timone e stabilità'),
    ],
  },
  {
    key: 'motori',
    label: 'Motori',
    short: 'Motori',
    icon: 'settings',
    color: '#b45309',
    colorDark: '#fcd34d',
    subtopics: [
      sub('propulsione', 'Sistemi di propulsione'),
      sub('avarie', 'Irregolarità e piccole avarie'),
      sub('autonomia', "Calcolo dell'autonomia"),
    ],
  },
  {
    key: 'sicurezza',
    label: 'Sicurezza della navigazione',
    short: 'Sicurezza',
    icon: 'health_and_safety',
    color: '#b91c1c',
    colorDark: '#fca5a5',
    subtopics: [
      sub('incendi', 'Incendi ed estintori'),
      sub('alcol', 'Alcol e sostanze'),
      sub('dotazioni', 'Dotazioni e mezzi di salvataggio'),
      sub('visite', 'Visite e certificazioni'),
      sub('sinistri', 'Sinistri marittimi'),
      sub('abbandono', "Abbandono dell'unità"),
      sub('cattivo-tempo', 'Navigazione con tempo cattivo'),
      sub('radio', 'Radio e chiamate di soccorso'),
    ],
  },
  {
    key: 'manovra',
    label: 'Manovra e condotta',
    short: 'Manovra',
    icon: 'anchor',
    color: '#1d4ed8',
    colorDark: '#93c5fd',
    subtopics: [
      sub('porti', 'Ingresso e uscita dai porti'),
      sub('sottocosta', 'Navigazione vicino alla costa'),
      sub('ancoraggio', 'Ancoraggio'),
      sub('ormeggio', 'Ormeggio e disormeggio'),
    ],
  },
  {
    key: 'colreg',
    label: 'COLREG e segnalamento marittimo',
    short: 'COLREG',
    icon: 'emoji_objects',
    color: '#6d28d9',
    colorDark: '#c4b5fd',
    subtopics: [
      sub('fanali', 'Fanali e segnali diurni'),
      sub('abbordi', 'Prevenire gli abbordi'),
      sub('segnalamenti', 'Fari, boe e sistema IALA'),
    ],
  },
  {
    key: 'meteo',
    label: 'Meteorologia',
    short: 'Meteo',
    icon: 'cloud',
    color: '#0e7490',
    colorDark: '#67e8f9',
    subtopics: [
      sub('strumenti-meteo', 'Elementi e strumenti'),
      sub('bollettini', 'Bollettini e previsioni'),
      sub('venti', 'Venti'),
    ],
  },
  {
    key: 'navigazione',
    label: 'Navigazione cartografica ed elettronica',
    short: 'Navigazione',
    icon: 'explore',
    color: '#047857',
    colorDark: '#6ee7b7',
    subtopics: [
      sub('coordinate', 'Coordinate geografiche'),
      sub('carte', 'Carte nautiche e Mercatore'),
      sub('elettronica', 'Navigazione elettronica'),
      sub('bussole', 'Bussole magnetiche'),
      sub('orientamento', 'Orientamento e rosa dei venti'),
      sub('stimata', 'Navigazione stimata'),
      sub('costiera', 'Navigazione costiera'),
      sub('prora-rotta', 'Prora, rotta, scarroccio e deriva'),
      sub('pubblicazioni', 'Pubblicazioni nautiche'),
    ],
  },
  {
    key: 'normativa',
    label: 'Normativa diportistica e ambientale',
    short: 'Normativa',
    icon: 'gavel',
    color: '#be185d',
    colorDark: '#f9a8d4',
    subtopics: [
      sub('leggi', 'Leggi e regolamenti'),
      sub('documenti', 'Documenti'),
      sub('comandante', 'Comandante, conduttore, utilizzatore'),
      sub('commerciale', 'Attività commerciale'),
      sub('ambiente', 'Norme ambientali'),
      sub('pesca', 'Pesca'),
      sub('sci-nautico', 'Sci nautico'),
    ],
  },
];

const VELA_TOPICS: Topic[] = [
  {
    key: 'teoria',
    label: 'Teoria della vela',
    short: 'Teoria',
    icon: 'air',
    color: '#0e7490',
    colorDark: '#67e8f9',
    subtopics: [],
  },
  {
    key: 'attrezzatura',
    label: 'Attrezzatura delle unità a vela',
    short: 'Attrezzatura',
    icon: 'construction',
    color: '#b45309',
    colorDark: '#fcd34d',
    subtopics: [],
  },
  {
    key: 'manovre',
    label: 'Manovre delle unità a vela',
    short: 'Manovre',
    icon: 'sailing',
    color: '#1d4ed8',
    colorDark: '#93c5fd',
    subtopics: [],
  },
];

const CHART_TOPICS: Topic[] = [
  {
    key: 'correnti',
    label: 'Correnti',
    short: 'Correnti',
    icon: 'waves',
    color: '#0e7490',
    colorDark: '#67e8f9',
    subtopics: [],
  },
  {
    key: 'carburante',
    label: 'Carburante',
    short: 'Carburante',
    icon: 'local_gas_station',
    color: '#b45309',
    colorDark: '#fcd34d',
    subtopics: [],
  },
  {
    key: 'costiera',
    label: 'Navigazione costiera',
    short: 'Costiera',
    icon: 'explore',
    color: '#047857',
    colorDark: '#6ee7b7',
    subtopics: [],
  },
  {
    key: 'scarroccio',
    label: 'Scarroccio',
    short: 'Scarroccio',
    icon: 'air',
    color: '#6d28d9',
    colorDark: '#c4b5fd',
    subtopics: [],
  },
];

export const TOPICS: Record<QuizKind, Topic[]> = {
  base: BASE_TOPICS,
  vela: VELA_TOPICS,
  '5d': CHART_TOPICS,
  '42d': CHART_TOPICS,
};

type GeneratedRow = [topic: string, subtopic: string | null, code: string];
const DATA = generated as unknown as Record<
  QuizKind,
  Record<string, GeneratedRow>
>;

/** Topic, subtopic and official code of one question; undefined if unknown. */
export function getQuestionTopic(
  kind: QuizKind,
  questionId: number,
): QuestionTopic | undefined {
  const row = DATA[kind]?.[String(questionId)];
  if (!row) return undefined;
  const [topicKey, subtopicKey, code] = row;
  const topic = TOPICS[kind].find((t) => t.key === topicKey);
  if (!topic) return undefined;
  const subtopic = subtopicKey
    ? topic.subtopics.find((s) => s.key === subtopicKey)
    : undefined;
  return { topic, subtopic, code };
}
