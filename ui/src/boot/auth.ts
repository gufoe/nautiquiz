import { defineBoot } from '#q-app';
import { restoreSession } from '@/auth/state';
import { initDataSync } from '@/auth/sync';

export default defineBoot(async () => {
  await restoreSession();
  initDataSync();
});
