# Pendências /// vichsort-portifolio

O que falta, por prioridade. Concluído sai daqui (o histórico fica no git: `git log --grep <código>`). Códigos fixos: `n` interface, `a` fundação técnica, `c` conteúdo.

## 1. Publicar o site

O `master` (o que está no ar) ainda é a página "em construção".

- **`c1`** Contato e redes reais em `core/config/profile.js`. *Depende do Vitor.*
- **`c8`** Revisar os textos do Sobre gerados por IA (perfil, README, slides da home), nos 4 idiomas. *Depende do Vitor.*
- **`a15`** README do repositório: o que é o site, print, stack, como rodar, badge da CI, links para ARCHITECTURE, DESIGN e GRAPH, e uma seção de licença (o que pode e o que não pode, apontando para `LICENSE` e `CONTRIBUTING.md`).
- **`a29`** Painel da Cloudflare, no domínio do site. *Depende do Vitor.*
  - SSL/TLS > Edge Certificates: Always Use HTTPS, HSTS (6 meses; subdomínios só se todos tiverem HTTPS) e TLS mínimo 1.2.
  - DNS: ligar o DNSSEC. Se o domínio não manda e-mail: SPF `v=spf1 -all`, DMARC `v=DMARC1; p=reject;` e MX nulo. Se manda (o e-mail do `c1`), os registros do provedor.
  - Security Center > `security.txt`, com o e-mail real do `c1`.
  - Deixar o *managed robots.txt* desligado: o `robots.txt` do build já declara `search=yes, ai-train=no`; ligado, a Cloudflare põe as regras dela na frente.
  - Pages > variáveis: `SITE_URL` com o domínio final, se não for o de `profile.js`.
- **`a26`** Com os quatro acima prontos: PR do `develop` para o `master`, conferir o site no ar (`curl -I` numa rota sem barra devolve 200, numa inexistente devolve 404) e enviar o `sitemap.xml` ao Search Console.

## 2. Próximo

### Grafo

Ordem: `c9` → documento de desenho → `n21`.

- **`c9`** Auditoria do vault: as ligações dos projetos com techs e cargos (ex.: o PlantE não aponta para techs de ML; pytorch, databricks, qgis e outras sem projeto). Junto com o `c3`. *Depende do Vitor.*
- **`n21`** Página do Grafo como mapa interativo no estilo Obsidian, com análises de rede embaixo. Rascunho em [docs/n21-grafo.md](docs/n21-grafo.md).

### Fundação técnica

O `a24` e o `a25` entram a qualquer momento.

- **`a24`** Acessibilidade com o axe no Playwright, uma auditoria por rota.
- **`a25`** CI em jobs separados e Dependabot.

### Interface

- **`n7`** Redesenhar a tela de contato na identidade do hero e do footer.

## 3. Esperando material

Depende do Vitor.

- **`c3`** Revisar o conteúdo vindo do LinkedIn e os nós `source: placeholder`.
- **`c5`** Fotos de 2025 na galeria (Feira de Itá, MIC, Hackathon do IFC, CICC).
- **`c6`** Capas de 15 projetos e a premiação do Energin.
- **`c7`** Currículo em PDF, um por idioma.
- **`n8`** Modal de certificação (o que foi estudado e a imagem da credencial).
- **`a5`** Revisar as traduções es/it. Depois do `c8`.
- **`a11`** README por pasta. Esperando o modelo do Beta; depois do `a10`.
- **`c4`** Abrir `src/content/` no Obsidian e conferir as ligações no grafo.
