---
title: Energin
summary: A real-time dashboard for a micro hydroelectric plant, with data read by sensors on the model, presented at Consórcio Itá's First Clean Energy Fair.
---

## About the project

**Energin** is the dashboard for a micro hydroelectric plant. The project was developed with help from several of the institute's teachers, with the goal of a simple, cheap and replicable model. It works as simply as a turbine or a water wheel: water flows in and spins a turbine that drives the generator. IoT comes right after, with a [[raspberry-pi|Raspberry Pi]] connected to the generator and powered by it. The Pi reads the sensors and exposes the measurements through a small API I wrote for it; the site polls that API every two seconds and shows generation live, so anyone watching the presentation can follow along on their phone. The Raspberry Pi was used in the first tests; at the fair presentation, an [[arduino|Arduino Uno]] with an infrared sensor measuring the turbine's speed took over the readings.

The project won [[feira-energia-limpa-ita|1st place at Consórcio Itá's Science Fair: Energy Circuit]], in the High School category.

### What the dashboard shows

- **Live.** A gauge with the turbine's speed (RPM), power (W), voltage (V) and system status.
- **Operating mode.** Speed ranges map to modes (eco, normal and high), each with its own color, so non-technical visitors can tell at a glance what's going on.
- **Generation summary.** Total energy generated in Wh and kWh, average power and voltage, peak RPM and uptime.
- **History.** An area chart of power over time.

### How it was built

The front end is [[vue|Vue 3]] with [[vite|Vite]] and Bootstrap, designed mobile first. The gauge and the history chart are drawn with [[d3|D3]], with smooth transitions between readings. All communication with the API lives in a single composable that polls, keeps the latest state and flags when the Raspberry Pi goes offline.
