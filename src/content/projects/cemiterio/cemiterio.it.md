---
title: Cemitério Caboclo
summary: Sito divulgativo di una ricerca dell'IFC sulla memoria cabocla di Concórdia, con linea del tempo, testimonianze orali, archivio fotografico e articoli.
---

## Il progetto

Il Cimitero Caboclo di Fragosos, a Concórdia (Santa Catarina, Brasile), custodisce una parte della storia dell'ovest catarinense che la storiografia ufficiale ha quasi cancellato, ed è stato ritrovato dopo anni di ricerca: la storia della popolazione cabocla (di origine meticcia, indigena ed europea) che si stabilì nella regione dopo la Guerra del Contestado, prima dell'arrivo degli immigrati italiani, tedeschi e polacchi. Un progetto di ricerca dell'Instituto Federal Catarinense recupera questa [[cultural-heritage|memoria]] con la storia orale e la ricerca documentale, e questo sito è il luogo in cui i risultati arrivano al pubblico.

### Cosa c'è sul sito

- **Linea del tempo** della vita del colonnello Miguel Fragoso, dal 1856 al 1914, in 19 eventi navigabili in un carosello, con la versione completa in testo continuo da scaricare in PDF o DOCX.
- **Cultura:** otto temi tratti dalle interviste agli abitanti, come l'origine della comunità di Fragosos, il Contestado e l'immigrazione, l'infanzia, il fidanzamento e il matrimonio, ognuno aperto in un modale con la testimonianza.
- **Galleria** di foto del cimitero, prima e dopo la pulizia, e della croce ricostruita.
- **Articoli** del progetto, con il PDF e la citazione pronta in ABNT, APA e BibTeX.
- **Contatti** tramite modulo.

### Come è stato fatto

È una SPA in [[vue|Vue 3]] con Vue Router e [[vite|Vite]]. Tutti i contenuti (linea del tempo, testimonianze, articoli e download) stanno in file JSON separati dal codice, così il gruppo di ricerca aggiorna il sito senza toccare i componenti. Le foto originali, scattate con il cellulare, vengono ridimensionate in fase di build con vite-imagetools, perché il sito si carichi bene anche con connessioni lente. Le correzioni del layout su mobile (navbar, card, modali, linea del tempo) sono state organizzate in issue su GitHub.

Oltre al sito, sono coautore di uno degli articoli pubblicati, *Relatos sobre Caboclos: um exercício de narrativa histórica a respeito da população cabocla de Fragosos* (2025).
