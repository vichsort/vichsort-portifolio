---
title: Escutas
summary: Social network per valutare album, una "Letterboxd della musica", integrata con Spotify.
---

## Il progetto

Da grande critico musicale, facevo fatica a tenere traccia di tutte le recensioni e le discussioni su artisti e album tra i miei amici. In più, mi sono posto la sfida AAAD (An Album A Day), e le nuove funzionalità sono state pensate proprio per questa sfida.

**Escutas** ("ascolti" in portoghese) è un social network per valutare album, nello spirito di Letterboxd, ma per la musica. Si entra con l'account Spotify, si ascolta, si vota brano per brano e si scrive la recensione dell'album. Con il tempo, il profilo diventa un diario d'ascolto, con statistiche, traguardi e un riepilogo del mese.

Il progetto è nato come un piccolo sistema di classifiche in un'app mobile in [[flutter|Flutter]], ed è stato poi riscritto con molte nuove funzionalità, in due repository: un'API in [[flask|Flask]] e un front-end in [[vue|Vue]].

### Cosa si può fare

- **Recensioni.** Voto per brano e voto complessivo, recensioni pubbliche o private e bozze salvate nel browser, con un avviso di conflitto quando esiste più di una versione. Ogni recensione si può esportare come immagine da condividere.
- **Album e artisti.** Pagine di album e artista con discografia, alimentate dall'API di Spotify. Si possono anche aggiungere album che non sono su Spotify e dare loro un voto.
- **Profilo.** Calendario d'ascolto (giorno, mese e anno), serie di giorni consecutivi, livelli, una tier list esportabile e i "platini": un artista diventa platino quando hai recensito tutta la sua discografia, e il profilo mostra i progressi con ciascuno.
- **Wrapped mensile.** Un riepilogo del mese, che crea anche una playlist pubblica su Spotify.
- **Esplora e blog.** Una bolla della community con gli album più votati e un blog con un editor avanzato (Tiptap), in cui si possono citare album e artisti nel mezzo del testo.

### Scelte tecniche

- **Livelli ben separati nell'API.** I controller ricevono la richiesta, gli schemi [[pydantic|Pydantic]] definiscono il contratto di input e output, i service concentrano le regole di business e le query pesanti restano isolate in repository con [[sqlalchemy|SQLAlchemy]], per non creare "god object".
- **Il database fa il lavoro pesante.** Le statistiche e il Wrapped sono aggregati direttamente in [[postgresql|PostgreSQL]], con indici pensati per queste query e `joinedload` per evitare l'N+1. Album e artisti vengono salvati alla prima lettura e sincronizzati con Spotify in seguito, senza usare gli id di Spotify come chiave esterna.
- **Risparmio di quota.** Login con OAuth2 di Spotify, con rinnovo forzato del token negli endpoint critici, e una cache [[redis|Redis]] per ricerche rapide e recensioni, invalidata quando qualcosa cambia.
- **Test.** Test unitari, di integrazione e di infrastruttura con [[pytest|pytest]], con l'API di Spotify simulata tramite mock.
- **Front-end.** [[vue|Vue 3]] con [[vite|Vite]], stato in [[pinia|Pinia]], dati tramite TanStack Query e stile con [[tailwindcss|Tailwind CSS]]. I layout cambiano in base alla route, e le preferenze (tema, griglia o lista, menu aperto) vengono salvate.

![[dark-theme.jpg|Pagina iniziale di Escutas nel tema scuro, con l'album in ascolto e suggerimenti di album]]

### Prossimi passi

La riscrittura è ancora in sviluppo e dovrebbe essere pubblicata a marzo 2027.
