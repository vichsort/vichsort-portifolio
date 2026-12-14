---
title: GNX
summary: Búsqueda de películas y series en cartelera con la API de OMDb, con una API intermediaria en Flask que guarda cada consulta en PostgreSQL.
---

## Sobre el proyecto

**GNX** fue un trabajo de Desarrollo Web III, en el Instituto Federal Catarinense: una herramienta para buscar una película o serie, por título o por id de IMDb, y ver todo sobre ella (fecha de estreno, duración, género, calificaciones y más).

Lo que la hace más que una búsqueda es la división en dos aplicaciones [[flask|Flask]], como en un sistema real:

- **La API intermediaria** recibe la consulta en JSON, llama a la API pública de OMDb y devuelve la respuesta. Cada título encontrado se guarda en una tabla de [[postgresql|PostgreSQL]], accedida directamente con psycopg, armando un historial de búsquedas.
- **El sitio** es un cliente de esa API: el formulario envía el tipo de búsqueda y el valor, el servidor del sitio lo pasa a la API como lo haría cualquier cliente REST y muestra el resultado en la página.

Como la API es independiente del sitio, también se puede usar directamente desde un cliente como Postman o Insomnia.
