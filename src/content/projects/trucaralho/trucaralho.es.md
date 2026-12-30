---
title: trucaralho
summary: App de juegos de cartas en Flutter, del truco al póker, que empezó como marcador de fichas y se está reescribiendo sobre un motor de truco en Dart puro.
---

## Sobre el proyecto

**trucaralho** (truco + *baralho*, "baraja" en portugués) es una app de juegos de cartas para jugar con amigos: truco, blackjack, fodinha y póker, con apuestas en fichas virtuales, sin dinero real. Pasó por tres versiones, y cada una subió un escalón.

### Primera versión: el marcador

La primera versión, de mayo de 2025, hecha en [[flutter|Flutter]] con un compañero, era una compañera de mesa: se jugaba con la baraja física, y la app se encargaba de las fichas, las apuestas, el marcador y el historial de cada uno de los cuatro juegos, con una guía de reglas para cada uno. Yo me encargué de la lógica: las apuestas, el historial, el póker y la organización en módulos, uno por juego.

### Segunda versión: el truco jugable

En la segunda, en julio y agosto de 2025, ya con un grupo más grande, el truco se convirtió en un juego de verdad contra el celular. Cartas en la mesa, canto de truco, seis, nueve y doce, notificaciones y vibración, y partidas anteriores guardadas para retomarlas después.

### La reescritura

Ahora estoy reescribiendo el proyecto solo, empezando por lo que faltaba en las otras versiones: un motor de reglas sólido. El núcleo es [[dart|Dart]] puro, sin depender de Flutter, y la interfaz viene después.

- **Truco Paulista completo.** Partidas de 2 o 4 jugadores en parejas, baraja de 40 cartas con vira y manillas, bazas y empates, mano de once, marcador y toda la negociación del truco.
- **Motor genérico.** El ciclo de vida, las acciones, el estado y la serialización son abstractos, para que otros juegos de cartas reutilicen la misma base. El estado se valida en cada acción y se puede guardar y restaurar, con versión.
- **Piezas separadas.** La IA (una aleatoria y una básica), el historial de la partida y la persistencia local quedan fuera del motor, detrás de interfaces, y una capa de aplicación arma partidas 1v1 y 2v2 con jugadores, parejas e IA.
- **Calidad.** Análisis estático estricto, pruebas unitarias y de punta a punta y CI en [[github-actions|GitHub Actions]].
