<template>
  <q-layout view="lHh Lpr lFf">
    <!-- Wide screens: top bar. Phones: bottom tab bar (below), no top bar, so the
         page titles are the only header. -->
    <q-header v-if="!isPhone" reveal :class="headerClass">
      <q-toolbar>
        <q-toolbar-title class="nq-header__title">
          <router-link :to="{ name: 'home' }" class="nq-brand">
            <img src="/logo.svg" alt="" width="28" height="28" />
            Nautiquiz
          </router-link>
        </q-toolbar-title>
        <q-btn
          v-if="!isLoggedIn"
          flat
          dense
          no-caps
          class="nq-header__action"
          icon="o_login"
          label="Accedi"
          @click="showAuthDialog = true"
        />
        <q-btn
          v-else
          flat
          dense
          no-caps
          class="nq-header__action"
          icon="o_person"
          icon-right="expand_more"
          :label="userDisplayName"
        >
          <q-menu anchor="bottom right" self="top right">
            <q-list dense style="min-width: 180px">
              <q-item v-close-popup clickable :to="{ name: 'account' }">
                <q-item-section avatar
                  ><q-icon name="o_manage_accounts"
                /></q-item-section>
                <q-item-section>Profilo</q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="logout">
                <q-item-section avatar
                  ><q-icon name="o_logout"
                /></q-item-section>
                <q-item-section>Esci</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
        <!-- Theme toggle -->
        <q-btn
          flat
          round
          dense
          class="nq-header__icon"
          :icon="icon"
          :aria-pressed="isDark"
          :title="isDark ? 'Tema chiaro' : 'Tema scuro'"
          :aria-label="isDark ? 'Passa al tema chiaro' : 'Passa al tema scuro'"
          @click="toggle"
        />
      </q-toolbar>
    </q-header>
    <q-page-container>
      <!-- Remount when the quiz kind (or, on the quiz page, the session query)
           changes: pages read them once at setup. Topic changes on the mode
           selector only touch the query and keep the page. -->
      <router-view v-slot="{ Component, route }">
        <component :is="Component" :key="pageKey(route)" />
      </router-view>
    </q-page-container>
    <q-footer v-if="isPhone" class="nq-tabbar">
      <nav class="nq-tabbar__items">
        <router-link
          :to="{ name: 'home' }"
          class="nq-tab"
          :class="{ 'is-active': activeTab === 'home' }"
        >
          <q-icon name="o_home" />
          <span>Home</span>
        </router-link>
        <router-link
          :to="{ name: 'leaderboards' }"
          class="nq-tab"
          :class="{ 'is-active': activeTab === 'leaderboards' }"
        >
          <q-icon name="o_emoji_events" />
          <span>Classifiche</span>
        </router-link>
        <router-link
          :to="{ name: 'account' }"
          class="nq-tab"
          :class="{ 'is-active': activeTab === 'account' }"
        >
          <q-icon name="o_person" />
          <span>Profilo</span>
        </router-link>
      </nav>
    </q-footer>
    <AuthDialog v-model="showAuthDialog" />
    <UsernameRequiredDialog v-if="sessionReady && needsUsername" />
    <ImportLocalDialog />
  </q-layout>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, type RouteLocationNormalizedLoaded } from 'vue-router';
import { useQuasar } from 'quasar';
import { useTheme } from '@/composables/useTheme';
import { useAuth } from '@/composables/useAuth';
import AuthDialog from '@/components/AuthDialog.vue';
import UsernameRequiredDialog from '@/components/UsernameRequiredDialog.vue';
import ImportLocalDialog from '@/components/ImportLocalDialog.vue';
import { showAuthDialog } from '@/auth/state';

const { isDark, toggle, icon } = useTheme();
const { isLoggedIn, user, logout, sessionReady, needsUsername } = useAuth();

const userDisplayName = computed(() => {
  const u = user.value;
  if (!u) return '';
  return u.username ?? u.email;
});

const headerClass = computed(() =>
  isDark.value ? 'nq-header text-white' : 'nq-header text-grey-10',
);

const $q = useQuasar();
const route = useRoute();
/** Phone layout below Quasar's `sm` breakpoint (600 px). */
const isPhone = computed(() => $q.screen.lt.sm);
const activeTab = computed(() => {
  if (route.name === 'leaderboards') return 'leaderboards';
  if (route.name === 'account') return 'account';
  return 'home';
});

function pageKey(route: RouteLocationNormalizedLoaded) {
  if (route.name === 'quiz') return route.fullPath;
  return `${String(route.name)}:${String(route.params.mode ?? '')}`;
}
</script>
