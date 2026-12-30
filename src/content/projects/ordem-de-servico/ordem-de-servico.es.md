---
title: Orden de Servicio
summary: Sistema de órdenes de servicio para una instaladora de cámaras, con un panel para la oficina y una app que el técnico usa sin señal, con prueba fotográfica de cada servicio.
---

## Sobre el proyecto

**Orden de Servicio** es un sistema hecho a medida, como freelance, para una instaladora de cámaras y cableado que lo controlaba todo en papel y por WhatsApp. Resuelve dos problemas: saber dónde está cada orden, quién está en ella y qué está atrasado, y tener prueba de que el servicio se hizo, con fotos tomadas en el lugar. Lo hice solo, de la base de datos a la app. Al ser un proyecto de cliente, el código es privado y aquí va solo una visión general.

Son dos interfaces en la misma PWA, con [[react|React]], [[typescript|TypeScript]], [[vite|Vite]] y [[tailwindcss|Tailwind CSS]]:

- **Oficina.** En la computadora y siempre en línea: clientes, creación y asignación de órdenes, revisión de las ejecuciones con sus fotos, aprobación o rechazo con motivo, historial y un dashboard con los contadores.
- **Técnico.** En el celular, instalable y hecha para trabajar sin señal: las órdenes asignadas, el inicio del servicio, el informe, los materiales y las fotos de la cámara o de la galería.

El sistema nació multiempresa, para poder ofrecerse a otras empresas después del primer cliente.

### El ciclo de una orden

La oficina abre la orden, que se numera por empresa y se asigna a una pareja de técnicos. La pareja la inicia, la ejecuta y la envía; la oficina la aprueba o la rechaza con justificación, y el rechazo vuelve a la pareja sin borrar el intento anterior. Después del envío, los técnicos todavía pueden mandar complementos, que se suman al intento en lugar de sobrescribirlo. Nada desaparece de la base de datos: cancelar, rechazar, eliminar un cliente o quitar a un miembro exige un motivo y siempre es un borrado lógico.

### Decisiones técnicas

- **La base de datos decide.** No hay servidor propio: el backend es [[supabase|Supabase]], y toda regla de negocio vive en [[postgresql|PostgreSQL]]. Cada tabla tiene RLS, y la escritura sensible solo pasa por funciones que comprueban quién puede hacer qué y en qué estado. Cada cambio de estado bloquea la fila de la orden, así que dos envíos simultáneos se vuelven un intento y un complemento, nunca dos intentos pendientes.
- **Offline de verdad.** Lo que el técnico hace sin señal va a una cola en IndexedDB y se envía solo cuando vuelve la conexión, desde la página o desde el service worker. La cola retoma donde se detuvo, separa cada error (red, servidor, sesión, regla, bug) y nunca descarta una prueba: toda operación del técnico acepta llegar repetida y fuera de tiempo sin duplicarse.
- **Prueba fotográfica.** Las fotos se comprimen en el dispositivo, guardan su origen (cámara o galería), la hora y la ubicación, y generan alertas para la oficina, como una foto de la galería anterior al inicio del servicio o una entrega fuera de plazo. Suben directo a R2 de [[cloudflare|Cloudflare]] por URL firmada.
- **Un contrato que no se rompe.** Un celular puede pasar días con elementos en la cola grabados por una versión vieja de la app. Por eso, las funciones que llama la cola solo cambian de forma retrocompatible, y una versión mínima bloquea los dispositivos demasiado desactualizados.
- **Costo cero.** Todo cabe en los planes gratuitos de Supabase, Cloudflare (Pages y R2) y [[github-actions|GitHub Actions]], que hace el respaldo diario de la base de datos y de las fotos.

### Pruebas

El proyecto se hizo con TDD. En la base de datos, pgTAP comprueba cada policy por rol, cada función, cada estado permitido y cada código de error; Vitest cubre lo que la base de datos no alcanza, como las carreras entre envíos. Los flujos críticos corren en [[playwright|Playwright]] contra el backend local, con una computadora para la oficina y un celular emulado para el técnico: la pareja enviando sin señal al mismo tiempo, el técnico quitado de la orden antes de sincronizar, la subida que se corta en medio de una foto, el mismo celular pasando de un técnico a otro y el ciclo de revisión entre las dos interfaces.
