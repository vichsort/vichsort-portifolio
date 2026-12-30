---
title: FAIF
summary: App y API que reúnen datos abiertos del gobierno federal brasileño (diputados, enmiendas, CNPJ, IBGE) detrás de una interfaz única.
---

## Sobre el proyecto

**FAIF** (*Facilitador de Acesso à Informação Federal*, o Facilitador de Acceso a la Información Federal) nació en el Instituto Federal Catarinense como una herramienta de conciencia política. En lugar de navegar por media docena de portales del gobierno, cada uno con su formato, la persona consulta todo en un solo lugar. El proyecto se hizo en equipo y tiene dos partes: una API intermediaria en [[flask|Flask]] y una app en [[flutter|Flutter]]. Su base teórica está en la investigación [[compreensao-politica|sobre la comprensión política en Brasil]].

### La API

La API funciona como un middleware sobre las fuentes oficiales de [[open-data|datos abiertos]]:

- **Cámara de Diputados**: búsqueda de diputados por nombre y ficha detallada de cada uno.
- **Portal de la Transparencia (CGU)**: enmiendas parlamentarias, servidores públicos y consulta de personas físicas por CPF y NIS.
- **BrasilAPI**: CNPJ y CEP.
- **IBGE**: metadatos de las encuestas del instituto.
- **Portal gov.br**: órganos y servicios públicos.

Cada fuente responde a su manera; FAIF las normaliza todas en el mismo sobre (`{ ok, data }` en caso de éxito, `{ ok, error: { code, message, details } }` en caso de fallo), así que la app consume una sola API, predecible. La estructura es una application factory con un blueprint por fuente y una capa de servicios que concentra la normalización. Las peticiones quedan registradas en un historial en [[postgresql|PostgreSQL]] mediante [[sqlalchemy|SQLAlchemy]], con migraciones con Alembic y truncamiento de los parámetros para no inflar la base.

### La app

La app en [[flutter|Flutter]] tiene pantallas para diputados (lista y detalles), enmiendas, CNPJ y encuestas del IBGE, además de una búsqueda unificada que alterna entre esos dominios. Una pantalla de configuración, con estado global mediante Provider, controla el tema claro u oscuro y el tamaño de la fuente, pensando en la accesibilidad.

### Mi parte

Inicié los dos repositorios y armé la base de la API: la integración con el Portal de la Transparencia y el IBGE, los normalizadores, la división en blueprints, el health check, la búsqueda de diputados y el historial de peticiones. En la app, hice los wireframes, la gestión de estado con Provider, la navegación hasta los detalles de los diputados y la refactorización de las pantallas de CNPJ, IBGE y enmiendas.
