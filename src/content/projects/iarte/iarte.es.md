---
title: IArte
summary: Proyecto de arte e inteligencia artificial presentado en la FECITAC 2024, en el que el público dibujaba en una tableta gráfica y veía cómo el boceto se convertía en paisaje en el sitio.
---

## Sobre el proyecto

**IArte** partió de una pregunta: *¿la inteligencia artificial hace arte?* En lugar de responder con un cartel, el grupo, formado por ocho alumnos del Instituto Federal Catarinense con la orientación de un profesor, llevó la discusión a la práctica. El proyecto se presentó en la **FECITAC 2024**, dentro de la V Semana de Enseñanza, Investigación y Extensión del IFC Campus Concórdia, durante un día entero de presentaciones interactivas.

Quien pasaba por la sala recibía una tableta gráfica y hacía un boceto en NVIDIA Canvas, una herramienta gratuita de NVIDIA que usa [[generative-ai|IA generativa]] para convertir manchas de color en paisajes realistas. Cada persona elegía los materiales (cielo, agua, montaña, pasto...) y veía su propio dibujo convertirse en una imagen casi fotográfica. La conversación terminaba en el debate entre dos posiciones: el arte como expresión humana, que la máquina no alcanza, y el arte como algo que siempre cambió, del que la IA sería solo el próximo capítulo.

### El sitio en vivo

Las obras generadas iban a un sitio público, para que cada visitante encontrara la suya después. La primera versión la hizo Rômulo, uno de los integrantes del grupo, con VuePress y GitHub Pages, y fue la que estuvo en línea el día de la feria. Con cada obra nueva, las imágenes entraban al repositorio con un commit y un workflow de [[github-actions|GitHub Actions]] reconstruía y publicaba el sitio solo. La galería fue creciendo a lo largo del día, sin que nadie tuviera que parar para hacer deploy. Al final, fueron 60 obras.

### La segunda versión

Después de la feria, rehicimos el sitio desde cero en [[vue|Vue]], con una navegación más cuidada, tarjetas con las obras, las secciones de texto del proyecto (la idea, los objetivos y la experiencia) y un diseño responsivo. También se publicó con GitHub Pages y hoy está fuera de línea.
