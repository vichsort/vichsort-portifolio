---
title: Bratz
summary: Sistema de gestión para supermercados hecho por el equipo 4Before, del que formé parte, con una API central que escribí y una app de caja en Flutter.
---

## Sobre el proyecto

**Bratz** fue un proyecto del equipo **4Before** en la asignatura de Desarrollo Web III, en el Instituto Federal Catarinense. Su objetivo era un ecosistema de gestión para supermercados de barrio, pensado como varias piezas que se comunican entre sí. Las más destacadas fueron el punto de venta y la propia API.

- **BratzCORE**, la API central, que escribí yo solo.
- **BratzCAIXA**, la app de caja para escritorio en [[flutter|Flutter]].

**BratzCORE** es el centro de todo: crea las cuentas, guarda los datos y sirve a todas las demás partes.

### La caja

**BratzCAIXA**, en [[flutter|Flutter]] ([[dart|Dart]]), es la pantalla del cajero, con inicio de sesión, búsqueda de productos por código o nombre, carrito con totales, vuelto y comprobante, registro de clientes con descuento, creación de productos y descuentos y una pantalla de finanzas. Todo pasa por la API. Funciona como un punto de venta completo, con configuraciones operativas.

![[dashboard.jpg|Pantalla inicial de BratzCAIXA, con bloques para Sistema, Productos, Finanzas, Clientes y Configuración]]

### Qué cubre la API

- **Cuentas y permisos.** Inicio de sesión por JWT y cuentas con privilegios por área, verificados por decoradores (`@token_required`, `@admin_required`), para que el cajero y el gerente vean cosas distintas.
- **Registros.** Productos (con herramientas de precios y descuentos por categoría), clientes y proveedores.
- **Inventario.** Entradas y salidas vinculadas a las ventas, para que el stock baje solo con cada venta registrada. La baja bloquea la fila del stock y solo ocurre si hay cantidad suficiente, así que dos ventas simultáneas nunca dejan el stock en negativo.
- **Finanzas.** Registro de ventas con los artículos vendidos, ventas por caja, resúmenes diarios y mensuales e informes de flujo de ventas, medios de pago y margen de ganancia.

### Cómo se hizo

[[flask|Flask]] con blueprints por dominio bajo el prefijo `/bratz`, [[sqlalchemy|SQLAlchemy]] sobre [[postgresql|PostgreSQL]], respuestas en un formato estandarizado y manejo de errores centralizado. Un seeder llena la base con datos realistas para probar los clientes de la API desde el primer día.

### El sitio

Después revitalicé los dos repositorios (el contrato de la venta calculado en el servidor, una especificación [[openapi|OpenAPI]], pruebas con [[pytest|pytest]] contra un [[postgresql|PostgreSQL]] real, una imagen [[docker|Docker]] y CI en [[github-actions|GitHub Actions]]) e hice el [sitio de presentación de 4Before](https://4before-ifc.github.io/). Muestra qué es Bratz, cómo funciona, con capturas y un video de la app real, la ingeniería detrás y quién hizo qué, en inglés y portugués.

El sitio está hecho con [[sveltekit|SvelteKit]] y [[svelte|Svelte 5]] en [[typescript|TypeScript]], prerrenderizado como estático para GitHub Pages, con animaciones de scroll en [[gsap|GSAP]] que se desactivan cuando el sistema pide menos movimiento y pruebas de extremo a extremo en [[playwright|Playwright]].
