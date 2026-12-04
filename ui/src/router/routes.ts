import type { RouteRecordRaw } from 'vue-router';
import { QUIZ_KINDS } from '@nautiquiz/quiz-catalog';

// Only known quiz kinds match `:mode`; anything else falls through to the 404 page
// instead of crashing the quiz pages with an unknown catalog.
const MODE = `:mode(${QUIZ_KINDS.join('|')})`;

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        component: () => import('@/pages/IndexPage.vue'),
        name: 'home',
      },
      {
        path: 'leaderboards',
        component: () => import('@/pages/LeaderboardsPage.vue'),
        name: 'leaderboards',
      },
      {
        path: 'account',
        component: () => import('@/pages/AccountPage.vue'),
        name: 'account',
      },
      {
        name: 'quiz-home',
        path: `${MODE}/`,
        component: () => import('@/pages/ModeSelector.vue'),
      },
      {
        name: 'quiz',
        path: `${MODE}/quiz`,
        component: () => import('@/pages/QuizPage.vue'),
      },
    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)*',
    component: () => import('@/pages/ErrorNotFound.vue'),
  },
];

export default routes;
