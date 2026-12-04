/**
 * One-time local fix: until December 2026 the "Carteggio 42D" section served the
 * 5D questions, so everything stored under 42d (answers, favourites, reports and
 * queued attempts) refers to 5D question ids. Move it to 5d before the quiz
 * objects read localStorage. The server runs the same move in migration 0010.
 */
const DONE_KEY = 'nautiquiz-migrated-42d-to-5d-v1';
const QUEUE_KEY = 'nautiquiz-quiz-attempt-queue-v1';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function mergeIdList(from: string, to: string) {
  const moved = read<unknown>(from, []);
  if (Array.isArray(moved) && moved.length) {
    const target = read<unknown>(to, []);
    const merged = new Set([
      ...(Array.isArray(target) ? target : []),
      ...moved,
    ]);
    localStorage.setItem(to, JSON.stringify([...merged]));
  }
  localStorage.removeItem(from);
}

export function migrate42dTo5d() {
  if (typeof localStorage === 'undefined' || localStorage.getItem(DONE_KEY))
    return;
  // Answers: an existing 5d answer for the same question wins.
  const history = read<Record<string, number>>('42d-history', {});
  if (Object.keys(history).length) {
    const target = read<Record<string, number>>('5d-history', {});
    localStorage.setItem(
      '5d-history',
      JSON.stringify({ ...history, ...target }),
    );
  }
  localStorage.removeItem('42d-history');
  mergeIdList('42d-quiz-favs', '5d-quiz-favs');
  mergeIdList('42d-quiz-issues', '5d-quiz-issues');
  // Attempts recorded offline and not yet sent.
  const queue = read<{ quizKind?: string }[]>(QUEUE_KEY, []);
  if (Array.isArray(queue) && queue.some((e) => e?.quizKind === '42d')) {
    localStorage.setItem(
      QUEUE_KEY,
      JSON.stringify(
        queue.map((e) =>
          e?.quizKind === '42d' ? { ...e, quizKind: '5d' } : e,
        ),
      ),
    );
  }
  localStorage.setItem(DONE_KEY, '1');
}
