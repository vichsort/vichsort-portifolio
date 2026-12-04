<script setup>
/**
 * The NEAT "VITOR.", sibling of NeatLogo: the name in the heading font and the dot in
 * the primary color. It is a brand, not interface text: it skips the dictionaries and is
 * the same in every language. Size and weight come from the caller (font-size,
 * font-weight); in the hero, where the title is drawn in ASCII, it goes in with sr-only.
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
