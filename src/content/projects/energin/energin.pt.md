---
title: Energin
summary: Painel em tempo real de uma micro usina hidrelétrica, com os dados lidos por sensores na maquete, apresentado na Primeira Feira de Energia Limpa do Consórcio Itá.
---

## Sobre o projeto

O **Energin** é o painel de uma micro usina hidrelétrica. O projeto foi desenvolvido com ajuda de múltiplos professores do instituto, pensado no desenvolvimento de uma maquete simples, barata e replicável. Seu funcionamento não foge da simplicidade de uma turbina ou roda d'água, onde a água entra, faz girar uma turbina que move o gerador. A IoT é aplicada logo em sequência, com um [[raspberry-pi|Raspberry Pi]] ligado ao gerador mantido justamente por ele. O mesmo lê os sensores e expõe as medições numa pequena API que escrevi para ele; o site consulta essa API a cada dois segundos e mostra a geração ao vivo, para quem estiver olhando a apresentação acompanhar pelo celular. O Raspberry Pi foi usado nos primeiros testes; na apresentação da feira, a leitura ficou com um [[arduino|Arduino Uno]] e um sensor infravermelho que media a rotação da turbina.

O projeto ficou em [[feira-energia-limpa-ita|1º lugar na Feira de Ciências: Circuito da Energia do Consórcio Itá]], na categoria Ensino Médio.

### O que o painel mostra

- **Ao vivo.** Um velocímetro com a rotação da turbina (RPM), potência (W), tensão (V) e o status do sistema.
- **Modo de operação.** As faixas de rotação viram modos (econômico, normal e alto), cada um com sua cor, para leigos entenderem num relance o que está acontecendo.
- **Resumo da geração.** Energia total gerada em Wh e kWh, potência e tensão médias, pico de RPM e tempo de funcionamento.
- **Histórico.** Um gráfico de área da potência ao longo do tempo.

### Como foi feito

O front-end é em [[vue|Vue 3]] com [[vite|Vite]] e Bootstrap, pensado primeiro para a tela do celular. O velocímetro e o gráfico de histórico são desenhados com [[d3|D3]], com transição suave entre as leituras. Toda a comunicação com a API fica num único composable, que faz o polling, guarda o último estado e avisa quando o Raspberry Pi sai do ar.
