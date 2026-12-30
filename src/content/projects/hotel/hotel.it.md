---
title: Hotel MVP
summary: MVP per la gestione delle prenotazioni di piccoli hotel, che riunisce richieste manuali, fogli di calcolo di Booking.com e una chat sul sito dell'hotel in un unico pannello.
---

## Il progetto

**Hotel MVP** è la demo di un sistema di prenotazioni per piccoli hotel, che gestiscono ancora tutto su quaderno o foglio di calcolo. L'idea è digitalizzare questa gestione senza obbligare l'hotel a cambiare modo di lavorare: le richieste continuano ad arrivare dagli stessi canali, solo che ora finiscono tutte nello stesso pannello.

Ci sono tre canali di ingresso, che alimentano tutti lo stesso modello di prenotazione:

1. **Inserimento manuale.** Il dipendente registra la richiesta direttamente nel pannello.
2. **Importazione CSV.** L'hotel esporta l'estratto dall'extranet di Booking.com e lo importa nel sistema, senza bisogno di un'integrazione ufficiale con la piattaforma.
3. **Widget di chat.** Uno script che l'hotel incolla sul proprio sito apre una conversazione guidata con il visitatore e alla fine crea la prenotazione. I casi che il bot non risolve entrano come in sospeso, per la revisione umana.

![[bookings.jpg|Elenco delle prenotazioni del pannello, con filtri per stato e per canale di origine]]

Il progetto ha due repository: un'API in [[express|Express]] con [[typescript|TypeScript]] e un pannello in [[angular|Angular]].

![[login.jpg|Schermata di accesso del pannello, che chiede l'identificativo dell'hotel, l'e-mail e la password]]

### Il pannello

Indicatori del giorno, stato delle camere, attività di check-in e check-out, elenchi di prenotazioni, ospiti, dipendenti, camere e categorie, profilo dell'hotel e una card con il codice del widget pronto da copiare. Le foto delle categorie vengono caricate direttamente dal browser su Cloudinary, con una firma temporanea generata dall'API, e il segreto non esce mai dal server.

![[room-types.jpg|Categorie di camera con foto, prezzo a notte e numero di camere]]

### Scelte tecniche

- **Multi-tenant su un unico database.** Ogni tabella rilevante porta l'`hotelId`, e un middleware garantisce che ogni query resti limitata all'hotel di chi ha effettuato l'accesso. Anche gli ospiti sono isolati per hotel, senza un'anagrafica globale delle persone, il che semplifica il rispetto della LGPD, la legge brasiliana sulla protezione dei dati.
- **Niente stato duplicato.** Una camera conserva solo il suo stato fisico (disponibile, in pulizia, in manutenzione, fuori servizio). Se è occupata in una data, lo si calcola dalle prenotazioni attive, e il numero di camere di una categoria deriva dal conteggio delle camere, per non avere due fonti di verità.
- **Un solo percorso per creare prenotazioni.** I tre canali passano per lo stesso servizio, che verifica la disponibilità della categoria e della camera fisica all'interno di una transazione. Ogni cambio di stato resta in uno storico immutabile, con il dipendente responsabile o il segno di modifica automatica.
- **Modellazione accurata.** [[postgresql|PostgreSQL]] serverless su [[neon|Neon]] con Prisma, id in UUID, enum per ogni campo a valori chiusi ed eliminazione logica nelle entità modificabili.
- **Sicurezza.** JWT in cookie httpOnly con `sameSite`, CORS con origine fissa, Helmet e un rate limit più severo sul login e sulla route pubblica del widget, l'unica aperta senza autenticazione.
- **Organizzazione per dominio.** Sia l'API sia il pannello sono divisi in moduli (hotel, dipendenti, ospiti, camere, categorie, prenotazioni, widget), e ogni servizio dell'API ha test con Vitest.
