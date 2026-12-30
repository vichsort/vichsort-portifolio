---
title: Escutas
summary: Red social para calificar álbumes, un "Letterboxd de la música", integrada con Spotify.
---

## Sobre el proyecto

Como gran crítico musical, me costaba llevar la cuenta de todas las reseñas y discusiones sobre artistas y álbumes entre mis amigos. Además, me propuse el reto AAAD (An Album A Day), y las nuevas funciones se pensaron justamente para ese reto.

**Escutas** ("escuchas" en portugués) es una red social para calificar álbumes, al estilo de Letterboxd, pero para música. Entras con tu cuenta de Spotify, escuchas, calificas tema por tema y escribes la reseña del álbum. Con el tiempo, el perfil se convierte en un diario de escucha, con estadísticas, logros y un resumen del mes.

El proyecto empezó como un pequeño sistema de rankings en una app móvil en [[flutter|Flutter]], y después se reescribió con muchas funciones nuevas, en dos repositorios: una API en [[flask|Flask]] y un front-end en [[vue|Vue]].

### Qué se puede hacer

- **Reseñas.** Nota por tema y nota general, reseñas públicas o privadas y borradores guardados en el navegador, con aviso de conflicto cuando existe más de una versión. Cada reseña se puede exportar como imagen para compartir.
- **Álbumes y artistas.** Páginas de álbum y de artista con discografía, alimentadas por la API de Spotify. También se pueden agregar álbumes que no están en Spotify y calificarlos.
- **Perfil.** Calendario de escucha (día, mes y año), rachas, niveles, una tierlist exportable y "platinos": un artista se vuelve platino cuando reseñaste toda su discografía, y el perfil muestra el progreso con cada uno.
- **Wrapped mensual.** Un resumen del mes, que además crea una playlist pública en Spotify.
- **Explorar y blog.** Una burbuja de la comunidad con los álbumes mejor calificados y un blog con editor enriquecido (Tiptap), donde se pueden mencionar álbumes y artistas en medio del texto.

### Decisiones técnicas

- **Capas bien separadas en la API.** Los controllers reciben la petición, los schemas de [[pydantic|Pydantic]] definen el contrato de entrada y salida, los services concentran las reglas de negocio y las consultas pesadas quedan aisladas en repositorios con [[sqlalchemy|SQLAlchemy]], para no crear "god objects".
- **La base de datos hace el trabajo pesado.** Las estadísticas y el Wrapped se agregan directamente en [[postgresql|PostgreSQL]], con índices pensados para esas consultas y `joinedload` para evitar N+1. Los álbumes y artistas se guardan en la primera lectura y se sincronizan con Spotify después, sin usar los ids de Spotify como clave foránea.
- **Ahorro de cuota.** Inicio de sesión por OAuth2 de Spotify, con renovación forzada del token en los endpoints críticos, y caché en [[redis|Redis]] para búsquedas rápidas y reseñas, que se invalida cuando algo cambia.
- **Pruebas.** Pruebas unitarias, de integración y de infraestructura con [[pytest|pytest]], con la API de Spotify simulada con mocks.
- **Front-end.** [[vue|Vue 3]] con [[vite|Vite]], estado en [[pinia|Pinia]], datos con TanStack Query y estilos con [[tailwindcss|Tailwind CSS]]. Los layouts cambian según la ruta, y las preferencias (tema, cuadrícula o lista, menú abierto) quedan guardadas.

![[dark-theme.jpg|Página inicial de Escutas en el tema oscuro, con el álbum que suena ahora y sugerencias de álbumes]]

### Próximos pasos

La reescritura sigue en desarrollo y debería publicarse en marzo de 2027.
