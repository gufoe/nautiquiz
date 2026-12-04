import { computed, ref } from 'vue';
import { useQuasar } from 'quasar';
import { Storage } from '@/utils';

/** Light, dark, or follow the operating system. */
export type ThemeMode = 'light' | 'dark' | 'auto';

// Persisted as before: `true` / `false` for an explicit choice, `"auto"` for system.
const STORAGE_KEY = 'theme-dark';

function readMode(): ThemeMode {
  const v = Storage.get<boolean | 'auto'>(STORAGE_KEY, () => false);
  return v === 'auto' ? 'auto' : v ? 'dark' : 'light';
}

/** Shared by every caller, so the header button and the settings stay in sync. */
const mode = ref<ThemeMode>(readMode());

/**
 * Theme state for the whole app (Quasar dark mode is global).
 * `isDark` is the effective theme, also when `mode` is `auto`.
 */
export function useTheme() {
  const $q = useQuasar();
  $q.dark.set(mode.value === 'auto' ? 'auto' : mode.value === 'dark');

  function setMode(m: ThemeMode) {
    mode.value = m;
    Storage.set(STORAGE_KEY, m === 'auto' ? 'auto' : m === 'dark', {
      notify: false,
    });
    $q.dark.set(m === 'auto' ? 'auto' : m === 'dark');
  }

  const isDark = computed(() => $q.dark.isActive);

  return {
    mode: computed(() => mode.value),
    isDark,
    setMode,
    /** Switches to the opposite of what is shown now (explicit choice). */
    toggle: () => setMode(isDark.value ? 'light' : 'dark'),
    /** Sun when dark (switch to light), moon when light. */
    icon: computed(() => (isDark.value ? 'o_light_mode' : 'o_dark_mode')),
  };
}
