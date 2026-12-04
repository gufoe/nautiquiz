<template>
  <q-page view="lHh Lpr lFf" class="column col q-pa-md quiz-page" style="gap: 16px">
    <div class="quiz-head">
      <div class="row items-center no-wrap">
        <q-btn
          flat
          dense
          no-caps
          class="nq-back"
          icon="arrow_back"
          label="Indietro"
          :disable="current_quiz_index === 0"
          @click="goToPreviousQuestion"
        />
        <q-space />
        <span v-if="quiz_total" class="quiz-head__pos">
          Domanda {{ question_pos }} di {{ quiz_total }}
        </span>
      </div>
      <q-linear-progress
        rounded
        size="6px"
        class="quiz-head__bar"
        :class="{ 'is-over': current_errors.length > max_errors }"
        :value="percent"
      />
      <div class="quiz-head__facts">
        <span>{{ answered_count }} risposte</span>
        <span v-if="is_reviewing_previous">Rilettura</span>
        <span :class="{ 'text-negative': current_errors.length > max_errors }">
          {{ current_errors.length }} errori · max {{ max_errors }}
        </span>
      </div>
    </div>

    <div
      v-if="!current_quiz"
      class="column col items-center justify-center text-center text-grey-7"
      style="gap: 12px"
    >
      <q-icon name="search_off" size="48px" />
      <div>Nessuna domanda per questo argomento in questa modalità.</div>
      <q-btn
        flat
        no-caps
        color="primary"
        label="Scegli un altro argomento"
        @click="returnHome"
      />
    </div>
    <div
      v-else
      class="column col"
      style="gap: 10px"
      :key="current_quiz.id"
      @click="onAnsweredContentClick"
    >
      <img
        v-if="current_quiz.image"
        :src="`${current_quiz.image}`"
        class="self-center"
        style="
          max-width: 80%;
          height: 140px;
          object-fit: scale-down;
          border-radius: var(--nq-radius);
        "
      />
      <div
        v-if="current_topic"
        class="topic-crumb row items-center no-wrap q-mt-sm"
        :title="current_topic.topic.label"
      >
        <span class="topic-pill" :style="topicPillStyle">
          <q-icon :name="current_topic.topic.icon" size="14px" />
          {{ current_topic.topic.short }}
        </span>
        <span v-if="current_topic.subtopic" class="topic-sub ellipsis">
          {{ current_topic.subtopic.label }}
        </span>
        <q-space />
        <span class="topic-code">{{ current_topic.code }}</span>
      </div>
      <div
        class="q-mb-xs row no-wrap cursor-pointer"
        :class="current_topic ? 'q-mt-xs' : 'q-mt-md'"
        data-quiz-no-advance
        style="gap: 8px; position: relative; z-index: 10"
        @click="quiz.favs.toggle(current_quiz.id)"
      >
        <q-icon
          name="star"
          class="quiz-star"
          :class="{ 'is-on': quiz.favs.includes(current_quiz.id) }"
          size="22px"
          title="Aggiungi ai preferiti"
        />
        <div class="quiz-question" v-text="current_quiz.question" />
      </div>
      <div v-if="'choiches' in current_quiz" class="quiz-options">
        <button
          v-for="(c, c_i) in current_quiz.choiches"
          :key="[current_quiz.id, c_i].join('x')"
          type="button"
          class="quiz-option"
          :class="optionState(c_i)"
          @click="onMcqClick(c_i, $event)"
        >
          <span class="quiz-option__letter">
            <q-icon
              v-if="optionState(c_i) === 'is-correct'"
              name="check"
              size="16px"
            />
            <q-icon
              v-else-if="optionState(c_i) === 'is-wrong'"
              name="close"
              size="16px"
            />
            <template v-else>{{ 'abcd'[c_i] }}</template>
          </span>
          <span class="quiz-option__text">{{ c }}</span>
        </button>
      </div>
      <div
        v-else-if="current_quiz.solution && !show_answer && !is_answered"
        class="quiz-options"
      >
        <button
          type="button"
          class="quiz-option quiz-option--center"
          @click.stop="show_answer = true"
        >
          <q-icon name="o_lightbulb" size="20px" />
          Ho fatto! Mostra la soluzione
        </button>
      </div>
      <div v-else class="quiz-options quiz-options--two">
        <button
          type="button"
          class="quiz-option quiz-option--center"
          :class="optionState(0)"
          @click="onTrueFalseClick(0, $event)"
        >
          <q-icon name="close" size="20px" />
          {{ current_quiz.solution ? 'Altro' : 'Falso' }}
        </button>
        <button
          type="button"
          class="quiz-option quiz-option--center"
          :class="optionState(1)"
          @click="onTrueFalseClick(1, $event)"
        >
          <q-icon name="done" size="20px" />
          {{ current_quiz.solution ?? 'Vero' }}
        </button>
      </div>

      <div v-if="is_answered" class="quiz-after">
        <div class="row items-center no-wrap" style="gap: 8px">
          <q-icon name="touch_app" size="18px" class="nq-muted" />
          <span class="nq-muted col">
            <template v-if="is_reviewing_previous">
              Tocca per la domanda {{ next_question_pos }} di {{ quiz_total }}
            </template>
            <template v-else>Tocca ovunque per continuare</template>
          </span>
          <button
            type="button"
            class="quiz-report"
            :class="{ 'is-on': quiz.issues.includes(current_quiz.id) }"
            data-quiz-no-advance
            @click.stop="quiz.issues.toggle(current_quiz.id)"
          >
            <q-icon name="flag" size="16px" />
            {{ quiz.issues.includes(current_quiz.id) ? 'Segnalata' : 'Segnala' }}
          </button>
        </div>
        <div
          v-if="current_quiz.description"
          class="nq-card quiz-explain"
          v-text="current_quiz.description"
        />
      </div>
    </div>

    <LeaderboardDialog
      v-model="show_leaderboard"
      :leaderboards="leaderboards"
      :session="session_summary"
      :notice="leaderboard_notice"
      @closed="returnHome"
    />
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import LeaderboardDialog from '@/components/LeaderboardDialog.vue';
import { matchesTopic, readTopicFilter, topicQuery } from '@/lib/topics';
import { fetchLeaderboards, type LeaderboardsResponse } from '@/api/leaderboards';
import { ApiError } from '@/api/client';
import { token } from '@/auth/state';
import { syncDataNow } from '@/auth/sync';
import { getQuestionTopic, isAnswerCorrect } from '@nautiquiz/quiz-catalog';
import { fetchQuizProgress, type QuizKind } from '@/api/quizProgress';
import { enqueueQuizAttempt } from '@/lib/quizAttemptQueue';
import { getQuiz, QuizBase, QuizMode, shuffle } from '@/utils';

