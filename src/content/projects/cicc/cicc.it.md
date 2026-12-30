---
title: CICC
summary: Calcolatore dell'impronta di carbonio per totem self-service, che trasforma il tragitto di ogni persona in alberi da piantare.
---

## Il progetto

La **CICC** (*Calculadora de Impacto de Carbono*, Calcolatore di Impatto di Carbonio) è un sistema per totem interattivo nato da una collaborazione tra il Consórcio Itá e l'Instituto Federal Catarinense, campus Concórdia. Chi passa dal totem registra come è arrivato: la distanza, il veicolo, il carburante e quante persone erano con lui. Il sistema calcola la CO₂ di quel tragitto e la somma in un pannello in tempo reale, che mostra quanti alberi servirebbero per compensare le emissioni, a un tasso di 7 alberi per tonnellata.

### Come funziona

- **Calcolo parametrizzato.** I fattori di emissione (kg di CO₂ per persona e chilometro) variano in base alla categoria del veicolo (auto, moto, minibus, autobus urbano o da viaggio), al carburante (benzina, flex, etanolo, diesel, biodiesel) e all'occupazione. Un'auto con cinque persone emette, per persona, un quinto di quanto emette con una.
- **Pannello in tempo reale.** CO₂ totale, distanza percorsa, alberi da compensare e grafici di veicoli e carburanti disegnati con [[d3|D3.js]].
- **Pensato per il totem.** Gira a schermo intero nella modalità kiosk del browser, con le scorciatoie di uscita bloccate e un'interfaccia pensata per il touch. Dopo 60 secondi senza interazione, torna alla schermata iniziale.
- **Esportazione dei dati.** Toccare cinque volte il logo del consorzio apre un download CSV protetto da PIN. I dati si possono esportare anche con uno script da riga di comando o da un endpoint sulla rete locale.

![[form.jpg|Modulo del totem, con pulsanti per distanza, veicolo, carburante e numero di persone]]

### Architettura

Il backend in [[flask|Flask]] è a livelli (route, servizio, adattatore del database), con validazione dell'input tramite [[pydantic|Pydantic]] e tipizzazione rigorosa. L'archiviazione passa, a seconda della configurazione, tra [[sqlite|SQLite]] in modalità WAL, che regge le interruzioni di corrente al totem, e [[postgresql|PostgreSQL]]. In produzione, è Flask stesso a servire la build di [[vue|Vue 3]] dietro Waitress, senza Docker. Un unico script avvia il server e apre il browser in modalità kiosk, su Windows o su Linux.

![[charts.jpg|Pannello con gli alberi da piantare per compensare e i grafici di veicoli e carburanti usati]]

### La mia parte

Ho realizzato il progetto con Gabriel Jappe e Gustavo Peretti. Mi sono occupato del frontend in [[vue|Vue]]: la connessione con l'API, i grafici in D3 e la traduzione dei tipi di veicolo e carburante. Ho anche adattato il sistema all'identità del consorzio e creato l'esportazione in foglio di calcolo. È stato disponibile in due eventi all'interno dell'IFC e in altri eventi organizzati dal Consórcio Itá, esposto su un totem interattivo. Un anno dopo, ho ripreso il progetto aggiungendo il livello di servizio con SQLite e PostgreSQL, gli schemi Pydantic, le route per PIN ed esportazione, i composable di inattività, il server Waitress e gli script per la modalità kiosk.
