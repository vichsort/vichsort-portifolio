<script setup>
import HeroSection from '../components/HeroSection.vue';
import AboutSection from '../components/AboutSection.vue';
import LeadsSection from '../components/LeadsSection.vue';
import TechStackSection from '../components/TechStackSection.vue';
import { ProjectShowcaseSection } from '@/modules/projects';
import { TestimonialsSection } from '@/modules/testimonials';
import { TerminalSection } from '@/modules/terminal';
import { useTheme } from '@/shared/composables/useTheme';

const { theme } = useTheme();
</script>

<template>
  <main>
    <HeroSection :current-theme="theme" />
    <AboutSection />
    <LeadsSection />
    <ProjectShowcaseSection />
    <TestimonialsSection />
    <TechStackSection />
    <TerminalSection />
  </main>
</template>
