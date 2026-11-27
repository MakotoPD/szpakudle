<script setup lang="ts">
// Oryginalny, kanciasty różowy pająk (logo). Znak na odwłoku zależy od wyniku rundy: ▶ gra, ✓ trafione, ✕ pudło.
defineProps<{ mood?: 'idle' | 'win' | 'lose' }>()
</script>

<template>
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <g fill="var(--pink)"><polygon points="47.03,35.38 34.64,20.69 31.36,23.31 42.97,38.62"/><polygon points="35.04,21.52 29.15,4.97 28.85,5.03 30.96,22.48"/><circle cx="33" cy="22" r="2.7"/><polygon points="45.02,37.61 23.83,29.07 22.17,32.93 42.98,42.39"/><polygon points="24.73,29.81 12.12,14.92 11.88,15.08 21.27,32.19"/><circle cx="23" cy="31" r="2.7"/><polygon points="43.77,42.41 20.82,44.91 21.18,49.09 44.23,47.59"/><polygon points="19.62,45.41 5.9,59.89 6.1,60.11 22.38,48.59"/><circle cx="21" cy="47" r="2.7"/><polygon points="43.16,48.16 27.52,64.52 30.48,67.48 46.84,51.84"/><polygon points="26.95,65.54 22.85,92.97 23.15,93.03 31.05,66.46"/><circle cx="29" cy="66" r="2.7"/><polygon points="57.03,38.62 68.64,23.31 65.36,20.69 52.97,35.38"/><polygon points="69.04,22.48 71.15,5.03 70.85,4.97 64.96,21.52"/><circle cx="67" cy="22" r="2.7"/><polygon points="57.02,42.39 77.83,32.93 76.17,29.07 54.98,37.61"/><polygon points="78.73,32.19 88.12,15.08 87.88,14.92 75.27,29.81"/><circle cx="77" cy="31" r="2.7"/><polygon points="55.77,47.59 78.82,49.09 79.18,44.91 56.23,42.41"/><polygon points="77.62,48.59 93.9,60.11 94.1,59.89 80.38,45.41"/><circle cx="79" cy="47" r="2.7"/><polygon points="53.16,51.84 69.52,67.48 72.48,64.52 56.84,48.16"/><polygon points="68.95,66.46 76.85,93.03 77.15,92.97 73.05,65.54"/><circle cx="71" cy="66" r="2.7"/><path d="M50 30 l7 4 v8 l-7 4 l-7 -4 v-8z"/><path d="M46 31 l-3 -9 l5 6z M54 31 l3 -9 l-5 6z"/><path d="M50 44 C64 44 71 56 67 67 C64 76 56 82 50 86 C44 82 36 76 33 67 C29 56 36 44 50 44Z"/></g>
    <path v-if="mood === 'win'" d="M42 63l5.5 5.5L59 56" fill="none" stroke="var(--ground)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
    <path v-else-if="mood === 'lose'" d="M44 57l12 12M56 57L44 69" fill="none" stroke="var(--ground)" stroke-width="4.5" stroke-linecap="round" />
    <path v-else d="M45.5 56 L58 63.5 L45.5 71Z" fill="var(--ground)" />
  </svg>
</template>
