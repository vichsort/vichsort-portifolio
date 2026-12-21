---
title: Lago Azul
summary: Panel de análisis y previsión de lluvias en Santa Catarina, con 16 años de datos del INMET y previsiones a 12 meses con un modelo SARIMA.
---

## Sobre el proyecto

**Lago Azul** reúne el historial de lluvias de Santa Catarina en un solo lugar e intenta ver lo que viene. Ingiere los datos [[open-data|abiertos]] de las estaciones automáticas del INMET, el instituto de meteorología de Brasil (24 estaciones, de Chapecó al litoral, entre 2009 y 2024), guarda todo en una base relacional y expone estadísticas y previsiones en una API, consumida por un panel web.

### Qué hace

- **Ingesta por lotes.** Un comando lee de una vez todos los CSV anuales del INMET, limpia el formato (encabezados de metadatos, coma decimal, lecturas horarias) y graba los registros diarios en [[postgresql|PostgreSQL]], con el esquema versionado por migraciones.
- **Estadísticas.** Registros diarios paginados, lluvia acumulada por año y por mes y el día más lluvioso de cada ciudad.
- **Previsión.** Para cualquier ciudad con historial suficiente, un modelo SARIMA proyecta la lluvia de los próximos 12 meses.
- **Panel.** En [[vue|Vue]] con [[vite|Vite]], con gráficos de acumulado anual, acumulado mensual y previsión dibujados con [[d3|D3]], y un script que levanta el back-end y el front-end juntos y abre el navegador.

![[charts.jpg|Gráficos de precipitación mensual, anual y de la previsión para los próximos 12 meses en Florianópolis]]

### Decisiones técnicas

- **Por qué SARIMA.** La lluvia tiene una estacionalidad anual fuerte, y el componente estacional del modelo está hecho para eso. Además es interpretable (se puede entender por qué llegó a una previsión) y funciona bien con algunos años de datos, sin necesitar decenas de variables. Los parámetros los elige automáticamente `auto_arima`, con pandas y statsmodels por debajo.
- **Previsión en caché.** Ajustar el modelo es lento, así que la previsión se genera bajo demanda (por `POST` o por la terminal), queda en caché con un tiempo de vida configurable y se lee al instante con `GET`.
- **API organizada.** En [[flask|Flask]] con application factory, blueprint versionado (`/api/v1`), [[sqlalchemy|SQLAlchemy]] y una capa de servicios que separa la ingesta y la previsión de las rutas.

### Próximos pasos

El proyecto se está reescribiendo sobre la plataforma [[databricks|Databricks]], llevando la ingesta y el modelado a una arquitectura de datos de verdad.
