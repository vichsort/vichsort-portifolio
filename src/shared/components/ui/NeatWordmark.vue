<script setup>
/**
 * O "VITOR." do NEAT, irmão do NeatLogo: o nome na fonte de título e o ponto na cor
 * primária. É marca, não texto da interface: não passa pelos dicionários e é igual
 * em todos os idiomas. Tamanho e peso vêm de quem usa (font-size, font-weight); no
 * hero, onde o título é desenhado em ASCII, entra com a classe sr-only.
 */
</script>

<template>
  <span class="neat-wordmark">VITOR<span class="dot">.</span></span>
</template>

<style scoped>
.neat-wordmark {
  font-family: var(--font-heading);
  letter-spacing: 0.5px;
  color: var(--text-primary);
}

.dot {
  color: var(--primary);
}
</style>
