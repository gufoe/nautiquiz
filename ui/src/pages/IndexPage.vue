<template>
  <q-page class="q-pa-md column">
    <div class="nq-page home">
      <div class="row items-center no-wrap q-pt-sm" style="gap: 14px">
        <img
          v-if="$q.screen.lt.sm"
          src="/logo.svg"
          alt=""
          width="52"
          height="52"
          class="home-logo"
        />
        <div>
          <div class="nq-title">Patente nautica</div>
          <div class="nq-subtitle">
            Quiz ministeriali ufficiali per la patente nautica
          </div>
        </div>
      </div>

      <div v-for="g in groups" :key="g.title" class="nq-section">
        <div class="nq-caption">{{ g.title }}</div>
        <router-link
          v-for="k in g.kinds"
          :key="k.kind"
          :to="{ name: 'quiz-home', params: { mode: k.kind } }"
          class="nq-row"
        >
          <q-icon
            :name="k.icon"
            size="22px"
            :style="{ color: $q.dark.isActive ? k.colorDark : k.color }"
          />
          <div class="nq-row__body">
            <span class="nq-row__label">{{ k.label }}</span>
            <span class="nq-row__hint">{{ k.total }} {{ k.unit }}</span>
          </div>
          <span v-if="k.completed" class="nq-row__value" title="Completate">
            {{ k.percent }}%
          </span>
          <q-icon name="chevron_right" size="20px" class="nq-row__chevron" />
        </router-link>
      </div>

      <div class="nq-section home__leaderboard">
        <div class="nq-caption">
          Classifica settimanale
          <router-link :to="{ name: 'leaderboards' }">Vedi tutte ›</router-link>
        </div>
        <div v-if="weeklyLoading" class="nq-card flex flex-center">
          <q-spinner color="primary" size="22px" />
        </div>
        <div v-else-if="weeklyError" class="nq-notice">
          <q-icon name="cloud_off" size="20px" />
          Classifica non disponibile al momento.
        </div>
        <div v-else-if="!weeklyTop.rows.length" class="nq-notice">
          <q-icon name="emoji_events" size="20px" />
          Ancora nessun risultato questa settimana: completa un quiz con un nome
          utente per entrare in classifica.
        </div>
        <div v-else class="nq-card nq-card--list">
          <div
            v-for="row in weeklyTop.rows"
            :key="row.rank + row.username"
            class="nq-rank"
          >
            <span class="nq-rank__rank" :class="`is-${row.rank}`">
              {{ row.rank }}
            </span>
            <span class="nq-rank__user ellipsis">{{ row.username }}</span>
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
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useQuasar } from 'quasar';
import { QUIZ_KINDS } from '@nautiquiz/quiz-catalog';
import { KIND_INFO } from '@/lib/kinds';
import { getQuiz } from '@/utils';
import {
  fetchWeeklyTopPublic,
  type WeeklyTopResponse,
} from '@/api/leaderboards';
import {
  leaderboardCorrectPercent,
  leaderboardCorrectPercentClass,
} from '@/lib/leaderboardUi';

const $q = useQuasar();

/** Quiz kinds with size and local progress (answer history is synced after login). */
const kinds = QUIZ_KINDS.map((kind) => {
  const stats = getQuiz(kind).getQuizStats();
  return {
    ...KIND_INFO[kind],
    total: stats.total,
    completed: stats.completed,
    percent: stats.total
      ? Math.round((stats.completed / stats.total) * 100)
      : 0,
  };
});
const groups = [
  {
    title: 'Quiz',
    kinds: kinds.filter((k) => k.kind === 'base' || k.kind === 'vela'),
  },
  {
    title: 'Carteggi',
    kinds: kinds.filter((k) => k.kind === '5d' || k.kind === '42d'),
  },
];

const weeklyLoading = ref(true);
const weeklyError = ref(false);
const weeklyTop = ref<WeeklyTopResponse>({
  scope: 'weekly',
  weekStartsAt: 0,
  rows: [],
});

onMounted(async () => {
  weeklyLoading.value = true;
  weeklyError.value = false;
  try {
    weeklyTop.value = await fetchWeeklyTopPublic();
  } catch {
    weeklyError.value = true;
  } finally {
    weeklyLoading.value = false;
  }
});
</script>

<style scoped>
.home {
  flex: 1;
  width: 100%;
  gap: 24px;
}
/* Pinned to the bottom of the screen when the page is shorter than it. */
.home__leaderboard {
  margin-top: auto;
  padding-top: 8px;
}
.home-logo {
  flex: none;
  border-radius: 12px;
}
</style>