const route = useRoute();
const router = useRouter();
const quizKind = route.params.mode as QuizKind;
const $q = useQuasar();
const quiz = getQuiz(quizKind);
const quiz_history = ref<Record<number, number>>(
  quiz.getQuizHistory() as Record<number, number>,
);

const selected_mode: QuizMode =
  route.query.mode === 'missing' ||
  route.query.mode === 'mistakes' ||
  route.query.mode === 'favs' ||
  route.query.mode === 'issues'
    ? route.query.mode
    : 'all';

/** Fixed for the whole session: chosen on the mode selector before starting. */
const filter = readTopicFilter(quizKind, route.query);

const available_quizzes = ref<QuizBase[]>([]);
function rebuildAvailableQuizzes() {
  const rows = quiz
    .getQuizzes(selected_mode, quiz_history.value as Record<number, number>)
    .filter((q) => matchesTopic(quizKind, q.id, filter));
  shuffle(rows as QuizBase[]);
  available_quizzes.value = rows.slice(0, 20);
}
rebuildAvailableQuizzes();

onMounted(async () => {
  if (!token.value) return;
  try {
    const remote = await fetchQuizProgress(token.value, quizKind);
    quiz_history.value = remote.history as Record<number, number>;
    rebuildAvailableQuizzes();
  } catch {
    /* Keep local fallback for temporary API errors/offline usage. */
  }
});

