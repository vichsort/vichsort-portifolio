---
title: Hotel MVP
summary: MVP de gestión de reservas para hoteles pequeños, que reúne pedidos manuales, hojas de cálculo de Booking.com y un chat en el sitio del hotel en un solo panel.
---

## Sobre el proyecto

**Hotel MVP** es la demostración de un sistema de reservas para hoteles pequeños, que todavía llevan todo en cuaderno u hoja de cálculo. La idea es digitalizar ese control sin obligar al hotel a cambiar su forma de trabajar: los pedidos siguen llegando por los mismos canales, solo que ahora caen todos en el mismo panel.

Son tres canales de entrada, todos alimentando el mismo modelo de reserva:

1. **Registro manual.** El empleado carga el pedido directamente en el panel.
2. **Importación de CSV.** El hotel exporta el extracto de la extranet de Booking.com y lo importa en el sistema, sin necesidad de una integración oficial con la plataforma.
3. **Widget de chat.** Un script que el hotel pega en su propio sitio abre una conversación guiada con el visitante y crea la reserva al final. Los casos que el bot no resuelve entran como pendientes, para revisión humana.

![[bookings.jpg|Lista de reservas del panel, con filtros por estado y por canal de origen]]

El proyecto tiene dos repositorios: una API en [[express|Express]] con [[typescript|TypeScript]] y un panel en [[angular|Angular]].

![[login.jpg|Pantalla de inicio de sesión del panel, que pide el identificador del hotel, el correo y la contraseña]]

### El panel

Indicadores del día, estado de las habitaciones, actividad de check-in y check-out, listas de reservas, huéspedes, empleados, habitaciones y categorías, perfil del hotel y una tarjeta con el código del widget listo para copiar. Las fotos de las categorías se suben directamente desde el navegador a Cloudinary, con una firma temporal generada por la API, y el secreto nunca sale del servidor.

![[room-types.jpg|Categorías de habitación con foto, precio por noche y cantidad de habitaciones]]

### Decisiones técnicas

- **Multi-tenant en una sola base.** Toda tabla relevante lleva el `hotelId`, y un middleware garantiza que cada consulta quede restringida al hotel de quien inició sesión. Los huéspedes también quedan aislados por hotel, sin un registro global de personas, lo que facilita cumplir la LGPD, la ley brasileña de protección de datos.
- **Nada de estado duplicado.** Una habitación guarda solo su estado físico (disponible, en limpieza, en mantenimiento, fuera de servicio). Si está ocupada en una fecha, eso se calcula a partir de las reservas activas, y la cantidad de habitaciones de una categoría sale del conteo de habitaciones, para que no haya dos fuentes de verdad.
- **Un solo camino para crear reservas.** Los tres canales pasan por el mismo servicio, que verifica la disponibilidad de la categoría y de la habitación física dentro de una transacción. Cada cambio de estado queda en un historial inmutable, con el empleado responsable o la marca de cambio automático.
- **Modelado cuidadoso.** [[postgresql|PostgreSQL]] serverless en [[neon|Neon]] con Prisma, ids en UUID, enums para todo campo de valores cerrados y borrado lógico en las entidades editables.
- **Seguridad.** JWT en cookie httpOnly con `sameSite`, CORS con origen fijo, Helmet y un rate limit más estricto en el login y en la ruta pública del widget, que es la única abierta sin autenticación.
- **Organización por dominio.** Tanto la API como el panel se dividen en módulos (hotel, empleados, huéspedes, habitaciones, categorías, reservas, widget), y cada servicio de la API tiene pruebas con Vitest.
