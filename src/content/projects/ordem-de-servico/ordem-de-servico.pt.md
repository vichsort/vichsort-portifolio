---
title: Ordem de Serviço
summary: Sistema de ordens de serviço para uma instaladora de câmeras, com um painel para o escritório e um app que o técnico usa sem sinal, com prova fotográfica de cada serviço.
---

## Sobre o projeto

O **Ordem de Serviço** é um sistema feito sob encomenda, como freelance, para uma instaladora de câmeras e cabeamento que controlava tudo em papel e WhatsApp. Ele resolve duas dores: saber onde está cada ordem, quem está nela e o que está atrasado, e ter prova de que o serviço foi feito, com fotos tiradas no local. Fiz sozinho, do banco ao app. Por ser um projeto de cliente, o código é privado e aqui vai só uma visão geral.

São duas interfaces no mesmo PWA, em [[react|React]] com [[typescript|TypeScript]], [[vite|Vite]] e [[tailwindcss|Tailwind CSS]]:

- **Escritório.** No computador e sempre online: clientes, criação e atribuição das ordens, revisão das execuções com as fotos, aprovação ou rejeição com motivo, histórico e um dashboard com os contadores.
- **Técnico.** No celular, instalável e feito para trabalhar sem sinal: as ordens atribuídas, o início do serviço, o relatório, os materiais e as fotos pela câmera ou pela galeria.

O sistema nasceu multiempresa, para poder ser oferecido a outras empresas depois do primeiro cliente.

### O ciclo de uma ordem

O escritório abre a ordem, que é numerada por empresa e atribuída a uma dupla de técnicos. A dupla inicia, executa e envia; o escritório aprova ou rejeita com justificativa, e a rejeição volta para a dupla sem apagar a tentativa anterior. Depois do envio, os técnicos ainda podem mandar complementos, que somam à tentativa em vez de sobrescrever. Nada some do banco: cancelar, rejeitar, excluir um cliente ou remover um membro exige motivo e é sempre exclusão lógica.

### Decisões técnicas

- **O banco decide.** Não há servidor próprio: o backend é o [[supabase|Supabase]], e toda regra de negócio fica no [[postgresql|PostgreSQL]]. Toda tabela tem RLS, e a escrita sensível só acontece por funções que conferem quem pode fazer o quê e em que status. Cada mudança de status trava a linha da ordem, então dois envios simultâneos viram uma tentativa e um complemento, nunca duas tentativas pendentes.
- **Offline de verdade.** O que o técnico faz sem sinal vai para uma fila no IndexedDB e sobe sozinho quando a conexão volta, pela página ou pelo service worker. A fila retoma de onde parou, separa cada erro (rede, servidor, sessão, regra, bug) e nunca descarta uma prova: toda operação do técnico aceita chegar repetida e fora de hora sem duplicar.
- **Prova fotográfica.** As fotos são comprimidas no aparelho, guardam origem (câmera ou galeria), horário e localização, e geram alertas para o escritório, como uma foto da galeria anterior ao início do serviço ou uma entrega fora do prazo. Elas sobem direto para o R2 do [[cloudflare|Cloudflare]] por URL assinada.
- **Contrato que não quebra.** Um celular pode passar dias com itens na fila gravados por uma versão antiga do app. Por isso, as funções que a fila chama só mudam de forma retrocompatível, e uma versão mínima barra os aparelhos desatualizados demais.
- **Custo zero.** Tudo cabe nos planos gratuitos do Supabase, do Cloudflare (Pages e R2) e do [[github-actions|GitHub Actions]], que faz o backup diário do banco e das fotos.

### Testes

O projeto foi feito com TDD. No banco, o pgTAP confere cada policy por papel, cada função, cada status permitido e cada código de erro; o Vitest cobre o que o banco não alcança, como corridas entre envios. Os fluxos críticos rodam no [[playwright|Playwright]] contra o backend local, com um computador para o escritório e um celular emulado para o técnico: a dupla enviando sem sinal ao mesmo tempo, o técnico tirado da ordem antes de sincronizar, o upload que cai no meio de uma foto, o mesmo celular passando de um técnico para outro e o ciclo de revisão entre as duas interfaces.
