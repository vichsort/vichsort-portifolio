---
title: Atena
summary: Sistema di gestione scolastica per reti di istruzione, con API, pannello web e un modulo che funziona senza internet.
---

## Il progetto

**Atena** è un sistema di gestione scolastica realizzato su commissione, come lavoro da freelance, insieme a Gabriel Dalle Laste. Serve l'intera rete scolastica, con la gestione di scuole, classi, insegnanti e studenti, e anche la parte amministrativa che di solito resta in fogli di calcolo sparsi. Essendo un progetto per un cliente, il codice è privato e qui c'è solo una panoramica.

Il sistema è composto da più parti:

- **Lambda, l'API.** In [[nodejs|Node.js]] con [[express|Express]] e [[postgresql|PostgreSQL]], organizzata in route, controller, service e model, con validazione dell'input in Zod.
- **Beta, il pannello web.** In [[react|React]] con [[typescript|TypeScript]] e [[vite|Vite]], usato dall'ufficio scolastico, dalle scuole e dagli insegnanti.
- **Gama, il sistema offline.** In [[react|React]] con [[typescript|TypeScript]]. Una versione per le scuole con internet instabile, che salva i dati nel browser e si sincronizza con l'API quando la connessione torna.
- **Guard, gli indicatori per i genitori.** In [[react|React]] con [[typescript|TypeScript]]. Un sistema di indicatori e voti che permette ai genitori di conoscere i punti di forza e di debolezza degli studenti.
- **Atena, l'app didattica.** In [[flutter|Flutter]], un'applicazione pensata per la gamification e l'apprendimento, interamente dedicata allo studente, integrata con gli altri sistemi per fornire indicatori e dati con cui costruire dashboard e guide intuitive, usando tecniche note delle neuroscienze per stimolare l'apprendimento.

### Cosa copre

- **Censimento scolastico.** Raccolta e verifica dei dati di scuole, classi, insegnanti e iscrizioni, oltre all'esportazione nel formato richiesto.
- **Vita scolastica.** Calendario, avvisi, verifiche, pagella, piani di lezione e presenze.
- **Gestione.** Magazzino centrale, da cui dipendono la biblioteca e la mensa (menu e ingredienti secondo il programma brasiliano PNAE), patrimonio con responsabili, trasporto scolastico e personale.
- **Competizioni.** Campionati con fasi, turni e blocchi di domande, e una parte di gamification.
- **Dashboard.** Un assistente che costruisce grafici personalizzati sui dati della rete e li esporta in PDF.

### Scelte tecniche

- **Organizzazione per dominio.** Il pannello divide il codice per modulo di business (biblioteca, mensa, censimento...), non per livello tecnico. Ogni modulo riunisce pagine, componenti, chiamate all'API, hook e tipi, e la regola è imposta dal lint (`eslint-plugin-boundaries`) e documentata in un ARCHITECTURE.md. I pezzi generici, come form, tabella, wizard e conferma, stanno in uno `shared` comune.
- **Offline per davvero.** Gama esegue PostgreSQL dentro il browser con PGlite, si installa come PWA e dialoga con una route `/sync` dell'API, quindi funziona a scuola senza rete e non solo come cache in lettura.
- **Sicurezza e tracciabilità.** Autenticazione JWT in cookie, rate limiting, Helmet, log strutturati con Pino e un audit trail sulle tabelle principali.
- **Infrastruttura.** File e archiviazione dell'anno scolastico su S3, email con SES (entrambi di [[aws|AWS]]), notifiche con [[firebase|Firebase]], aggiornamenti in tempo reale via WebSocket e attività pianificate con node-cron.

### La mia parte

Ho scritto gran parte dell'API e del pannello web: la modellazione e gli endpoint dei moduli, il flusso di autenticazione, il censimento, il costruttore di grafici e l'architettura a moduli del frontend. Nel sistema offline, ho implementato la sincronizzazione sulla base che Gabriel aveva avviato.
