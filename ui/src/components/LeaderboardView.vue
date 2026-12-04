<template>
  <div class="leaderboard" :class="{ 'leaderboard--dialog': showCloseHeader }">
    <div v-if="showCloseHeader" class="row items-center no-wrap">
      <div class="nq-title">Classifica</div>
      <q-space />
      <q-btn flat round dense icon="close" @click="emit('close')" />
    </div>

    <div class="leaderboard__stats">
      <div v-if="session" class="nq-card">
        <div class="leaderboard__label">Questa sessione</div>
        <div class="leaderboard__big">
          {{ session.correct
          }}<span class="nq-muted">/{{ session.answered }}</span>
        </div>
        <div class="leaderboard__label">
          corrette · punteggio {{ session.score }}
        </div>
      </div>
      <div class="nq-card">
        <div class="leaderboard__label">La tua posizione</div>
        <div class="leaderboard__big">#{{ currentRank ?? '–' }}</div>
        <div class="leaderboard__label">{{ positionSummary }}</div>
      </div>
    </div>

    <div v-if="notice" class="nq-notice nq-notice--warning">
      <q-icon name="info" size="20px" />
      {{ notice }}
    </div>

    <div class="nq-segmented">
      <button
        type="button"
        :class="{ 'is-active': tab === 'weekly' }"
        @click="tab = 'weekly'"
      >
        Settimanale
      </button>
      <button
        type="button"
        :class="{ 'is-active': tab === 'global' }"
        @click="tab = 'global'"
      >
        Di sempre
      </button>
    </div>
    <div class="nq-subtitle leaderboard__hint">
      <template v-if="tab === 'weekly'">
        Quiz completati questa settimana (si azzera ogni lunedì).
      </template>
      <template v-else
        >Quiz completati da sempre: ogni sessione conta 1.</template
      >
    </div>

    <div v-if="rows.length" class="nq-card nq-card--list leaderboard__list">
      <div
        v-for="row in rows"
        :key="`${tab}-${row.rank}-${row.username}-${row.quizCount}`"
        class="nq-rank"
        :class="{ 'is-self': row.isCurrentUser }"
      >
        <span class="nq-rank__rank" :class="`is-${row.rank}`">{{
          row.rank
        }}</span>
        <span class="nq-rank__user ellipsis">{{ row.username ?? '—' }}</span>
        <span class="nq-rank__meta">{{ row.quizCount }} quiz</span>
        <span
          class="nq-rank__pct"
          :class="leaderboardCorrectPercentClass(row.accuracy)"
          title="Percentuale di risposte corrette"
        >
          {{ leaderboardCorrectPercent(row.accuracy) }}%
        </span>
      </div>
    </div>
    <div v-else class="nq-notice">
      <q-icon name="emoji_events" size="20px" />
      Nessun risultato ancora.
    </div>

    <q-btn
      v-if="showFooterDismiss"
      unelevated
      color="primary"
      label="Continua"
      @click="emit('close')"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import type { LeaderboardsResponse } from '@/api/leaderboards';
import {
  leaderboardCorrectPercent,
  leaderboardCorrectPercentClass,
} from '@/lib/leaderboardUi';

const props = withDefaults(
  defineProps<{
    leaderboards: LeaderboardsResponse;
    session?: { answered: number; correct: number; score: number } | null;
    notice?: string | null;
    showCloseHeader?: boolean;
    showFooterDismiss?: boolean;
  }>(),
  {
    session: null,
    notice: null,
    showCloseHeader: true,
    showFooterDismiss: true,
  },
);

const emit = defineEmits<{
  (event: 'close'): void;
}>();

const tab = ref<'weekly' | 'global'>('weekly');

const rows = computed(() =>
  tab.value === 'weekly'
    ? props.leaderboards.weekly.rows
    : props.leaderboards.global.rows,
);

const currentRank = computed(() => {
  const rows =
    tab.value === 'weekly'
      ? props.leaderboards.weekly.rows
      : props.leaderboards.global.rows;
  return rows.find((entry) => entry.isCurrentUser)?.rank ?? null;
});

const currentQuizCount = computed(() => {
  const rows =
    tab.value === 'weekly'
      ? props.leaderboards.weekly.rows
      : props.leaderboards.global.rows;
  return rows.find((entry) => entry.isCurrentUser)?.quizCount ?? null;
});

const positionSummary = computed(() => {
  const v = currentQuizCount.value ?? 0;
  if (tab.value === 'global') {
    return `${v} quiz completati (totale)`;
  }
  return `${v} quiz questa settimana`;
});
</script>

<style scoped lang="scss">
.leaderboard {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.leaderboard--dialog {
  width: min(92vw, 440px);
  max-height: 88vh;
  overflow-y: auto;
  padding: 16px;
  border-radius: var(--nq-radius);
  background: #fff;
  box-shadow: var(--nq-shadow);
}
.body--dark .leaderboard--dialog {
  background: #1d1d1d;
}
.leaderboard__stats {
  display: grid;
  grid-auto-columns: minmax(0, 1fr);
  grid-auto-flow: column;
  gap: 8px;
}
.leaderboard__label {
  font-size: 12px;
  color: var(--nq-muted);
}
.leaderboard__big {
  margin: 2px 0;
  font-size: 22px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.leaderboard__hint {
  margin: -6px 2px 0;
  font-size: 12px;
}
.leaderboard__list {
  overflow: hidden;
}
</style>
