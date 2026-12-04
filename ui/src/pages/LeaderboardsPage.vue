<template>
  <q-page class="q-pa-md">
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
        <div class="nq-title">Classifiche</div>
        <div class="nq-subtitle">Chi ha completato più quiz</div>
      </div>

      <div v-if="!sessionReady || loading" class="nq-card flex flex-center">
        <q-spinner color="primary" size="22px" />
      </div>

      <div v-else-if="!isLoggedIn" class="nq-notice">
        <q-icon name="lock" size="20px" />
        <span class="col">
          Accedi per vedere le classifiche settimanali e di sempre.
        </span>
        <q-btn
          unelevated
          color="primary"
          label="Accedi"
          @click="openAuthDialog"
        />
      </div>

      <div v-else-if="needsUsername" class="nq-notice nq-notice--warning">
        <q-icon name="badge" size="20px" />
        Scegli un nome utente nella finestra aperta per entrare in classifica.
      </div>

      <div v-else-if="error" class="nq-notice nq-notice--error">
        <q-icon name="error_outline" size="20px" />
        {{ error }}
      </div>

      <LeaderboardView
        v-else
        :leaderboards="leaderboards"
        :session="null"
        :notice="null"
        :show-close-header="false"
        :show-footer-dismiss="false"
      />
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { ApiError } from '@/api/client';
import {
  fetchLeaderboards,
  type LeaderboardsResponse,
} from '@/api/leaderboards';
import LeaderboardView from '@/components/LeaderboardView.vue';
import { useAuth } from '@/composables/useAuth';

const emptyBoards = (): LeaderboardsResponse => ({
  weekly: { scope: 'weekly', weekStartsAt: null, rows: [] },
  global: { scope: 'global', weekStartsAt: null, rows: [] },
});

const { token, sessionReady, isLoggedIn, needsUsername, openAuthDialog } =
  useAuth();

const loading = ref(false);
const error = ref<string | null>(null);
const leaderboards = ref<LeaderboardsResponse>(emptyBoards());

async function load() {
  const t = token.value;
  if (!t || needsUsername.value) return;
  loading.value = true;
  error.value = null;
  try {
    leaderboards.value = await fetchLeaderboards(t);
  } catch (e) {
    const msg =
      e instanceof ApiError
        ? e.message
        : e instanceof Error
          ? e.message
          : 'Errore di rete';
    error.value = msg;
    leaderboards.value = emptyBoards();
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  if (sessionReady.value && isLoggedIn.value) void load();
});

watch([sessionReady, isLoggedIn, needsUsername, token], ([ready, logged]) => {
  if (ready && logged) void load();
});
</script>
