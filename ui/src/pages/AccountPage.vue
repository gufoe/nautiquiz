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
      <div class="nq-title">Profilo</div>

      <div v-if="!sessionReady" class="nq-card flex flex-center">
        <q-spinner color="primary" size="22px" />
      </div>

      <div v-else-if="!isLoggedIn" class="nq-notice">
        <q-icon name="o_cloud_sync" size="20px" />
        <span class="col">
          Accedi per salvare i progressi sul tuo account ed entrare in
          classifica.
        </span>
        <q-btn
          unelevated
          color="primary"
          label="Accedi"
          @click="openAuthDialog"
        />
      </div>

      <template v-else>
        <div class="nq-section">
          <div class="nq-caption">Email</div>
          <div class="nq-card">
            <div class="account__value">{{ user?.email }}</div>
            <div class="nq-subtitle">
              L’email non è visibile agli altri utenti.
            </div>
          </div>
        </div>

        <div class="nq-section">
          <div class="nq-caption">Nome utente</div>
          <div class="nq-card account__form">
            <q-input
              v-model="usernameDraft"
              outlined
              dense
              label="Nome utente"
              hint="3–24 caratteri: lettere minuscole, numeri, _"
              :disable="usernameLoading"
            />
            <q-btn
              unelevated
              color="primary"
              label="Salva nome"
              :loading="usernameLoading"
              :disable="!canSaveUsername"
              @click="saveUsername"
            />
          </div>
        </div>

        <div class="nq-section">
          <div class="nq-caption">Cambia password</div>
          <div class="nq-card account__form">
            <q-input
              v-model="currentPassword"
              outlined
              dense
              type="password"
              label="Password attuale"
              autocomplete="current-password"
            />
            <q-input
              v-model="newPassword"
              outlined
              dense
              type="password"
              label="Nuova password"
              autocomplete="new-password"
              hint="Almeno 8 caratteri"
            />
            <q-input
              v-model="newPassword2"
              outlined
              dense
              type="password"
              label="Ripeti nuova password"
              autocomplete="new-password"
            />
            <q-btn
              unelevated
              color="primary"
              label="Aggiorna password"
              :loading="passwordLoading"
              :disable="!canSavePassword"
              @click="savePassword"
            />
          </div>
        </div>
      </template>

      <div class="nq-section">
        <div class="nq-caption">Aspetto</div>
        <div class="nq-segmented" role="radiogroup" aria-label="Tema">
          <button
            v-for="o in themeOptions"
            :key="o.value"
            type="button"
            role="radio"
            :aria-checked="mode === o.value"
            :class="{ 'is-active': mode === o.value }"
            @click="setMode(o.value)"
          >
            <q-icon :name="o.icon" size="18px" />
            {{ o.label }}
          </button>
        </div>
      </div>

      <button
        v-if="sessionReady && isLoggedIn"
        type="button"
        class="nq-row"
        @click="logout"
      >
        <q-icon name="o_logout" size="22px" class="nq-muted" />
        <div class="nq-row__body">
          <span class="nq-row__label">Esci</span>
          <span class="nq-row__hint"
            >I progressi restano salvati sul tuo account</span
          >
        </div>
      </button>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useQuasar } from 'quasar';
import { useAuth } from '@/composables/useAuth';
import { useTheme, type ThemeMode } from '@/composables/useTheme';

const USERNAME_RE = /^[a-z0-9_]{3,24}$/;

const $q = useQuasar();
const {
  sessionReady,
  isLoggedIn,
  user,
  openAuthDialog,
  setUsername,
  updatePassword,
  logout,
} = useAuth();

const { mode, setMode } = useTheme();
const themeOptions: { value: ThemeMode; label: string; icon: string }[] = [
  { value: 'light', label: 'Chiaro', icon: 'o_light_mode' },
  { value: 'dark', label: 'Scuro', icon: 'o_dark_mode' },
  { value: 'auto', label: 'Automatico', icon: 'o_brightness_auto' },
];

const usernameDraft = ref('');
const usernameLoading = ref(false);
const currentPassword = ref('');
const newPassword = ref('');
const newPassword2 = ref('');
const passwordLoading = ref(false);

watch(
  user,
  (u) => {
    if (u?.username) usernameDraft.value = u.username;
  },
  { immediate: true },
);

const normalizedUsername = computed(() =>
  usernameDraft.value.trim().toLowerCase(),
);

const canSaveUsername = computed(
  () =>
    !usernameLoading.value &&
    USERNAME_RE.test(normalizedUsername.value) &&
    normalizedUsername.value !== (user.value?.username ?? ''),
);

async function saveUsername() {
  if (!canSaveUsername.value) return;
  usernameLoading.value = true;
  try {
    await setUsername(normalizedUsername.value);
  } catch (e: unknown) {
    $q.notify({
      type: 'negative',
      message: e instanceof Error ? e.message : 'Errore',
    });
  } finally {
    usernameLoading.value = false;
  }
}

const canSavePassword = computed(() => {
  if (passwordLoading.value) return false;
  if (newPassword.value.length < 8) return false;
  if (newPassword.value !== newPassword2.value) return false;
  return currentPassword.value.length > 0;
});

async function savePassword() {
  if (!canSavePassword.value) return;
  passwordLoading.value = true;
  try {
    await updatePassword(currentPassword.value, newPassword.value);
    currentPassword.value = '';
    newPassword.value = '';
    newPassword2.value = '';
  } catch (e: unknown) {
    $q.notify({
      type: 'negative',
      message: e instanceof Error ? e.message : 'Errore',
    });
  } finally {
    passwordLoading.value = false;
  }
}
</script>

<style scoped>
.account__value {
  font-size: 15px;
  font-weight: 600;
}
.account__form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.account__form .q-btn {
  align-self: flex-start;
}
</style>
