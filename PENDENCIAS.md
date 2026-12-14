# Pendências /// vichsort-portifolio

O que falta, por prioridade. Concluído sai daqui (o histórico fica no git: `git log --grep <código>`). Códigos fixos: `n` interface, `a` fundação técnica, `c` conteúdo.

## 1. Publicar o site

O `master` (o que está no ar) ainda é a página "em construção".

- **`c11`** Depoimentos da home (Heitor S., Pablo S., Rômulo N.): confirmar o texto com cada um ou tirar. *Depende do Vitor.*
- **`a15`** README do repositório: o que é o site, print, stack, como rodar, badge da CI, links para ARCHITECTURE, DESIGN e GRAPH, e uma seção de licença (o que pode e o que não pode, apontando para `LICENSE` e `CONTRIBUTING.md`).
- **`a29`** Painel da Cloudflare, no domínio do site. *Depende do Vitor.*
  - SSL/TLS > Edge Certificates: Always Use HTTPS, HSTS (6 meses; subdomínios só se todos tiverem HTTPS) e TLS mínimo 1.2.
  - DNS: ligar o DNSSEC. O domínio não manda e-mail (o contato é `vichsort@proton.me`), então: SPF `v=spf1 -all`, DMARC `v=DMARC1; p=reject;` e MX nulo.
  - Security Center > `security.txt`, com `vichsort@proton.me`.
  - Deixar o *managed robots.txt* desligado: o `robots.txt` do build já declara `search=yes, ai-train=no`; ligado, a Cloudflare põe as regras dela na frente.
- **`a26`** Com os três acima prontos: PR do `develop` para o `master`, conferir o site no ar (`curl -I` numa rota sem barra devolve 200, numa inexistente devolve 404) e enviar o `sitemap.xml` ao Search Console.

## 2. Próximo

### Fundação técnica

O `a25` entra a qualquer momento.

- **`a25`** CI em jobs separados e Dependabot.

## 3. Esperando material

Depende do Vitor.

- **`c5`** Fotos de 2025 na galeria (Feira de Itá, MIC, Hackathon do IFC, CICC).
- **`c6`** Capas de 15 projetos e a premiação do Energin.
- **`c7`** Currículo em PDF, um por idioma.
