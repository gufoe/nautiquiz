<template>
  <q-dialog v-model="showImportDialog" persistent>
    <q-card class="nq-dialog">
      <q-card-section>
        <div class="nq-title">Importare i progressi da questo browser?</div>
        <div class="nq-subtitle q-mt-sm">
          Dopo l’accesso, se troviamo risposte salvate in locale ti chiediamo se
          inviarle al server. Così il tuo account e le classifiche riflettono lo
          stesso storico. Puoi anche posticipare: in quel caso continui con i
          dati in questo dispositivo finché non importi.
        </div>
      </q-card-section>
      <q-card-actions align="right" class="q-pa-md">
        <q-btn
          flat
          label="Non ora"
          class="nq-muted"
          @click="dismissImportPrompt"
        />
        <q-btn
          unelevated
          label="Importa"
          color="primary"
          @click="confirmImportLocalData"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import {
  showImportDialog,
  confirmImportLocalData,
  dismissImportPrompt,
} from '@/auth/state';
</script>
