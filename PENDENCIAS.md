# Pendências /// vichsort-portifolio

O que falta, por prioridade. Concluído sai daqui (o histórico fica no git: `git log --grep <código>`). Códigos fixos: `n` interface, `a` fundação técnica, `c` conteúdo.

## 1. Publicar o site

O `master` (o que está no ar) ainda é a página "em construção".

- **`a26`** PR do `develop` para o `master`, conferir o site no ar (`curl -I` numa rota sem barra devolve 200, numa inexistente devolve 404; `/api/health` devolve 200; `robots.txt` e `sitemap.xml` vêm como texto) e enviar o `sitemap.xml` ao Search Console. O analytics já está pronto para produção: banco migrado e regra de rate limit criada.

## 2. Esperando material

Depende do Vitor.

- **`c5`** Fotos de 2025 na galeria (Feira de Itá, MIC, Hackathon do IFC, CICC).
- **`c6`** Capas de 15 projetos e a premiação do Energin.

## 3. Recorrente

- O `security.txt` (servido pela Cloudflare, Security > Settings) vence em **21/12/2027**: renovar antes, com nova data de `Expires`.
