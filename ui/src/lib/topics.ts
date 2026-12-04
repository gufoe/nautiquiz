/**
 * Topic filter shared by the mode selector and the quiz page.
 * The filter lives in the route query (`topic`, `sub`) so it survives navigation
 * between the two pages and can be bookmarked.
 */
import type { LocationQuery } from 'vue-router';
import {
  TOPICS,
  getQuestionTopic,
  type QuizKind,
  type Topic,
} from '@nautiquiz/quiz-catalog';

export interface TopicFilter {
  topic: Topic | null;
  subtopic: string | null;
}

/** Reads and validates `topic` / `sub` from the route query. */
export function readTopicFilter(kind: QuizKind, query: LocationQuery): TopicFilter {
  const topic = TOPICS[kind].find((t) => t.key === query.topic) ?? null;
  const subtopic =
    topic && topic.subtopics.some((s) => s.key === query.sub)
      ? (query.sub as string)
      : null;
  return { topic, subtopic };
}

/** Query params for a filter (empty when no filter is active). */
export function topicQuery(f: TopicFilter): Record<string, string> {
  if (!f.topic) return {};
  return f.subtopic ? { topic: f.topic.key, sub: f.subtopic } : { topic: f.topic.key };
}

export function matchesTopic(kind: QuizKind, questionId: number, f: TopicFilter): boolean {
  if (!f.topic) return true;
  const t = getQuestionTopic(kind, questionId);
  if (!t || t.topic.key !== f.topic.key) return false;
  return !f.subtopic || t.subtopic?.key === f.subtopic;
}

/** Question counts keyed by `topic` and `topic/subtopic`. */
export function countByTopic(kind: QuizKind, ids: number[]): Map<string, number> {
  const counts = new Map<string, number>();
  const bump = (k: string) => counts.set(k, (counts.get(k) ?? 0) + 1);
  for (const id of ids) {
    const t = getQuestionTopic(kind, id);
    if (!t) continue;
    bump(t.topic.key);
    if (t.subtopic) bump(`${t.topic.key}/${t.subtopic.key}`);
  }
  return counts;
}

/** Topic accent: coloured text on a faint tint of the same colour (hex + alpha). */
export function topicAccent(t: Topic, dark: boolean) {
  const c = dark ? t.colorDark : t.color;
  return { color: c, tint: `${c}${dark ? '29' : '14'}`, border: `${c}${dark ? '66' : '4d'}` };
}
