---
title: Bratz
summary: Sistema gestionale per supermercati realizzato dal team 4Before, di cui facevo parte, con un'API centrale che ho scritto e un'app di cassa in Flutter.
---

## Il progetto

**Bratz** è stato un progetto del team **4Before** per il corso di Sviluppo Web III, all'Instituto Federal Catarinense. L'obiettivo era un ecosistema gestionale per i supermercati di quartiere, pensato come più pezzi che dialogano tra loro. I più importanti sono stati il punto vendita e l'API stessa.

- **BratzCORE**, l'API centrale, che ho scritto da solo.
- **BratzCAIXA**, l'app di cassa per desktop in [[flutter|Flutter]].

**BratzCORE** è il centro di tutto: crea gli account, conserva i dati e serve tutte le altre parti.

### La cassa

**BratzCAIXA**, in [[flutter|Flutter]] ([[dart|Dart]]), è la schermata del cassiere, con login, ricerca dei prodotti per codice o nome, carrello con totali, resto e scontrino, anagrafica clienti con sconto, creazione di prodotti e sconti e una schermata delle finanze. Tutto passa per l'API. Funziona come un punto vendita completo, con impostazioni operative.

![[dashboard.jpg|Schermata iniziale di BratzCAIXA, con riquadri per Sistema, Prodotti, Finanze, Clienti e Impostazioni]]

### Cosa copre l'API

- **Account e permessi.** Login JWT e account con privilegi per area, verificati da decoratori (`@token_required`, `@admin_required`), così il cassiere e il responsabile vedono cose diverse.
- **Anagrafiche.** Prodotti (con strumenti di prezzo e sconti per categoria), clienti e fornitori.
- **Magazzino.** Carichi e scarichi legati alle vendite, così il magazzino scende da solo a ogni vendita registrata. Lo scarico blocca la riga del magazzino e avviene solo se la quantità è sufficiente, quindi due vendite simultanee non possono mai mandare il magazzino in negativo.
- **Finanze.** Registrazione delle vendite con gli articoli venduti, vendite per cassa, riepiloghi giornalieri e mensili e report su flusso delle vendite, metodi di pagamento e margine di profitto.

### Come è stato fatto

[[flask|Flask]] con blueprint per dominio sotto il prefisso `/bratz`, [[sqlalchemy|SQLAlchemy]] su [[postgresql|PostgreSQL]], risposte in un formato standard e gestione degli errori centralizzata. Un seeder popola il database con dati realistici per testare i client dell'API fin dal primo giorno.

### Il sito

In seguito ho rivitalizzato entrambi i repository (il contratto della vendita calcolato sul server, una specifica [[openapi|OpenAPI]], test con [[pytest|pytest]] su un [[postgresql|PostgreSQL]] reale, un'immagine [[docker|Docker]] e la CI su [[github-actions|GitHub Actions]]) e ho realizzato il [sito di presentazione di 4Before](https://4before-ifc.github.io/). Mostra cos'è Bratz, come funziona, con schermate e un video dell'app reale, l'ingegneria dietro e chi ha fatto cosa, in inglese e portoghese.

Il sito è fatto con [[sveltekit|SvelteKit]] e [[svelte|Svelte 5]] in [[typescript|TypeScript]], prerenderizzato come statico per GitHub Pages, con animazioni allo scroll in [[gsap|GSAP]] che si disattivano quando il sistema chiede meno movimento e test end-to-end con [[playwright|Playwright]].
