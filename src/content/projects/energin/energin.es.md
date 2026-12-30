---
title: Energin
summary: Panel en tiempo real de una micro central hidroeléctrica, con los datos leídos por sensores en la maqueta, presentado en la Primera Feria de Energía Limpia del Consórcio Itá.
---

## Sobre el proyecto

**Energin** es el panel de una micro central hidroeléctrica. El proyecto se desarrolló con la ayuda de varios profesores del instituto, con el objetivo de una maqueta simple, barata y replicable. Su funcionamiento es tan simple como el de una turbina o una rueda hidráulica: el agua entra y hace girar una turbina que mueve el generador. El IoT entra justo después, con una [[raspberry-pi|Raspberry Pi]] conectada al generador y alimentada por él. La Raspberry lee los sensores y expone las mediciones en una pequeña API que escribí para ella; el sitio consulta esa API cada dos segundos y muestra la generación en vivo, para que quien mire la presentación pueda seguirla desde el celular. La Raspberry Pi se usó en las primeras pruebas; en la presentación de la feria, la lectura quedó a cargo de un [[arduino|Arduino Uno]] con un sensor infrarrojo que medía la rotación de la turbina.

El proyecto obtuvo el [[feira-energia-limpa-ita|1.er lugar en la Feria de Ciencias: Circuito de la Energía del Consórcio Itá]], en la categoría de Enseñanza Media.

### Qué muestra el panel

- **En vivo.** Un velocímetro con la rotación de la turbina (RPM), la potencia (W), la tensión (V) y el estado del sistema.
- **Modo de operación.** Los rangos de rotación se convierten en modos (económico, normal y alto), cada uno con su color, para que cualquiera entienda de un vistazo lo que está pasando.
- **Resumen de la generación.** Energía total generada en Wh y kWh, potencia y tensión medias, pico de RPM y tiempo de funcionamiento.
- **Historial.** Un gráfico de área de la potencia a lo largo del tiempo.

### Cómo se hizo

El front-end está en [[vue|Vue 3]] con [[vite|Vite]] y Bootstrap, pensado primero para la pantalla del celular. El velocímetro y el gráfico del historial se dibujan con [[d3|D3]], con una transición suave entre lecturas. Toda la comunicación con la API está en un único composable, que hace el polling, guarda el último estado y avisa cuando la Raspberry Pi se desconecta.
