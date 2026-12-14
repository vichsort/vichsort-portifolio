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

O `a25` entra a qualquer momento.

- **`a25`** CI em jobs separados e Dependabot.

### Interface

- **`n7`** Redesenhar a tela de contato na identidade do hero e do footer. Candidata: uma ilha de aura (`AuraSurface`, DESIGN.md 4.E), junto com o resto do redesenho.
- **`n37`** Piloto da aura (Sobre da home e 404): decidir se a ilha escura no tema claro fica. Se ficar, avaliar outras seções; se não, criar a versão clara da rampa (tokens `--aura-*` por tema).
- **`n38`** O padrão `:global(.motion-off) .x` do DESIGN.md e da ADR-0007 não funciona: em CSS scoped o Vue compila para só `.motion-off` e descarta o resto. Está em `KnowledgeGraph`, `TheNavbar` e `NeatLogo`: as regras de "sem animação" deles nunca valeram (a regra global do `utilities.css` disfarça). Trocar por `.motion-off .x` (o escopo vai só no último seletor) e corrigir o DESIGN.md e a ADR-0007.

### Acessibilidade

O que o axe já achava quando entrou (`a24`). Cada item tem a sua linha em `KNOWN`, no `e2e/a11y.spec.ts`: ao concluir, apagar a linha, para a regra voltar a valer.

- **`n31`** Contraste de texto, nos dois temas. *A decisão sobre os badges depende do Vitor.*
  - Badges e textos na cor da marca no tema escuro: `#3a31d8` (`--primary`) e `#5d1de7` (`--accent`) sobre o fundo escuro dão cerca de 2,2:1, e o mínimo é 4,5:1. Opções: (A) um tom mais claro da marca só para texto (algo como `#8b85f0`), mantendo o `--primary` em fundos, bordas e brilhos (recomendada); (B) badge com fundo sólido na cor da marca e texto branco; (C) tirar os badges da auditoria (não recomendada: carregam informação).
  - `--text-muted` no tema claro (`#94a3b8`): cerca de 2,4:1. Escurecer para algo como `#64748b`.
  - Cinza secundário no tema escuro (`#797984` e `#74747b`): 4,3:1, falta um ajuste mínimo.
  - `.prompt-user` do terminal no tema claro (`--neon-cyan` `#0086a3`): 4,0:1.
- **`n32`** O `aria-label="Início"` do link do logo não contém o texto visível dele: incluir o texto visível no nome acessível.
- **`n33`** Carrossel da home e do Sobre (`.carousel-track`): rola, mas não recebe foco pelo teclado.
- **`n34`** SVG do grafo (Sobre e Grafo): controles interativos um dentro do outro.
- **`n35`** Alvos de toque menores que 24px: as bolinhas de janela (`.close-dot`) e os nós do grafo no celular.
- **`n36`** Títulos: os cards de projetos pulam do h1 para o h3; o terminal no celular não tem h1.

## 3. Esperando material

Depende do Vitor.

- **`c3`** Revisar o conteúdo vindo do LinkedIn e os nós `source: placeholder`.
- **`c5`** Fotos de 2025 na galeria (Feira de Itá, MIC, Hackathon do IFC, CICC).
- **`c6`** Capas de 15 projetos e a premiação do Energin.
- **`c7`** Currículo em PDF, um por idioma.
- **`c10`** Prova das certificações da AWS no Skill Builder (`aws-serverless-mindset` e as 5 de 2026-09): baixar o PDF de conclusão (vai como `certificate.pdf` na pasta) ou confirmar que o link do curso mostra a conclusão sem login. A `virtus-sensoriamento-industria` segue sem horas, conteúdo nem prova: a VIRTUS não mostra mais o certificado.
- **`a5`** Revisar as traduções es/it. Depois do `c8`.
- **`a11`** README por pasta. Esperando o modelo do Beta; depois do `a10`.
- **`c4`** Abrir `src/content/` no Obsidian e conferir as ligações no grafo.