const current_quiz_index = ref(0);
/** Highest index reached moving forward in this session (used to detect “review” mode). */
const furthest_quiz_index = ref(0);
watch(
  current_quiz_index,
  (n) => {
    furthest_quiz_index.value = Math.max(furthest_quiz_index.value, n);
  },
  { immediate: true },
);
const quiz_total = computed(() => available_quizzes.value.length);
const question_pos = computed(() => current_quiz_index.value + 1);
const is_reviewing_previous = computed(
  () => current_quiz_index.value < furthest_quiz_index.value,
);
const next_question_pos = computed(() =>
  Math.min(current_quiz_index.value + 2, quiz_total.value),
);
const current_quiz = computed(() => available_quizzes.value[current_quiz_index.value]);
/** Official topic, subtopic and code shown above the question. */
const current_topic = computed(() =>
  current_quiz.value ? getQuestionTopic(quizKind, current_quiz.value.id) : undefined,
);
/** Topic accent: coloured text on a faint tint of the same colour (hex + alpha). */
const topicPillStyle = computed(() => {
  const t = current_topic.value?.topic;
  if (!t) return {};
  const c = $q.dark.isActive ? t.colorDark : t.color;
  return { color: c, backgroundColor: `${c}${$q.dark.isActive ? '29' : '14'}` };
});
const show_answer = ref(false);
const session_answers = ref<Record<number, number>>({});
const show_leaderboard = ref(false);
const leaderboard_notice = ref<string | null>(null);
const leaderboards = ref<LeaderboardsResponse>({
  weekly: { scope: 'weekly', weekStartsAt: null, rows: [] },
  global: { scope: 'global', weekStartsAt: null, rows: [] },
});
const session_submitted = ref(false);

watch(current_quiz, () => {
  show_answer.value = false;
});

const is_answered = computed(
  () => !!current_quiz.value && current_quiz.value.id in session_answers.value,
);
const current_answer = computed(
  () => (current_quiz.value ? session_answers.value[current_quiz.value.id] : undefined),
);

const answered_count = computed(() => Object.keys(session_answers.value).length);
const correct_count = computed(
  () =>
    available_quizzes.value.filter((x) =>
      isAnswerCorrect(quizKind, x.id, session_answers.value[x.id]),
    ).length,
);

/** Bar length = which question slot you are on (1…M), not how many are answered. */
const percent = computed(() =>
  quiz_total.value > 0 ? question_pos.value / quiz_total.value : 0,
);
const max_errors = 4;
const current_errors = computed(() => {
  return available_quizzes.value.filter(
    (x) =>
      x.id in session_answers.value &&
      !isAnswerCorrect(quizKind, x.id, session_answers.value[x.id]),
  );
});

const session_summary = computed(() => ({
  answered: answered_count.value,
  correct: correct_count.value,
  score: answered_count.value + correct_count.value,
}));

function selectAnswer(answer: number) {
  if (current_quiz.value.id in session_answers.value) return;
  session_answers.value[current_quiz.value.id] = answer;
  quiz_history.value[current_quiz.value.id] = answer;
  quiz.setQuizHistory(quiz_history.value as never);
  enqueueQuizAttempt({
    quizKind,
    questionId: current_quiz.value.id,
    selectedAnswer: answer,
    isCorrect: isAnswerCorrect(quizKind, current_quiz.value.id, answer),
    answeredAt: Date.now(),
  });
}

/** Stop bubble only when this click records an answer, so the same event does not advance. */
function onMcqClick(c_i: number, ev: Event) {
  if (current_quiz.value.id in session_answers.value) return;
  ev.stopPropagation();
  selectAnswer(c_i);
}

function onTrueFalseClick(answer: number, ev: Event) {
  if (current_quiz.value.id in session_answers.value) return;
  ev.stopPropagation();
  selectAnswer(answer);
}

function goToPreviousQuestion() {
  if (current_quiz_index.value > 0) {
    current_quiz_index.value--;
  }
}

function onAnsweredContentClick(ev: MouseEvent) {
  if (!is_answered.value) return;
  const t = ev.target;
  if (t instanceof Element && t.closest('[data-quiz-no-advance]')) return;
  advanceOrFinish();
}

/** Card state of an answer option once the question is answered. */
function optionState(c_i: number) {
  const c = optionColor(c_i);
  if (c === 'green') return 'is-correct';
  if (c === 'red') return 'is-wrong';
  return is_answered.value ? 'is-dim' : '';
}
function optionColor(c_i: number) {
  if (!is_answered.value) return;
  if (isAnswerCorrect(quizKind, current_quiz.value.id, c_i)) return 'green';
  if (c_i == current_answer.value) return 'red';
}

