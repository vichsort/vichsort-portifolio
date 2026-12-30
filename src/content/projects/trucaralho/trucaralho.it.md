---
title: trucaralho
summary: App di giochi di carte in Flutter, dal truco al poker, nata come segnapunti per le fiches e ora in riscrittura su un motore di truco in Dart puro.
---

## Il progetto

**trucaralho** (truco + *baralho*, "mazzo di carte" in portoghese) è un'app di giochi di carte per giocare con gli amici: truco, blackjack, fodinha e poker, con puntate in fiches virtuali, senza soldi veri. È passata per tre versioni, e ognuna ha fatto un passo avanti.

### Prima versione: il segnapunti

La prima versione, di maggio 2025, fatta in [[flutter|Flutter]] con un compagno, era un'aiutante da tavolo: si giocava con il mazzo fisico, e l'app si occupava delle fiches, delle puntate, del punteggio e dello storico di ciascuno dei quattro giochi, con una guida alle regole per ognuno. Io mi sono occupato della logica: le puntate, lo storico, il poker e l'organizzazione in moduli, uno per gioco.

### Seconda versione: il truco giocabile

Nella seconda, a luglio e agosto 2025, con un gruppo più grande, il truco è diventato un vero gioco contro il cellulare. Carte sul tavolo, chiamata di truco, sei, nove e dodici, notifiche e vibrazione, e partite precedenti salvate da riprendere in seguito.

### La riscrittura

Ora sto riscrivendo il progetto da solo, partendo da ciò che mancava nelle altre versioni: un motore di regole solido. Il nucleo è [[dart|Dart]] puro, senza dipendere da Flutter, e l'interfaccia arriva dopo.

- **Truco Paulista completo.** Partite da 2 o 4 giocatori in coppia, mazzo da 40 carte con vira e manilhas, prese e pareggi, mano de onze, punteggio e tutta la trattativa del truco.
- **Motore generico.** Ciclo di vita, azioni, stato e serializzazione sono astratti, perché altri giochi di carte possano riusare la stessa base. Lo stato viene validato a ogni azione e si può salvare e ripristinare, con versione.
- **Pezzi separati.** L'IA (una casuale e una di base), lo storico della partita e la persistenza locale stanno fuori dal motore, dietro interfacce, e un livello applicativo compone partite 1v1 e 2v2 con giocatori, coppie e IA.
- **Qualità.** Analisi statica rigorosa, test di unità ed end-to-end e CI su [[github-actions|GitHub Actions]].
