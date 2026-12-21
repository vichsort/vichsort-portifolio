# Pendências /// vichsort-portifolio

O que falta, por prioridade. Concluído sai daqui (o histórico fica no git: `git log --grep <código>`). Códigos fixos: `n` interface, `a` fundação técnica, `c` conteúdo.

## 1. Publicar o site

O `master` (o que está no ar) ainda é a página "em construção".

- **`a26`** PR do `develop` para o `master`, conferir o site no ar (`curl -I` numa rota sem barra devolve 200, numa inexistente devolve 404; `/api/health` devolve 200; `robots.txt` e `sitemap.xml` vêm como texto) e enviar o `sitemap.xml` ao Search Console. O analytics já está pronto para produção: banco migrado e regra de rate limit criada.

## 2. Esperando material

Depende do Vitor.

- **`c5`** Fotos de 2025 na galeria (Feira de Itá, MIC, Hackathon do IFC, CICC).
- **`c6`** Capas de 15 projetos e a premiação do Energin.

## 3. Analytics, quando houver dados

Em ordem de valor.

- **`n39`** Modo "mais visitados" no mapa do `/graph`: as visitas no lugar do raio de cada nó. Público, então mostra só o tamanho relativo, nunca a contagem.
- **`n40`** Comando `top` no terminal, com os nós mais visitados.
- **`a30`** Interesse em techs: abrir o menu de uma tech não deixa rastro na URL, então precisa de um evento próprio.
- **`a31`** Dashboard: `/api/stats/*` atrás de login (Cloudflare Access). Onde ele fica (Lovable ou o próprio site) ainda está em aberto.

## 4. Recorrente

- O `security.txt` (servido pela Cloudflare, Security > Settings) vence em **21/12/2027**: renovar antes, com nova data de `Expires`.
