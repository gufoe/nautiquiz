<template>
  <q-page view="lHh Lpr lFf" class="q-pa-md">
    <div class="nq-page">
      <q-btn
        flat
        dense
        no-caps
        class="nq-back"
        icon="arrow_back"
        label="Home"
        :to="{ name: 'home' }"
      />
      <div>
        <div class="nq-title">{{ info.label }}</div>
        <div class="nq-subtitle">
          {{ quiz.quizzes.length }} {{ info.unit }} ufficiali · scegli un
          argomento o allenati su tutto
        </div>
      </div>
      <TopicChips
        v-model="filter"
        :kind="quizKind"
        :ids="allIds"
        :all-ids="allIds"
      />

      <div class="nq-card progress-card">
        <div class="row items-baseline no-wrap">
          <span class="progress-card__title">Progresso</span>
          <q-spinner v-if="loading" size="14px" class="q-ml-sm" color="grey" />
          <q-space />
          <span class="progress-card__value">
            {{ percent(stats.completed, stats.total) }}
          </span>
        </div>
        <q-linear-progress
          rounded
          size="6px"
          class="q-my-sm progress-card__bar"
          :value="stats.total ? stats.completed / stats.total : 0"
        />
        <div class="progress-card__facts">
          <span>
            <b>{{ stats.completed }}</b> / {{ stats.total }} completate
          </span>
          <span>
            <b>{{ percent(stats.correct, stats.completed) }}</b> corrette
          </span>
          <span>
            <b>{{ stats.completed - stats.correct }}</b> errori
          </span>
        </div>
      </div>

      <div class="nq-section">
        <div class="nq-caption">Quali quiz vuoi svolgere?</div>
        <component
          :is="m.count > 0 ? 'router-link' : 'div'"
          v-for="m in modes"
          :key="m.mode"
          :to="m.count > 0 ? quizLink(m.mode) : undefined"
          class="nq-row"
          :class="{ 'is-disabled': m.count <= 0 }"
        >
          <q-icon
            :name="m.icon"
            size="22px"
            :style="{ color: $q.dark.isActive ? m.colorDark : m.color }"
          />
          <div class="nq-row__body">
            <span class="nq-row__label">{{ m.label }}</span>
            <span class="nq-row__hint">{{ m.hint }}</span>
          </div>
          <span class="nq-row__value">{{ m.count }}</span>
          <q-icon name="chevron_right" size="20px" class="nq-row__chevron" />
        </component>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useQuasar } from 'quasar';
import { token } from '@/auth/state';
import { fetchQuizProgress, type QuizKind } from '@/api/quizProgress';
import { getQuiz, type QuizHistory, type QuizMode } from '@/utils';
import { useRoute, useRouter } from 'vue-router';
import TopicChips from '@/components/TopicChips.vue';
import { KIND_INFO } from '@/lib/kinds';
import {
  matchesTopic,
  readTopicFilter,
  topicQuery,
  type TopicFilter,
} from '@/lib/topics';
const r = useRoute();
const router = useRouter();
const quizKind = r.params.mode as QuizKind;
const $q = useQuasar();
const quiz = getQuiz(quizKind);
const info = KIND_INFO[quizKind];
const loading = ref(false);
const remoteHistory = ref<QuizHistory<number> | null>(null);

onMounted(async () => {
  if (!token.value) return;
  loading.value = true;
  try {
    const data = await fetchQuizProgress(token.value, quizKind);
    remoteHistory.value = data.history as QuizHistory<number>;
  } catch {
    remoteHistory.value = null;
  } finally {
    loading.value = false;
  }
});

/** Topic filter, kept in the route query so it survives going to the quiz and back. */
const filter = computed<TopicFilter>({
  get: () => readTopicFilter(quizKind, r.query),
  set: (f) => void router.replace({ query: topicQuery(f) }),
});
const allIds = quiz.quizzes.map((q) => q.id);

const stats = computed(() =>
  quiz.getQuizStats(remoteHistory.value ?? undefined, (q) =>
    matchesTopic(quizKind, q.id, filter.value),
  ),
);

/** Practice modes, with accent colours from the topic palette. */
const modes = computed(() => {
  const st = stats.value;
  return [
    {
      mode: 'all',
      label: 'Tutti',
      hint: '20 domande a caso',
      icon: 'shuffle',
      count: st.total,
      color: '#1d4ed8',
      colorDark: '#93c5fd',
    },
    {
      mode: 'missing',
      label: 'Mancanti',
      hint: 'Mai risposte',
      icon: 'radio_button_unchecked',
      count: st.total - st.completed,
      color: '#0e7490',
      colorDark: '#67e8f9',
    },
    {
      mode: 'mistakes',
      label: 'Errati',
      hint: 'Da ripassare',
      icon: 'replay',
      count: st.completed - st.correct,
      color: '#b91c1c',
      colorDark: '#fca5a5',
    },
    {
      mode: 'favs',
      label: 'Preferiti',
      hint: 'Le domande con la stella',
      icon: 'star',
      count: st.favs,
      color: '#b45309',
      colorDark: '#fcd34d',
    },
    {
      mode: 'issues',
      label: 'Segnalazioni',
      hint: 'Domande che hai segnalato',
      icon: 'flag',
      count: st.issues,
      color: '#be185d',
      colorDark: '#f9a8d4',
    },
  ] satisfies { mode: QuizMode; [k: string]: unknown }[];
});

function quizLink(mode: QuizMode) {
  return {
    name: 'quiz',
    params: r.params,
    query: { mode, ...topicQuery(filter.value) },
  };
}

/** Percentage as text; a dash when there is nothing to divide by yet. */
function percent(part: number, whole: number): string {
  return whole > 0 ? `${((part / whole) * 100).toFixed(0)}%` : '—';
}
</script>

<style scoped>
.progress-card__title {
  font-size: 13px;
  font-weight: 600;
}
.progress-card__value {
  font-size: 18px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.progress-card__bar {
  color: var(--nq-ink);
}
.progress-card__facts {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  color: var(--nq-muted);
}
.progress-card__facts b {
  color: var(--nq-text);
  font-variant-numeric: tabular-nums;
}
</style>
