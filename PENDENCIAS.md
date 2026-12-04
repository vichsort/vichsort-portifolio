# Pendências /// vichsort-portifolio

O que falta, por prioridade. Concluído sai daqui (o histórico fica no git: `git log --grep <código>`). Códigos fixos: `n` interface, `a` fundação técnica, `c` conteúdo.

## 1. Publicar o site

O `master` (o que está no ar) ainda é a página "em construção".

- **`c1`** Contato e redes reais em `core/config/profile.js`. *Depende do Vitor.*
- **`c8`** Revisar os textos do Sobre gerados por IA (perfil, README, slides da home), nos 4 idiomas. *Depende do Vitor.*
- **`a15`** README do repositório: o que é o site, print, stack, como rodar, badge da CI, links para ARCHITECTURE, DESIGN e GRAPH, e uma seção de licença (o que pode e o que não pode, apontando para `LICENSE` e `CONTRIBUTING.md`).
- **`a26`** Com os três acima prontos: PR do `develop` para o `master` e conferir o site no ar.

## 2. Próximo

### Grafo

Ordem: `c9` → documento de desenho → `n21`.

- **`c9`** Auditoria do vault: as ligações dos projetos com techs e cargos (ex.: o PlantE não aponta para techs de ML; pytorch, databricks, qgis e outras sem projeto). Junto com o `c3`. *Depende do Vitor.*
- **`n21`** Página do Grafo como mapa interativo no estilo Obsidian, com análises de rede embaixo. Rascunho em [docs/n21-grafo.md](docs/n21-grafo.md).

### Fundação técnica

O `a24` e o `a25` entram a qualquer momento.

- **`a24`** Acessibilidade com o axe no Playwright, uma auditoria por rota.
- **`a25`** CI em jobs separados e Dependabot.
- **`a27`** Documentos desatualizados desde o `a13`: no GRAPH.md, a seção 9 (a galeria já é o tipo `photo`), a 10.1 (o vault não vai mais inteiro no JavaScript inicial) e a 4.10 (coleções ainda "planejadas"); no README do about, o placeholder de imagem em `public/` e a seção `s5`, que não existe. Junto, os comentários em inglês que só repetem o código (`GithubReadmeContent`, `CertificationsView`, `ProjectDetailView`).

### Interface

- **`n7`** Redesenhar a tela de contato na identidade do hero e do footer.
- **`n30`** Texto do terminal fora dos dicionários: `Projeto '${slug}' não encontrado.` (`projectsLoader.ts`) e os placeholders `<arquivo>`/`<termo>` de `cat`, `find` e `grep` (o `rm` usa `file`). Junto, os símbolos na saída: 🏆 na lista de pesquisas e `•` em `connectors.ts`, `·` em `graphNodes.ts`. Decidir também o `–` dos períodos (`usePeriod.js`) e as aspas curvas dos depoimentos.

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
