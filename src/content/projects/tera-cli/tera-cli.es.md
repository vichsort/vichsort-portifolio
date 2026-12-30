---
title: tera-cli
summary: CLI de documentación como código que convierte cualquier especificación de API en una representación canónica y a partir de ella genera OpenAPI, Markdown, HTML y Postman.
---

## Sobre el proyecto

**tera-cli** separa la entrada de la salida en la documentación de APIs. En lugar de traducir el código directamente a un formato final, todo pasa por una representación intermedia canónica, el `docs.yaml`. Ese archivo se puede extraer del código fuente, escribir a mano con autocompletado en el editor, reconstruir a partir del tráfico de red, validar en CI y exportar a varios formatos.

```text
Flask / FastAPI (scan) ─┐
OpenAPI / Swagger ──────┤                     ┌─→ OpenAPI 3.0
Postman (v1 a v3) ──────┼─→ docs.yaml (IR) ───┼─→ Markdown
HAR (tráfico) ──────────┤                     ├─→ HTML (Redoc)
URL / revisión de Git ──┘                     └─→ Postman v2.1
```

### De dónde viene

Al principio, la idea era solo un sitio: **Tera Docs**, un panel en [[vue|Vue]] para navegar la documentación de las APIs que yo desarrollaba, leída de archivos OpenAPI en JSON. tera-cli surgió para alimentar ese panel, generando los archivos a partir del código. A medida que el CLI creció, pasó a exportar HTML, servir Swagger UI y Redoc en local y hacer todo lo que hacía el sitio, y Tera Docs dejó de tener sentido.

### Qué hace

Son 17 comandos, organizados en torno al mismo `docs.yaml`:

- **Entrada.** `scan` lee apps [[flask|Flask]] por análisis estático del AST (rutas, conversores como `<int:id>`, docstrings, decoradores de autenticación, modelos de [[pydantic|Pydantic]]) y apps [[fastapi|FastAPI]] por introspección. `import` acepta [[openapi|OpenAPI]] 3.x y Swagger 2.0, colecciones de Postman, URLs y archivos `.har`.
- **Salida.** `build` genera OpenAPI 3.0; `export` genera Markdown, HTML offline con Redoc y una colección de Postman; `serve` levanta Swagger UI o Redoc en local, sin dependencias extra.
- **Evolución del contrato.** `diff` compara dos versiones semánticamente y señala los cambios que rompen clientes; `semver` recomienda el próximo número de versión y `changelog` escribe las notas en el formato Keep a Changelog. Cualquiera de los lados puede ser una revisión de [[git|Git]], como `HEAD~1:docs.yaml`.
- **Calidad.** `lint`, `validate`, `coverage` (cuánto de la API está documentado), `security` (los decoradores de autenticación del código frente a lo que promete la documentación) y `audit`, una auditoría determinista de coherencia entre métodos, status y rutas, sin LLM.
- **Mantenimiento.** `sync` combina el código con la documentación existente: rutas, parámetros y tipos vienen del código, y lo escrito a mano (resúmenes, descripciones, ejemplos, errores) se conserva.

### Decisiones técnicas

- **Clean Architecture con capas aisladas.** El dominio son modelos de Pydantic sin I/O; los contratos de drivers, writers y linters son `Protocol`s; los drivers y writers se resuelven mediante un registro con prioridad, lo que permite plugins por entry points o por el `tera.toml`.
- **Ingeniería inversa de tráfico.** El driver de HAR agrupa URLs concretas en rutas (`/users/42` pasa a `/users/{id}`) reconociendo números, UUIDs e ids hexadecimales, e infiere los campos del cuerpo a partir de los payloads observados.
- **Tipado estricto y pruebas.** El código pasa [[pyright|Pyright]] en modo strict y tiene 227 pruebas de unidad e integración con [[pytest|pytest]], en Python 3.10 a 3.12.
- **Hecho para CI.** Cada verificación tiene salida JSON y flags para hacer fallar el pipeline (`--fail-on-breaking`, `--min-coverage`, `--strict`). El repositorio también es una action de [[github-actions|GitHub Actions]] y ofrece hooks de pre-commit.

Escrito en [[python|Python]], con [[typer|Typer]] en la interfaz de línea de comandos y Jinja2 en las plantillas.
