---
title: Next Signage
summary: Plataforma brasileña de señalización digital que registra reproductores en Raspberry Pi y muestra en ellos playlists de imágenes y videos.
---

## Sobre el proyecto

**Next Signage** es una plataforma de señalización digital, esas pantallas de avisos y contenido repartidas por pasillos, recepciones y tiendas. Cada pantalla está conectada a un reproductor de bajo costo hecho con [[raspberry-pi|Raspberry Pi]]. Desde un panel web, el administrador registra los reproductores, arma playlists de imágenes y videos y decide qué muestra cada pantalla y durante cuánto tiempo.

El proyecto nació en un grupo de compañeros del Instituto Federal Catarinense y se convirtió en investigación. Lo presenté en la [[sinalizacao-digital|XV Muestra de Iniciación Científica]] del campus. Además, se publicó y presentó como artículo en las actas de **Latinoware 2025**, el congreso latinoamericano de software libre y tecnologías abiertas ([[sinalizacao-latinoware|lee el artículo]]).

### Cómo funciona

- **Panel administrativo.** Registro e inicio de sesión de administradores, con confirmación por correo y recuperación de contraseña. Desde el panel se registran reproductores, se sube contenido y se crean playlists, con tiempo de exhibición por elemento y reordenamiento arrastrando y soltando.
- **Reproductores.** Cada Raspberry Pi ejecuta, en [[linux|Linux]], un cliente en [[python|Python]] que busca la playlist asociada a él y pasa los contenidos en secuencia, a pantalla completa.
- **Envío de playlists.** Un módulo aparte se encarga de llevar los archivos del servidor al reproductor y de mantener ambos extremos sincronizados.

![[dashboard.jpg|Panel con los dispositivos registrados, el estado de cada uno, la playlist, la IP y la descripción]]

### Arquitectura

El back-end está en [[php|PHP]] puro, sin framework, con un enrutador propio que despacha cada petición a un controller, y las capas de service, DAO y model separan las reglas de negocio del acceso a la base de datos ([[mysql|MariaDB]], mediante PDO). El front-end es HTML, CSS y [[javascript|JavaScript]] sin bibliotecas pesadas, para funcionar bien también en hardware modesto.

### Mi parte

Participé en el inicio del proyecto, en el prototipo del módulo de envío de playlists, sentando las bases de la subida de archivos al reproductor, la lectura del directorio de contenidos en el Debian de la Raspberry Pi y el reemplazo de las imágenes antiguas por las nuevas en cada envío. Hoy ya no estoy en el desarrollo del día a día, pero sigo acompañando el proyecto, que continúa activo y evolucionando con el equipo.
