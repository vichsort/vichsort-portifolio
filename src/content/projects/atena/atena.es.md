---
title: Atena
summary: Sistema de gestión educativa para redes de enseñanza, con API, panel web y un módulo que funciona sin internet.
---

## Sobre el proyecto

**Atena** es un sistema de gestión educativa hecho a medida, como trabajo freelance, en colaboración con Gabriel Dalle Laste. Atiende a toda la red de enseñanza, con la gestión de escuelas, grupos, profesores y alumnos, y también la parte administrativa que suele quedar en hojas de cálculo sueltas. Al ser un proyecto de cliente, el código es privado y aquí va solo una visión general.

El sistema se compone de varias partes:

- **Lambda, la API.** En [[nodejs|Node.js]] con [[express|Express]] y [[postgresql|PostgreSQL]], organizada en rutas, controllers, services y models, con validación de entrada en Zod.
- **Beta, el panel web.** En [[react|React]] con [[typescript|TypeScript]] y [[vite|Vite]], usado por la secretaría de educación, las escuelas y los profesores.
- **Gama, el sistema offline.** En [[react|React]] con [[typescript|TypeScript]]. Una versión para escuelas con internet inestable, que guarda los datos en el navegador y se sincroniza con la API cuando vuelve la conexión.
- **Guard, los indicadores para los padres.** En [[react|React]] con [[typescript|TypeScript]]. Un sistema de indicadores y notas para que los responsables conozcan los puntos fuertes y débiles de los alumnos.
- **Atena, la app de enseñanza.** En [[flutter|Flutter]], una aplicación pensada en la gamificación y el aprendizaje, 100% enfocada en el estudiante, integrada con los demás sistemas para entregar indicadores y datos con los que armar dashboards y guías intuitivas, usando técnicas conocidas de la neurociencia para estimular el aprendizaje.

### Qué cubre

- **Censo escolar.** Recolección y verificación de los datos de escuelas, grupos, profesores y matrículas, además de la exportación en el formato exigido.
- **Vida escolar.** Calendario, avisos, evaluaciones, boletín de notas, planes de clase y asistencia.
- **Gestión.** Inventario central, del que dependen la biblioteca y el comedor escolar (menús e ingredientes según el programa brasileño PNAE), patrimonio con responsables, transporte escolar y personal.
- **Competencias.** Campeonatos con fases, rondas y bloques de preguntas, y una parte de gamificación.
- **Paneles.** Un asistente que arma gráficos personalizados sobre los datos de la red y los exporta en PDF.

### Decisiones técnicas

- **Organización por dominio.** El panel separa el código por módulo de negocio (biblioteca, comedor, censo...), no por capa técnica. Cada módulo reúne páginas, componentes, llamadas a la API, hooks y tipos, y la regla se impone con lint (`eslint-plugin-boundaries`) y está documentada en un ARCHITECTURE.md. Las piezas genéricas, como formulario, tabla, wizard y confirmación, quedan en un `shared` común.
- **Offline de verdad.** Gama ejecuta PostgreSQL dentro del navegador con PGlite, se instala como PWA y se comunica con una ruta `/sync` de la API, así que funciona en la escuela sin red y no solo como caché de lectura.
- **Seguridad y trazabilidad.** Autenticación por JWT en cookie, rate limiting, Helmet, logs estructurados con Pino y una pista de auditoría en las tablas principales.
- **Infraestructura.** Archivos y el archivado del año lectivo en S3, correos por SES (ambos de [[aws|AWS]]), notificaciones por [[firebase|Firebase]], actualización en tiempo real por WebSocket y tareas programadas con node-cron.

### Mi parte

Escribí la mayor parte de la API y del panel web: el modelado y los endpoints de los módulos, el flujo de autenticación, el censo, el constructor de gráficos y la arquitectura por módulos del frontend. En el sistema offline, implementé la sincronización sobre la base que Gabriel había comenzado.
