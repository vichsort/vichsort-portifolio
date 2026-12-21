---
title: Next Signage
summary: Piattaforma brasiliana di digital signage che registra player su Raspberry Pi e mostra su di essi playlist di immagini e video.
---

## Il progetto

**Next Signage** è una piattaforma di digital signage, quegli schermi con avvisi e contenuti sparsi per corridoi, reception e negozi. Ogni schermo è collegato a un player a basso costo realizzato con [[raspberry-pi|Raspberry Pi]]. Da un pannello web, l'amministratore registra i player, crea playlist di immagini e video e decide cosa mostra ogni schermo e per quanto tempo.

Il progetto è nato in un gruppo di compagni dell'Instituto Federal Catarinense ed è diventato ricerca. L'ho presentato alla [[sinalizacao-digital|XV Mostra di Iniziazione Scientifica]] del campus. Inoltre, è stato pubblicato e presentato come articolo negli atti di **Latinoware 2025**, il congresso latinoamericano di software libero e tecnologie aperte ([[sinalizacao-latinoware|leggi l'articolo]]).

### Come funziona

- **Pannello amministrativo.** Registrazione e login degli amministratori, con conferma via email e recupero della password. Dal pannello si registrano i player, si caricano i contenuti e si creano le playlist, con un tempo di visualizzazione per elemento e il riordino con trascinamento.
- **Player.** Ogni Raspberry Pi esegue, su [[linux|Linux]], un client in [[python|Python]] che recupera la playlist associata e riproduce i contenuti in sequenza, a schermo intero.
- **Invio delle playlist.** Un modulo a parte si occupa di portare i file dal server al player e di mantenere sincronizzati i due lati.

![[dashboard.jpg|Pannello con i dispositivi registrati, lo stato di ognuno, la playlist, l'IP e la descrizione]]

### Architettura

Il back-end è in [[php|PHP]] puro, senza framework, con un router proprio che smista ogni richiesta a un controller, e i livelli di service, DAO e model separano le regole di business dall'accesso al database ([[mysql|MariaDB]], tramite PDO). Il front-end è HTML, CSS e [[javascript|JavaScript]] senza librerie pesanti, per funzionare bene anche su hardware modesto.

### La mia parte

Ho partecipato all'inizio del progetto, al prototipo del modulo di invio delle playlist, gettando le basi per il caricamento dei file sul player, la lettura della cartella dei contenuti nel Debian del Raspberry Pi e la sostituzione delle immagini vecchie con quelle nuove a ogni invio. Oggi non sono più nello sviluppo quotidiano, ma continuo a seguire il progetto, che resta attivo e in evoluzione con il team.
