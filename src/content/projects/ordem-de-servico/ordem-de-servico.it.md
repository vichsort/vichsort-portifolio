---
title: Ordine di Servizio
summary: Sistema di ordini di servizio per un installatore di telecamere, con un pannello per l'ufficio e un'app che il tecnico usa senza segnale, con prova fotografica di ogni intervento.
---

## Il progetto

**Ordine di Servizio** è un sistema su commissione, fatto come freelance, per un installatore di telecamere e cablaggi che gestiva tutto su carta e WhatsApp. Risolve due problemi: sapere dov'è ogni ordine, chi ci lavora e cosa è in ritardo, e avere la prova che l'intervento è stato fatto, con foto scattate sul posto. L'ho fatto da solo, dal database all'app. Essendo un progetto per un cliente, il codice è privato e qui c'è solo una panoramica.

Sono due interfacce nella stessa PWA, con [[react|React]], [[typescript|TypeScript]], [[vite|Vite]] e [[tailwindcss|Tailwind CSS]]:

- **Ufficio.** Sul computer e sempre online: clienti, creazione e assegnazione degli ordini, revisione delle esecuzioni con le foto, approvazione o rifiuto con motivazione, storico e una dashboard con i contatori.
- **Tecnico.** Sul telefono, installabile e fatta per lavorare senza segnale: gli ordini assegnati, l'avvio dell'intervento, il rapporto, i materiali e le foto dalla fotocamera o dalla galleria.

Il sistema è nato multi-azienda, per poter essere offerto ad altre aziende dopo il primo cliente.

### Il ciclo di un ordine

L'ufficio apre l'ordine, che viene numerato per azienda e assegnato a una coppia di tecnici. La coppia lo avvia, lo esegue e lo invia; l'ufficio lo approva o lo rifiuta con una motivazione, e il rifiuto torna alla coppia senza cancellare il tentativo precedente. Dopo l'invio, i tecnici possono ancora mandare integrazioni, che si sommano al tentativo invece di sovrascriverlo. Niente sparisce dal database: annullare, rifiutare, eliminare un cliente o rimuovere un membro richiede una motivazione ed è sempre una cancellazione logica.

### Scelte tecniche

- **Decide il database.** Non c'è un server mio: il backend è [[supabase|Supabase]], e ogni regola di business sta in [[postgresql|PostgreSQL]]. Ogni tabella ha l'RLS, e le scritture sensibili passano solo da funzioni che controllano chi può fare cosa e in quale stato. Ogni cambio di stato blocca la riga dell'ordine, quindi due invii simultanei diventano un tentativo e un'integrazione, mai due tentativi in attesa.
- **Offline davvero.** Quello che il tecnico fa senza segnale finisce in una coda su IndexedDB e parte da solo quando torna la connessione, dalla pagina o dal service worker. La coda riprende da dove si era fermata, distingue ogni errore (rete, server, sessione, regola, bug) e non scarta mai una prova: ogni operazione del tecnico può arrivare ripetuta e in ritardo senza duplicarsi.
- **Prova fotografica.** Le foto vengono compresse sul dispositivo, conservano l'origine (fotocamera o galleria), l'orario e la posizione, e generano avvisi per l'ufficio, come una foto della galleria precedente all'inizio dell'intervento o una consegna in ritardo. Salgono direttamente su R2 di [[cloudflare|Cloudflare]] tramite URL firmato.
- **Un contratto che non si rompe.** Un telefono può restare giorni con elementi in coda scritti da una versione vecchia dell'app. Per questo le funzioni chiamate dalla coda cambiano solo in modo retrocompatibile, e una versione minima blocca i dispositivi troppo indietro.
- **Costo zero.** Tutto rientra nei piani gratuiti di Supabase, Cloudflare (Pages e R2) e [[github-actions|GitHub Actions]], che fa il backup giornaliero del database e delle foto.

### Test

Il progetto è stato sviluppato in TDD. Nel database, pgTAP verifica ogni policy per ruolo, ogni funzione, ogni stato permesso e ogni codice di errore; Vitest copre quello che il database non raggiunge, come le corse tra invii. I flussi critici girano su [[playwright|Playwright]] contro il backend locale, con un computer per l'ufficio e un telefono emulato per il tecnico: la coppia che invia senza segnale nello stesso momento, il tecnico tolto dall'ordine prima di sincronizzare, l'upload che cade a metà di una foto, lo stesso telefono che passa da un tecnico all'altro e il ciclo di revisione tra le due interfacce.
