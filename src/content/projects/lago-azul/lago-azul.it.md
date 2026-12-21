---
title: Lago Azul
summary: Pannello di analisi e previsione delle piogge in Santa Catarina, con 16 anni di dati dell'INMET e previsioni a 12 mesi con un modello SARIMA.
---

## Il progetto

**Lago Azul** riunisce lo storico delle piogge di Santa Catarina in un unico posto e prova a vedere cosa arriverà. Acquisisce i dati [[open-data|aperti]] delle stazioni automatiche dell'INMET, l'istituto di meteorologia del Brasile (24 stazioni, da Chapecó alla costa, tra il 2009 e il 2024), salva tutto in un database relazionale ed espone statistiche e previsioni in un'API, consumata da un pannello web.

### Cosa fa

- **Acquisizione in batch.** Un comando legge in una volta tutti i CSV annuali dell'INMET, pulisce il formato (intestazioni di metadati, virgola decimale, letture orarie) e salva i dati giornalieri in [[postgresql|PostgreSQL]], con lo schema versionato tramite migrazioni.
- **Statistiche.** Dati giornalieri paginati, pioggia cumulata per anno e per mese e il giorno più piovoso di ogni città.
- **Previsione.** Per qualsiasi città con uno storico sufficiente, un modello SARIMA proietta la pioggia dei 12 mesi successivi.
- **Pannello.** In [[vue|Vue]] con [[vite|Vite]], con grafici di cumulato annuale, cumulato mensile e previsione disegnati con [[d3|D3]], e uno script che avvia insieme back-end e front-end e apre il browser.

![[charts.jpg|Grafici delle precipitazioni mensili, annuali e della previsione per i prossimi 12 mesi a Florianópolis]]

### Scelte tecniche

- **Perché SARIMA.** La pioggia ha una forte stagionalità annuale, e la componente stagionale del modello è fatta apposta. È anche interpretabile (si può capire perché è arrivato a una previsione) e funziona bene con pochi anni di dati, senza bisogno di decine di variabili. I parametri vengono scelti automaticamente da `auto_arima`, con pandas e statsmodels sotto.
- **Previsione in cache.** Adattare il modello è lento, quindi la previsione viene generata su richiesta (via `POST` o da terminale), resta in cache con un tempo di vita configurabile e viene letta all'istante con il `GET`.
- **API organizzata.** In [[flask|Flask]] con application factory, blueprint versionato (`/api/v1`), [[sqlalchemy|SQLAlchemy]] e un livello di servizi che separa acquisizione e previsione dalle route.

### Prossimi passi

Il progetto viene riscritto sulla piattaforma [[databricks|Databricks]], portando acquisizione e modellazione in una vera architettura dati.
