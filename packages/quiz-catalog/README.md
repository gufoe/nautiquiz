# Nautiquiz — Catalogo risposte (pacchetto condiviso)

## Scopo

Fornisce a **UI** e **API** le stesse mappe “id domanda → indice risposta corretta” per le famiglie di quiz (`base`, `vela`, `5d`, `42d`), la classificazione ufficiale di ogni domanda per **argomento, sottoargomento e codice progressivo MIT**, più costanti condivise (`QUIZ_KINDS`, `isQuizKind`, ecc.). Evita divergenze tra ciò che il client considera giusto e ciò che il server può ricalcolare (import, backfill, migrazioni).

## Collegamenti

- Indice repository: [README principale](../../README.md)
- Frontend (origine dei dati quiz): [guida UI](../../ui/README.md)
- Backend (persistenza risposte, script di backfill): [guida API](../../api/README.md)

## Responsabilità

- Tenere **un solo posto** per l’elenco delle famiglie di quiz e per la validazione delle stringhe `quiz_kind`.
- Esporre funzioni pure per sapere se una scelta è corretta, in base al file JSON generato dagli array del client.
- Esporre per ogni domanda l'argomento ufficiale (es. COLREG › Fanali e segnali diurni · 1.5.1-23), con etichette brevi e icone per la UI e chiavi stabili utilizzabili anche dall'API per statistiche per argomento.
- Non contenere testi delle domande o asset: solo indici e metadati minimi per correttezza e classificazione.

## Operazioni

- Il file JSON compattato nel sorgente del pacchetto è **generato** a partire dagli array definiti nella UI (`ui/src/data/quiz.ts`), non editato a mano.
- Dalla **root del monorepo** va eseguito lo script denominato **catalog** nel manifest principale dopo ogni modifica sostanziale alle domande o alle risposte attese; poi si committa l’output così che API e build UI restino allineate.
- La mappa degli argomenti è **generata dal PDF ministeriale** in [`sources/quiz-ministeriali`](../../sources/quiz-ministeriali/README.md) con lo script **catalog:topics** del manifest principale (richiede `uv`, che scarica al volo la libreria di lettura PDF). Le etichette brevi e le icone sono scritte a mano nel modulo degli argomenti del pacchetto. Lo script si ferma se trova un argomento o sottoargomento sconosciuto: quando il ministero pubblica un nuovo elenco si aggiornano le tabelle di corrispondenza nello script invece di indovinare.

## Allineamento

Aggiorna questa guida se cambia il flusso di generazione, il nome degli script nel manifest root, o se il pacchetto inizia a esporre altri tipi condivisi oltre alle mappe di correttezza e agli argomenti.
