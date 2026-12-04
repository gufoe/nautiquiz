## Official quiz sources

Downloaded on 2026-04-18 from the Italian Ministry of Infrastructure and Transport (MIT).

Files:

- `allegato-a-quiz-patenti-nautiche-dd-131-2022.pdf`
  - Source URL: `https://www.mit.gov.it/nfsmitgov/files/media/normativa/2022-05/ALLEGATO%20A%20QUIZ%20PATENTI%20NAUTICHE%20DD%20131%20DEL%2031%20MAGGIO%202022.pdf`
  - Description: Official 2022 "Allegato A" quiz PDF.
  - SHA-256: `ce34c2587600f4865f87a947583da2859e8f2c7e4f69fe81e185f7869e339f02`

- `allegato-a-elenco-nazionale-unico-quesiti-patente-nautica-d1-v1-2025.pdf`
  - Source URL: `https://www.mit.gov.it/nfsmitgov/files/media/normativa/2025-04/Allegato%20A%20-%20Elenco%20nazionale%20unico%20quesiti%20patente%20nautica%20D1%20v1.pdf`
  - Description: Updated 2025 national question list PDF (Elenco unico nazionale quesiti categoria D, tipo D1 — Allegato A).
  - SHA-256: `02af0569cd7470aab77c259ef7b99336823ec53aa4f8c93a4cf86f7bbc3bdaae`
  - Superseded by v2 (below); kept for reference.

- `allegato-a-elenco-nazionale-unico-quesiti-patente-nautica-d1-v2-2025.pdf`
  - Source URL: `https://www.mit.gov.it/nfsmitgov/files/media/normativa/2025-04/Allegato%20A%20-%20Elenco%20nazionale%20unico%20quesiti%20patente%20nautica%20D1%20v2.pdf`
  - Description: Current attachment of DD n. 62 del 18/04/2025 (MIT page last modified 30/04/2025); downloaded on 2026-12-04. Versus v1: mostly layout and typo fixes, plus reworded questions 6.7.1-6, 6.8.1-22, 6.8.1-76 and 6.8.1-114/115/116/117.
  - SHA-256: `14e61c6a774ab8c477467fe124805664985d1bbcfb6f6c634d62a3f8b7dcaee9`

### Stato verifica (2026-12-04)

- Base/vela: l'elenco in vigore resta l'Allegato A del **DD n. 131 del 31/05/2022**; sulla pagina normativa MIT non risultano atti successivi che lo sostituiscano. Le domande dell'app (base, vela, carteggio) derivano da questo elenco.
- Allineamento app ↔ DD 131/2022 (2026-12-04): testi di domande e opzioni base/vela riallineati al PDF ufficiale (l'import iniziale del 2024 conteneva testi della versione precedente DD 10/2022 e opzioni troncate). Posizione delle opzioni invariata. Risposte cambiate: base 662, vela 87 e 90.
- Scostamenti voluti dal testo MIT, da non riallineare: base 40, 160, 161, 199, 300, 316, 517, 599, 626, 696, 699, 737, 938, 950, 1206, 1386 e vela 183, 227 (correzioni da segnalazioni); vela 49 (nel PDF MIT entrambe le opzioni sono marcate F); base 8, 71, 436 (nel PDF il testo è troncato o ha refusi).
- D1: l'elenco **DD n. 62/2025** (v2) è separato e non è incluso nell'app. I **DD n. 31 del 03/02/2026** e **n. 199 del 22/04/2026** riguardano corso e prova finale D1, non l'elenco quesiti.

### Normativa dotazioni di sicurezza: aggiornamenti 2024–2025

Le domande d’esame nell’elenco MIT 2025 citano ancora testualmente il **DM 29 luglio 2008 n. 146** e l’**Allegato V** (tabelle delle dotazioni minime): va bene per allineare testi e risposte al ministero.

Per l’applicazione pratica a bordo e per dotazioni aggiornate rispetto al solo testo storico del 146/2008:

- **DM 17 settembre 2024 n. 133** — modifica il regolamento di attuazione del Codice della nautica da diporto (DM 146/2008), inclusa la revisione delle **tabelle di dotazione** (Allegato V). Pubblicato in Gazzetta Ufficiale; disposizioni operative con **effetti pieni progressivi** (riferimento indicativo per molte unità: **21 ottobre 2025** per obblighi rinnovati su più voci, oltre a quanto già previsto dal provvedimento).
- Esempi di novità ricorrenti in letteratura nautica 2025 (verificare sempre testo unico e circolari MIT): luce ad attivazione automatica su alcuni dispositivi di galleggiamento oltre certe distanze; **scandaglio** per fasce di navigazione più estese; **tabella segnali COLREG** per alcune fasce; integrazioni su imbragature; evoluzione di giubbotti e marcature; possibili alternative alla sola zattera in alcune fasce (es. tender con kit, vincoli su geolocalizzazione) — **sempre** in funzione del tipo di unità, noleggio e licenza.

In app, le **domande** restano come nel PDF MIT 2025 ove presenti; le **spiegazioni** possono richiamare esplicitamente il DM 133/2024 dove serve distinguere testo d’esame e dotazione effettiva a bordo.

---

### Collegamenti al codice e alle altre guide

- Indice del repository: [README principale](../../README.md)
- Dove sono curati testi, scelte e logica lato client: [guida UI](../../ui/README.md)
- Catalogo numerico delle risposte attese condiviso con l’API: [packages/quiz-catalog](../../packages/quiz-catalog/README.md)
