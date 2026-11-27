<script setup lang="ts">
defineProps<{ src?: string | null, nick: string, size: number }>()
</script>

<template>
  <img v-if="src" :src="src" alt="" :width="size" :height="size" class="avatar" loading="lazy">
  <span v-else class="avatar initial" :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${size * 0.42}px` }" aria-hidden="true">{{ nick[0] }}</span>
</template>

<style scoped>
.initial { display: inline-grid; place-items: center; font-family: var(--display); font-weight: 900; color: var(--pink); text-transform: uppercase; }
</style>
