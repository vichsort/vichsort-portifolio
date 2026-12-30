---
title: Cemitério Caboclo
summary: Sitio de divulgación de una investigación del IFC sobre la memoria cabocla de Concórdia, con línea de tiempo, relatos orales, archivo fotográfico y artículos.
---

## Sobre el proyecto

El Cementerio Caboclo de Fragosos, en Concórdia (Santa Catarina, Brasil), guarda una parte de la historia del oeste catarinense que la historiografía oficial casi borró, y fue encontrado tras años de investigación: la historia de la población cabocla (de origen mestizo, indígena y europeo) que se asentó en la región después de la Guerra del Contestado, antes de la llegada de los inmigrantes italianos, alemanes y polacos. Un proyecto de investigación del Instituto Federal Catarinense rescata esa [[cultural-heritage|memoria]] con historia oral e investigación documental, y este sitio es donde los resultados llegan al público.

### Qué hay en el sitio

- **Línea de tiempo** de la vida del coronel Miguel Fragoso, de 1856 a 1914, en 19 eventos navegables en un carrusel, con la versión completa en texto corrido para descargar en PDF o DOCX.
- **Cultura:** ocho temas sacados de entrevistas con vecinos, como el origen de la comunidad de Fragosos, el Contestado y la inmigración, la infancia, el noviazgo y el matrimonio, cada uno abierto en un modal con el relato.
- **Galería** de fotos del cementerio, antes y después de la limpieza, y de la cruz reconstruida.
- **Artículos** del proyecto, con el PDF y la cita lista en ABNT, APA y BibTeX.
- **Contacto** por formulario.

### Cómo se hizo

Es una SPA en [[vue|Vue 3]] con Vue Router y [[vite|Vite]]. Todo el contenido (línea de tiempo, relatos, artículos y descargas) está en archivos JSON separados del código, así que el equipo de investigación actualiza el sitio sin tocar componentes. Las fotos originales, tomadas con el celular, se reducen de resolución en el build con vite-imagetools, para que el sitio cargue bien en conexiones lentas. Los ajustes de diseño en móvil (navbar, tarjetas, modales, línea de tiempo) se organizaron en issues en GitHub.

Además del sitio, soy coautor de uno de los artículos publicados en él, *Relatos sobre Caboclos: um exercício de narrativa histórica a respeito da população cabocla de Fragosos* (2025).
