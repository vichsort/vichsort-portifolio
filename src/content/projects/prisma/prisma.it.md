---
title: Projeto Prisma
summary: Dashboard finanziaria per piccole imprese che incrocia entrate e uscite con gli indicatori della Banca Centrale del Brasile e genera analisi con l'IA. Finalista del 1° Hackathon dell'IFC Concórdia.
---

## Il progetto

**Projeto Prisma** è una dashboard finanziaria per piccole imprese, realizzata durante il [[hackathon-ifc-2025|1° Hackathon dell'IFC Campus Concórdia]], a ottobre 2025, dove è arrivata tra i **finalisti**. L'idea di incrociare i dati dell'azienda con lo scenario esterno veniva da [[hackathon-agro-2024|AgroInsights]], che aveva vinto l'hackathon agro del campus l'anno prima. L'idea era andare oltre il foglio di entrate e uscite. Oltre a mostrare come sta l'azienda, il pannello mette quei numeri accanto allo scenario economico, per aiutare il titolare a decidere.

Dopo l'hackathon, il team ha aperto un modulo perché gestori, imprenditori e commercialisti raccontassero le difficoltà reali di gestire una piccola impresa (finanze, vendite, prezzi, presenza digitale), così che Prisma crescesse a partire da chi vive il problema.

### Cosa fa

- **Pannello.** Fatturato, spese e utile netto in tempo reale, con la gestione di prodotti, spese ed entrate.
- **Market intelligence.** Recupera indicatori economici e serie di stagionalità del commercio al dettaglio e del turismo dall'SGS, il sistema di serie storiche della Banca Centrale, e le proiezioni del Boletim Focus, entrambi [[open-data|dati aperti]].
- **Analisi con l'IA.** Prepara un report con i numeri dell'azienda e lo scenario economico e chiede a GPT una lettura strategica, con una conversazione per approfondire.
- **Esportazione.** Entrate e uscite di un periodo in CSV, pronte per il foglio di calcolo o la contabilità.

### Come è stato fatto

API in [[flask|Flask]] con [[sqlalchemy|SQLAlchemy]] e migrazioni su [[postgresql|PostgreSQL]], autenticazione JWT e dati separati per account. Le richieste alla Banca Centrale vengono ripetute in caso di errore e restano in cache con un tempo di vita, per non dipendere dall'API esterna a ogni caricamento. Il front-end è in HTML, CSS e [[javascript|JavaScript]] puri, e un comando popola il database con dati di esempio per la demo.
