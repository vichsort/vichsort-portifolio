---
title: PlantE
summary: Identificazione botanica da foto per chi coltiva in casa, con cure guidate e una base aperta della flora brasiliana costruita con la citizen science.
---

## Il progetto

**PlantE** ("più che nel suolo") trasforma la fotocamera del cellulare in un tutor per le piante. Si fotografa una pianta e si ricevono il nome scientifico e comune, la famiglia botanica e una scheda completa della specie. Da lì, la pianta entra in un giardino virtuale con promemoria per annaffiature e potature, allerte meteo e diagnosi di parassiti e malattie.

Dietro c'è un obiettivo più grande, di cui si parla poco: combattere la cecità botanica e costruire un database [[open-data|aperto]] della flora domestica brasiliana. Ogni identificazione confermata viene anonimizzata e diventa un dato georeferenziato che ricercatori, scuole e iniziative ESG possono usare.

È il mio progetto preferito, e lo sto riscrivendo da zero. Nella nuova versione, l'API espone già autenticazione, profilo e identificazione; il giardino, la diagnosi e l'agenda delle cure esistono già nel dominio e stanno ancora ricevendo le loro route.

### Il motore di consenso

Nessuna API di [[computer-vision|visione artificiale]] ci prende sempre, quindi PlantE ne interroga due insieme, Kindwise e PlantNet, e una policy di dominio decide il risultato:

- **Stessa specie:** la confidenza finale è la media ponderata delle due (60% Kindwise, 40% PlantNet).
- **Stesso genere, specie diverse:** vince la più sicura, e il risultato viene segnato come a bassa confidenza.
- **Disaccordo totale:** vince Kindwise, a meno che PlantNet non sia più sicura di almeno 20 punti.
- **Una delle fonti fallisce:** l'altra decide da sola.

Poi [[gemini|Gemini]] arricchisce la specie con una scheda in portoghese, accessibile ai non esperti e abbastanza dettagliata per chi fa ricerca.

### Architettura

Il backend, in [[python|Python]] con [[fastapi|FastAPI]], segue un'architettura esagonale (ports and adapters). Il dominio ha entità, value object (confidenza, serie di giorni di cura, piano di abbonamento, coordinate), policy e più di venti casi d'uso, senza importare nulla di infrastruttura. Tutto ciò che è esterno entra da una porta con un adattatore:

- **IA:** Kindwise, PlantNet e Gemini
- **Persistenza:** [[postgresql|PostgreSQL]] con [[sqlalchemy|SQLAlchemy]] asincrono e Alembic
- **Cache e token:** [[redis|Redis]]
- **Immagini ed email:** S3 e SES, su [[aws|AWS]]
- **Meteo e geocodifica:** Open-Meteo e Nominatim
- **Notifiche push:** [[firebase|Firebase]] Cloud Messaging

L'iniezione delle dipendenze sta in un container dedicato. Gli eventi di dominio escono tramite un publisher che usa [[celery|Celery]], e i worker si occupano dei promemoria e dell'anonimizzazione dei campioni dopo 30 giorni, in modo idempotente. Una policy di abbonamento separa il piano gratuito, con un limite di piante e di identificazioni giornaliere, da quello a pagamento, che sblocca l'analisi approfondita con l'IA. Per il coinvolgimento, ci sono traguardi e serie di cura.

### Dal prototipo alla versione attuale

La prima versione, del 2025, era un backend in [[flask|Flask]] su un'istanza EC2, con un'app in [[flutter|Flutter]] organizzata in feature con Cubit (autenticazione, giardino, scheda della pianta e profilo), ognuna con stato, schermate, servizi e widget propri. L'app aveva già il login con archiviazione sicura del token, le notifiche push con Firebase Cloud Messaging, la posizione per il meteo, l'analisi approfondita e il controllo della salute della pianta. Ha validato l'idea (identificazione, giardino virtuale, notifiche e traguardi) e ha mostrato i limiti di una struttura accoppiata. La riscrittura ha sostituito Flask con FastAPI asincrono, l'identificatore unico con il motore di consenso e l'organizzazione a livelli con l'architettura esagonale.

Il sito dimostrativo, in [[react|React]] con [[tailwindcss|Tailwind]] e Framer Motion e pubblicato su [[cloudflare|Cloudflare]], presenta l'iniziativa con una call to action. Mostra le funzionalità, i motivi del progetto, la tecnologia dietro, la proposta open source e i fronti di collaborazione con università, scuole e investitori ESG, con un modulo di contatto.

Oggi il sistema sta diventando più robusto, soprattutto nell'analisi dei dati. Si sta sviluppando l'idea di analizzare i dati insieme a dati liberamente utilizzabili forniti da istituzioni partner della regione di Santa Catarina.
