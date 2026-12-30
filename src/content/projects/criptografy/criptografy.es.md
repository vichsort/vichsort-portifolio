---
title: Criptografy
summary: Laboratorio web para experimentar con criptografía, desde cifrados clásicos como César y Hill hasta AES-256-GCM, SHA y codificaciones.
---

## Sobre el proyecto

**Criptografy** es un laboratorio para entender la criptografía jugando con ella. Eliges un algoritmo, ajustas la clave o los parámetros, cifras, descifras y ves el resultado al instante. El proyecto ya pasó por dos fases y se está reescribiendo.

### La primera versión

La versión 1.0, apodada "Mino", nació en pocos días para una clase de matemáticas, en noviembre de 2024, en [[javascript|JavaScript]] puro con Web Components en Lit. Hacía una sola cosa: cifrar y descifrar texto con el cifrado de Hill, a partir de una matriz clave aleatoria que se podía editar a mano. La idea era mostrar el poder de las matrices y las matemáticas aplicadas en la práctica: con una sola matriz aleatoria se puede cifrar desde contraseñas y textos hasta imágenes. Sigue en línea.

![[mino.jpg|Versión 1.0 de Criptografy, con campos para cifrar, para la matriz clave y para descifrar, y la matriz dividida en bloques 2x2]]

### La reescritura

En septiembre de 2026, el proyecto empezó de cero, separado en API y front-end, con muchos más algoritmos:

- **Cifrados clásicos:** César, Vigenère y Hill.
- **Criptografía moderna:** AES-256-GCM, con nonce aleatorio en cada operación y etiqueta de autenticación.
- **Hash:** SHA-256 y SHA-512.
- **Codificaciones:** Base64 y hexadecimal, con el aviso de que no ocultan nada.

![[aes.jpg|Pantalla de AES-256-GCM, con el campo de contraseña, el texto de entrada y el resultado cifrado en Base64]]

La **API**, en [[laravel|Laravel]] ([[php|PHP]]), es stateless y no guarda nada. Cada algoritmo es una clase pura que implementa un contrato (cifrado reversible, hash o codificación) y se describe a sí misma, y un registro central resuelve el algoritmo por su identificador. Agregar uno nuevo es crear la clase y registrar una línea, sin tocar el resto (principio abierto/cerrado). Los controllers son delgados y las excepciones de dominio se convierten en 404 o 422 en un solo lugar.

![[api.jpg|Página sobre la API, con la tabla de rutas, el cuerpo de cada petición y la respuesta de éxito]]

El **front-end**, en [[nextjs|Next.js]] con [[typescript|TypeScript]], [[tailwindcss|Tailwind CSS]] y shadcn/ui, tiene un aspecto inspirado en IDEs y exploradores de archivos, pensado para el rendimiento y la portabilidad. Un explorador lateral al estilo de VS Code, con los algoritmos por categoría, controles propios para cada cifrado (como un editor de matriz para el de Hill, que comprueba que la clave tenga inversa) y una consola dividida para entrada y salida. Cada algoritmo es una porción vertical con tipos, schemas de Zod y componentes propios, y la integración con la API se prueba de punta a punta en los ocho algoritmos.

![[hill.jpg|Cifrado de Hill con el editor de matriz 2x2, la comprobación de que la clave tiene inversa y el texto cifrado]]

### Próximos pasos

La reescritura sigue en curso.
