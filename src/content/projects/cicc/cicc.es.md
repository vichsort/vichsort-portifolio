---
title: CICC
summary: Calculadora de huella de carbono para tótems de autoservicio, que convierte el trayecto de cada persona en árboles por plantar.
---

## Sobre el proyecto

La **CICC** (*Calculadora de Impacto de Carbono*) es un sistema de tótem interactivo hecho en una alianza entre el Consórcio Itá y el Instituto Federal Catarinense, campus Concórdia. Quien pasa por el tótem registra cómo llegó: la distancia, el vehículo, el combustible y cuántas personas iban juntas. El sistema calcula el CO₂ de ese trayecto y lo suma en un panel en vivo, que muestra cuántos árboles harían falta para compensar las emisiones, a razón de 7 árboles por tonelada.

### Cómo funciona

- **Cálculo parametrizado.** Los factores de emisión (kg de CO₂ por persona y kilómetro) varían según la categoría del vehículo (auto, moto, minibús, autobús urbano o de larga distancia), el combustible (gasolina, flex, etanol, diésel, biodiésel) y la ocupación. Un auto con cinco personas emite, por persona, una quinta parte de lo que emite con una.
- **Panel en vivo.** Total de CO₂, distancia recorrida, árboles para compensar y gráficos de vehículos y combustibles dibujados con [[d3|D3.js]].
- **Hecho para tótem.** Funciona a pantalla completa en el modo quiosco del navegador, con los atajos de salida bloqueados y una interfaz pensada para el tacto. Tras 60 segundos sin interacción, vuelve a la pantalla de inicio.
- **Exportación de datos.** Tocar cinco veces el logo del consorcio abre una descarga en CSV protegida por PIN. Los datos también salen por un script de línea de comandos o por un endpoint en la red local.

![[form.jpg|Formulario del tótem, con botones para distancia, vehículo, combustible y número de personas]]

### Arquitectura

El backend en [[flask|Flask]] sigue capas (ruta, servicio, adaptador de base de datos), con validación de entrada por [[pydantic|Pydantic]] y tipado estricto. El almacenamiento alterna por configuración entre [[sqlite|SQLite]] en modo WAL, que resiste cortes de energía en el tótem, y [[postgresql|PostgreSQL]]. En producción, el propio Flask sirve el build de [[vue|Vue 3]] detrás de Waitress, sin Docker. Un único script levanta el servidor y abre el navegador en modo quiosco, en Windows o en Linux.

![[charts.jpg|Panel con los árboles para compensar y los gráficos de vehículos y combustibles usados]]

### Mi parte

Hice el proyecto con Gabriel Jappe y Gustavo Peretti. Me encargué del frontend en [[vue|Vue]]: la conexión con la API, los gráficos en D3 y la traducción de los tipos de vehículo y combustible. También adapté el sistema a la identidad del consorcio y creé la exportación a hoja de cálculo. Estuvo disponible en dos eventos dentro del IFC y en otros eventos organizados por el Consórcio Itá, expuesto en un tótem interactivo. Un año después, retomé el proyecto y añadí la capa de servicio con SQLite y PostgreSQL, los schemas de Pydantic, las rutas de PIN y exportación, los composables de inactividad, el servidor Waitress y los scripts de modo quiosco.
