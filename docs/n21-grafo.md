# n21 /// Página do Grafo: rascunho do documento de desenho

Base para o documento de desenho do `n21`, a aprovar antes de qualquer código. Em aberto: o que é mais importante mostrar (define a hierarquia) e quais análises são mais "o Vitor".

## Objetivo

A página não só mostra o que foi feito: mostra que o Vitor pensa fora da caixa, como num Obsidian. Tem que ser fonte de dados e impressionar. Três camadas na mesma página:

- **arte**: o mapa vivo, na identidade do site (neon, a estética ASCII do hero);
- **fonte**: tudo navegável até o nó;
- **ciência**: análises que revelam o que não se vê lendo os projetos um a um, com o método à mostra.

## Problemas de hoje

- O clique leva à página quando o nó tem uma e abre o menu quando não tem (tech, tópico): quem usa não prevê.
- O layout é calculado uma vez e desenhado parado, sem zoom, arrastar nem movimento: parece travado.
- Tudo depende de hover e não funciona no toque.
- Na matriz tech × projeto, as colunas giram e cortam nomes ("Cemitério Caboclo" vira "Cemitério") e, no celular, ela só cabe rolando de lado.
- A adoção no tempo tem 39 linhas sem agrupamento.
- Os gráficos não conversam entre si.

## Interação, no estilo Obsidian

- Clique esquerdo seleciona (destaca os vizinhos e abre um painel lateral com resumo, ligações e "abrir"), nunca navega direto.
- Duplo clique ou o botão do painel abre a página.
- Clique direito abre o menu de nó do site.
- Roda dá zoom, arrastar o fundo move a vista, arrastar um nó mexe nele e a simulação reage e assenta.
- Grafo local: o nó e os vizinhos de 1 ou 2 níveis.
- No toque: tocar seleciona, pinça dá zoom, pressionar e segurar abre o menu.

## Biblioteca do mapa

Em TS puro, sem Vue nem imports do site (física, canvas, zoom e arrastar, eventos), escrita como se já fosse biblioteca. Proposta: a física pelo `d3-force` (pequeno, sem DOM) e o resto à mão (canvas, zoom, eventos, toque), que é a parte que mostra trabalho; o componente Vue só a envolve.

Fica neste repositório, numa pasta isolada, enquanto a API muda; extrair para um repositório próprio (e publicar) quando estabilizar, e ela vira um projeto de portfólio por si. Um clone do Obsidian inteiro (editor, vault, plugins) fica fora: é outro produto.

## Etapas, nesta ordem

1. **Auditoria do vault** (`c9`): as análises só valem se as ligações estiverem certas.
2. **Análises no build**, entregues e testadas antes de a página nova existir. O plugin de conteúdo (`scripts/contentPlugin.mjs`) calcula e entrega um módulo pronto (`virtual:content/analytics`): leve no navegador, reproduzível e atualizado com o conteúdo. Cada análise responde uma pergunta que alguém faria sobre o Vitor e traz uma nota de "como foi calculado". O dado é descritivo (cerca de 140 nós, 18 projetos), não estatístico; serve bem à análise de rede. Candidatas, da mais forte à mais simples:
   - comunidades: o algoritmo descobre os grupos de atuação sozinho, para comparar com os tópicos manuais;
   - centralidade de intermediação: as techs e os temas que fazem ponte entre áreas (o Python entre web e dados?);
   - eras do stack: quando cada tech entra e sai, projetos em paralelo (pico de 9 em out/2025);
   - similaridade entre projetos (Jaccard das ligações), projetada em 2D: o mapa dos parecidos;
   - rede de coautoria: 32 coautores em 9 pesquisas.

   Comunidades e centralidade também desenham o mapa: as comunidades viram regiões e a centralidade, o tamanho do nó.
3. **A biblioteca do mapa**, com teste.
4. **A página.** O mapa interativo como protagonista, em largura total, com o painel lateral; embaixo, as análises, que filtram junto com a seleção no mapa. Período e tipo como filtros; techs agrupadas por área, nas cores das stacks.
