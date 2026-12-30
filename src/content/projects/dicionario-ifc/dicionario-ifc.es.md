---
title: Dicionário IFC
summary: Diccionario de la jerga y los chistes internos de un grupo del IFC, escrito entre muchos en un Google Docs y publicado solo como sitio web.
---

## Sobre el proyecto

**Dicionário IFC** ("Diccionario IFC") empezó como una broma entre amigos en un Google Docs compartido, donde el grupo anotaba las palabras, apodos y expresiones que solo tienen sentido para quien vivió el instituto, cada una con pronunciación, definición y sinónimos. El sitio convierte ese documento en un diccionario de verdad, con una página por entrada.

La gracia es que nadie necesita tocar código para escribir. La edición sigue en Google Docs, como todos ya lo hacían, y el sitio se actualiza solo.

### Cómo funciona

- **De Docs al repositorio.** Un script en Google Apps Script exporta el documento como Markdown y hace el commit en GitHub cada vez que el texto cambia.
- **De Markdown al sitio.** Antes de cada build, un parser en Node lee el Markdown, reconoce cada entrada por el término en negrita, separa la pronunciación, la definición y los sinónimos, genera un slug y crea enlaces cruzados entre entradas que se citan. El resultado es un JSON que el front-end importa directamente.
- **Publicación.** El commit dispara un nuevo deploy en Vercel, así que lo que el grupo escribe en Docs aparece en el sitio minutos después.

### El sitio

Hecho en [[react|React]] con [[vite|Vite]] y [[tailwindcss|Tailwind CSS]]:

- Barra lateral con las entradas agrupadas por letra, en acordeón, y una búsqueda que ignora los acentos.
- Palabra del día, elegida de forma determinista por la fecha, la misma para todos.
- Botón de entrada aleatoria, atajo al documento original y tema claro u oscuro.
- Lectura en voz alta de la pronunciación con la Web Speech API.
