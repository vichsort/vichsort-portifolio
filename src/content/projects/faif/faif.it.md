---
title: FAIF
summary: App e API che riuniscono i dati aperti del governo federale brasiliano (deputati, emendamenti, CNPJ, IBGE) dietro un'unica interfaccia.
---

## Il progetto

**FAIF** (*Facilitador de Acesso à Informação Federal*, Facilitatore di Accesso all'Informazione Federale) è nato all'Instituto Federal Catarinense come strumento di consapevolezza politica. Invece di navigare tra una mezza dozzina di portali del governo, ognuno con il suo formato, si consulta tutto in un unico posto. Il progetto è stato realizzato in gruppo e ha due parti: un'API intermedia in [[flask|Flask]] e un'app in [[flutter|Flutter]]. La base teorica è nella ricerca [[compreensao-politica|sulla comprensione politica in Brasile]].

### L'API

L'API funziona come un middleware sulle fonti ufficiali di [[open-data|dati aperti]]:

- **Camera dei Deputati**: ricerca dei deputati per nome e scheda dettagliata di ciascuno.
- **Portale della Trasparenza (CGU)**: emendamenti parlamentari, dipendenti pubblici e consultazione di persone fisiche per CPF e NIS.
- **BrasilAPI**: CNPJ e CEP.
- **IBGE**: metadati delle indagini dell'istituto.
- **Portale gov.br**: enti e servizi pubblici.

Ogni fonte risponde a modo suo; FAIF le normalizza tutte nello stesso involucro (`{ ok, data }` in caso di successo, `{ ok, error: { code, message, details } }` in caso di errore), così l'app consuma una sola API, prevedibile. La struttura è una application factory con un blueprint per fonte e un livello di servizi che concentra la normalizzazione. Le richieste vengono registrate in uno storico in [[postgresql|PostgreSQL]] tramite [[sqlalchemy|SQLAlchemy]], con migrazioni Alembic e troncamento dei parametri per non gonfiare il database.

### L'app

L'app in [[flutter|Flutter]] ha schermate per i deputati (lista e dettagli), gli emendamenti, il CNPJ e le indagini dell'IBGE, oltre a una ricerca unificata che passa da un dominio all'altro. Una schermata delle impostazioni, con stato globale tramite Provider, controlla il tema chiaro o scuro e la dimensione del testo, pensando all'accessibilità.

### La mia parte

Ho avviato i due repository e costruito la base dell'API: l'integrazione con il Portale della Trasparenza e l'IBGE, i normalizzatori, la divisione in blueprint, l'health check, la ricerca dei deputati e lo storico delle richieste. Nell'app, ho fatto i wireframe, la gestione dello stato con Provider, la navigazione fino ai dettagli dei deputati e il refactoring delle schermate di CNPJ, IBGE ed emendamenti.
