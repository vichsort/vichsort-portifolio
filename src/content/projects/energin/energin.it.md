---
title: Energin
summary: Pannello in tempo reale di una micro centrale idroelettrica, con i dati letti dai sensori sul plastico, presentato alla Prima Fiera dell'Energia Pulita del Consórcio Itá.
---

## Il progetto

**Energin** è il pannello di una micro centrale idroelettrica. Il progetto è stato sviluppato con l'aiuto di diversi insegnanti dell'istituto, con l'obiettivo di un plastico semplice, economico e replicabile. Il funzionamento è semplice come quello di una turbina o di una ruota idraulica: l'acqua entra e fa girare una turbina che muove il generatore. L'IoT arriva subito dopo, con un [[raspberry-pi|Raspberry Pi]] collegato al generatore e alimentato da esso. Il Raspberry legge i sensori ed espone le misure in una piccola API che ho scritto apposta; il sito interroga questa API ogni due secondi e mostra la produzione in tempo reale, così chi guarda la presentazione può seguirla dal cellulare. Il Raspberry Pi è stato usato nei primi test; alla presentazione della fiera, la lettura è passata a un [[arduino|Arduino Uno]] con un sensore a infrarossi che misurava la rotazione della turbina.

Il progetto ha ottenuto il [[feira-energia-limpa-ita|1° posto alla Fiera della Scienza: Circuito dell'Energia del Consórcio Itá]], nella categoria Scuola Superiore.

### Cosa mostra il pannello

- **In tempo reale.** Un tachimetro con la rotazione della turbina (RPM), la potenza (W), la tensione (V) e lo stato del sistema.
- **Modalità di funzionamento.** Le fasce di rotazione diventano modalità (economica, normale e alta), ognuna con il suo colore, perché chiunque capisca a colpo d'occhio cosa sta succedendo.
- **Riepilogo della produzione.** Energia totale prodotta in Wh e kWh, potenza e tensione medie, picco di RPM e tempo di funzionamento.
- **Storico.** Un grafico ad area della potenza nel tempo.

### Come è stato fatto

Il front-end è in [[vue|Vue 3]] con [[vite|Vite]] e Bootstrap, pensato prima di tutto per lo schermo del cellulare. Il tachimetro e il grafico dello storico sono disegnati con [[d3|D3]], con una transizione fluida tra una lettura e l'altra. Tutta la comunicazione con l'API sta in un unico composable, che fa il polling, conserva l'ultimo stato e avvisa quando il Raspberry Pi va offline.