async function finishSession() {
  if (session_submitted.value) return;
  session_submitted.value = true;
  leaderboard_notice.value = null;

  if (!token.value) {
    leaderboard_notice.value = 'Accedi per salvare il risultato nella classifica globale.';
    show_leaderboard.value = true;
    return;
  }

  try {
    await syncDataNow();
    leaderboards.value = await fetchLeaderboards(token.value);
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) {
      leaderboard_notice.value =
        'Imposta un nome utente dal menu account per salvare il risultato in classifica.';
    } else {
      leaderboard_notice.value =
        error instanceof Error
          ? error.message
          : 'Classifica non disponibile al momento.';
    }
  } finally {
    show_leaderboard.value = true;
  }
}

function advanceOrFinish() {
  if (current_quiz_index.value + 1 < available_quizzes.value.length) {
    current_quiz_index.value++;
  } else {
    void finishSession();
  }
}

function returnHome() {
  router.replace({
    name: 'quiz-home',
    params: route.params,
    query: topicQuery(filter),
  });
}
</script>

<style scoped>
.quiz-page {
  max-width: 560px;
  margin: 0 auto;
}
.quiz-head {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.quiz-head .nq-back {
  margin: -4px 0 -4px -6px;
}
.quiz-head__pos {
  font-size: 13px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.quiz-head__bar {
  color: var(--nq-ink);
}
.quiz-head__bar.is-over {
  color: #dc2626;
}
.quiz-head__facts {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--nq-muted);
}
.quiz-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.quiz-options--two {
  display: grid;
  grid-template-columns: 1fr 1fr;
}
.quiz-option {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--nq-border);
  border-radius: var(--nq-radius);
  background: transparent;
  color: var(--nq-text);
  font: inherit;
  font-size: 15px;
  line-height: 1.4;
  text-align: left;
  cursor: pointer;
  transition:
    background-color 0.15s,
    border-color 0.15s,
    opacity 0.15s;
}
.quiz-option:hover {
  background-color: var(--nq-hover);
}
.quiz-option--center {
  justify-content: center;
  font-weight: 600;
}
.quiz-option__letter {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border: 1px solid var(--nq-border);
  border-radius: 50%;
  font-size: 12px;
  font-weight: 700;
  color: var(--nq-muted);
}
.quiz-option__text {
  flex: 1;
}
.quiz-option.is-correct {
  border-color: #04785799;
  background: #04785714;
  color: #047857;
}
.quiz-option.is-wrong {
  border-color: #b91c1c99;
  background: #b91c1c12;
  color: #b91c1c;
}
.body--dark .quiz-option.is-correct {
  color: #6ee7b7;
  border-color: #6ee7b799;
  background: #6ee7b71f;
}
.body--dark .quiz-option.is-wrong {
  color: #fca5a5;
  border-color: #fca5a599;
  background: #fca5a51f;
}
.quiz-option.is-correct .quiz-option__letter,
.quiz-option.is-wrong .quiz-option__letter {
  border-color: currentColor;
  color: inherit;
}
.quiz-option.is-dim {
  opacity: 0.5;
}
.quiz-after {
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 13px;
}
.quiz-report {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border: 1px solid var(--nq-border);
  border-radius: 999px;
  background: transparent;
  color: var(--nq-muted);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.quiz-report.is-on {
  border-color: #b91c1c66;
  color: #b91c1c;
}
.body--dark .quiz-report.is-on {
  color: #fca5a5;
}
.quiz-question {
  font-size: 17px;
  font-weight: 600;
  line-height: 1.45;
  white-space: pre-line;
}
.quiz-star {
  flex: none;
  margin-top: 2px;
  color: var(--nq-faint);
}
.quiz-star.is-on {
  color: #f59e0b;
}
.quiz-explain {
  font-size: 14px;
  line-height: 1.5;
  white-space: pre-line;
}
.topic-crumb {
  gap: 8px;
  min-height: 24px;
  font-size: 12px;
  line-height: 1.3;
}
.topic-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  padding: 2px 10px 2px 7px;
  border-radius: 999px;
  font-weight: 600;
  letter-spacing: 0.01em;
  white-space: nowrap;
}
.topic-sub {
  min-width: 0;
  color: rgba(0, 0, 0, 0.58);
}
.topic-code {
  flex-shrink: 0;
  color: rgba(0, 0, 0, 0.38);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.body--dark .topic-sub {
  color: rgba(255, 255, 255, 0.62);
}
.body--dark .topic-code {
  color: rgba(255, 255, 255, 0.38);
}
</style>
