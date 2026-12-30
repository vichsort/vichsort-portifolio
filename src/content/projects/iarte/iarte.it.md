---
title: IArte
summary: Progetto di arte e intelligenza artificiale presentato alla FECITAC 2024, in cui il pubblico disegnava su una tavoletta grafica e vedeva lo schizzo diventare un paesaggio sul sito.
---

## Il progetto

**IArte** è partito da una domanda: *l'intelligenza artificiale fa arte?* Invece di rispondere con un cartellone, il gruppo, formato da otto studenti dell'Instituto Federal Catarinense con la guida di un insegnante, ha portato la discussione nella pratica. Il progetto è stato presentato alla **FECITAC 2024**, all'interno della V Settimana di Insegnamento, Ricerca ed Extensione dell'IFC Campus Concórdia, durante un'intera giornata di presentazioni interattive.

Chi passava nella sala riceveva una tavoletta grafica e faceva uno schizzo su NVIDIA Canvas, uno strumento gratuito di NVIDIA che usa l'[[generative-ai|IA generativa]] per trasformare macchie di colore in paesaggi realistici. Ognuno sceglieva i materiali (cielo, acqua, montagna, erba...) e vedeva il proprio disegno diventare un'immagine quasi fotografica. La conversazione si chiudeva con il dibattito tra due posizioni: l'arte come espressione umana, che la macchina non raggiunge, e l'arte come qualcosa che è sempre cambiato, di cui l'IA sarebbe solo il prossimo capitolo.

### Il sito dal vivo

Le opere generate finivano su un sito pubblico, perché ogni visitatore potesse ritrovare la propria in seguito. La prima versione l'ha fatta Rômulo, uno dei membri del gruppo, con VuePress e GitHub Pages, ed è quella rimasta online il giorno della fiera. A ogni nuova opera, le immagini entravano nel repository con un commit e un workflow di [[github-actions|GitHub Actions]] ricostruiva e pubblicava il sito da solo. La galleria è cresciuta nel corso della giornata, senza che nessuno dovesse fermarsi per fare il deploy. Alla fine, le opere sono state 60.

### La seconda versione

Dopo la fiera, abbiamo rifatto il sito da zero in [[vue|Vue]], con una navigazione più curata, card con le opere, le sezioni di testo del progetto (l'idea, gli obiettivi e l'esperienza) e un layout responsive. Anche questo è stato pubblicato con GitHub Pages e oggi è offline.
