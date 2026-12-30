---
title: GNX
summary: Ricerca di film e serie in programmazione con l'API di OMDb, con un'API intermedia in Flask che salva ogni ricerca in PostgreSQL.
---

## Il progetto

**GNX** è stato un lavoro per il corso di Sviluppo Web III, all'Instituto Federal Catarinense: uno strumento per cercare un film o una serie, per titolo o per id di IMDb, e vedere tutto su di esso (data di uscita, durata, genere, voti e altro).

Ciò che lo rende più di una semplice ricerca è la divisione in due applicazioni [[flask|Flask]], come in un sistema vero:

- **L'API intermedia** riceve la richiesta in JSON, chiama l'API pubblica di OMDb e restituisce la risposta. Ogni titolo trovato viene salvato in una tabella [[postgresql|PostgreSQL]], a cui si accede direttamente con psycopg, costruendo uno storico delle ricerche.
- **Il sito** è un client di quell'API: il modulo invia il tipo di ricerca e il valore, il server del sito li passa all'API come farebbe qualsiasi client REST e mostra il risultato nella pagina.

Dato che l'API è indipendente dal sito, si può usare anche direttamente da un client come Postman o Insomnia.
