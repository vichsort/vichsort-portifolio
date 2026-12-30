---
title: PlantE
summary: Identificación botánica por foto para quien cultiva en casa, con cuidados guiados y una base abierta de la flora brasileña construida con ciencia ciudadana.
---

## Sobre el proyecto

**PlantE** ("más que en el suelo") convierte la cámara del celular en un tutor de plantas. La persona fotografía una planta y recibe el nombre científico y popular, la familia botánica y una ficha completa de la especie. A partir de ahí, la planta entra en un jardín virtual con recordatorios de riego y poda, alertas del clima y diagnóstico de plagas y enfermedades.

Detrás de esto hay un objetivo mayor, del que poco se habla: combatir la ceguera botánica y construir una base de datos [[open-data|abierta]] de la flora doméstica brasileña. Cada identificación confirmada se anonimiza y se convierte en un registro georreferenciado que investigadores, escuelas e iniciativas ESG pueden usar.

Es mi proyecto favorito, y se está reescribiendo desde cero. En la versión nueva, la API ya expone autenticación, perfil e identificación; el jardín, el diagnóstico y la agenda de cuidados ya existen en el dominio y todavía están ganando rutas.

### El motor de consenso

Ninguna API de [[computer-vision|visión por computadora]] acierta siempre, así que PlantE consulta dos al mismo tiempo, Kindwise y PlantNet, y una política de dominio decide el resultado:

- **Misma especie:** la confianza final es el promedio ponderado de ambas (60% Kindwise, 40% PlantNet).
- **Mismo género, especies distintas:** gana la más confiada, y el resultado sale marcado como de baja confianza.
- **Desacuerdo total:** gana Kindwise, salvo que PlantNet tenga al menos 20 puntos más de confianza.
- **Una de las fuentes falló:** la otra asume sola.

Después, [[gemini|Gemini]] enriquece la especie con una ficha en portugués, accesible para el público general y lo bastante detallada para quien investiga.

### Arquitectura

El backend, en [[python|Python]] con [[fastapi|FastAPI]], sigue una arquitectura hexagonal (ports and adapters). El dominio tiene entidades, value objects (confianza, racha de días cuidando, plan de suscripción, coordenadas), políticas y más de veinte casos de uso, sin importar nada de infraestructura. Todo lo externo entra por un puerto con un adaptador:

- **IA:** Kindwise, PlantNet y Gemini
- **Persistencia:** [[postgresql|PostgreSQL]] con [[sqlalchemy|SQLAlchemy]] asíncrono y Alembic
- **Caché y tokens:** [[redis|Redis]]
- **Imágenes y correo:** S3 y SES, en [[aws|AWS]]
- **Clima y geocodificación:** Open-Meteo y Nominatim
- **Notificaciones push:** [[firebase|Firebase]] Cloud Messaging

La inyección de dependencias está en un contenedor propio. Los eventos de dominio salen por un publicador que usa [[celery|Celery]], y los workers se encargan de los recordatorios y de la anonimización de las muestras después de 30 días, de forma idempotente. Una política de suscripción separa el plan gratuito, con límite de plantas y de identificaciones diarias, del pago, que habilita el análisis profundo con IA. Para enganchar, hay logros y rachas de cuidado.

### Del prototipo a la versión actual

La primera versión, de 2025, fue un backend en [[flask|Flask]] en una instancia EC2, con una app en [[flutter|Flutter]] organizada en features con Cubit (autenticación, jardín, ficha de la planta y perfil), cada una con su propio estado, pantallas, servicios y widgets. La app ya tenía inicio de sesión con almacenamiento seguro del token, notificaciones push con Firebase Cloud Messaging, ubicación para el clima, análisis profundo y chequeo de salud de la planta. Validó la idea (identificación, jardín virtual, notificaciones y logros) y mostró los límites de una estructura acoplada. La reescritura cambió Flask por FastAPI asíncrono, el identificador único por el motor de consenso y la organización por capas por la arquitectura hexagonal.

El sitio demostrativo, en [[react|React]] con [[tailwindcss|Tailwind]] y Framer Motion y publicado en [[cloudflare|Cloudflare]], presenta la iniciativa con una llamada a la acción. Muestra las funciones, los motivos del proyecto, la tecnología detrás, la propuesta de código abierto y las líneas de colaboración con universidades, escuelas e inversores ESG, con un formulario de contacto.

Hoy el sistema se está volviendo más robusto, sobre todo en el análisis de datos. Se está madurando la idea de analizar los datos junto con registros de uso libre proporcionados por instituciones aliadas de la región de Santa Catarina.
