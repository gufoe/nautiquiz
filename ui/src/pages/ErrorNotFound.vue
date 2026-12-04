<template>
  <div class="fullscreen flex flex-center q-pa-md text-center">
    <div class="column items-center" style="gap: 12px; max-width: 320px">
      <q-icon name="explore_off" size="48px" class="nq-muted" />
      <div class="nq-title">Pagina non trovata</div>
      <div class="nq-subtitle">
        Il link che hai seguito non esiste. Torna alla home per scegliere un
        quiz.
      </div>
      <q-btn
        class="q-mt-sm"
        unelevated
        color="primary"
        to="/"
        label="Torna alla home"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: 'ErrorNotFound',
});
</script>
