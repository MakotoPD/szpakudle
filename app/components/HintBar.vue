<script setup lang="ts">
// Podpowiedź: przycisk przed użyciem, po użyciu naklejka z płytą.
defineProps<{ hint: string | null, cost: boolean, disabled?: boolean }>()
defineEmits<{ use: [] }>()
</script>

<template>
  <div class="hintbar">
    <p v-if="hint" class="hint sticker" aria-live="polite">{{ hint }}</p>
    <button v-else type="button" class="ask" :disabled="disabled" @click="$emit('use')">
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01" /></svg>
      Podpowiedź: z jakiej płyty?<span v-if="cost" class="cost">−{{ HINT_COST }} pkt</span>
    </button>
  </div>
</template>

<style scoped>
.hintbar { display: flex; min-height: 36px; align-items: center; padding: 2px 0 6px; }
.ask {
  display: inline-flex; align-items: center; gap: 8px; height: 34px; padding: 0 12px; border: 0; border-radius: 4px;
  background: transparent; color: var(--ink-2); font-weight: 700; font-size: .8125rem;
  outline: 1.5px dashed var(--ink-3); outline-offset: -2px;
}
.ask:hover:not(:disabled) { color: var(--ink); outline-color: var(--ink); }
.ask:disabled { opacity: .45; }
.ask svg { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
.cost { color: var(--pink); font-weight: 800; }
.hint {
  margin: 0; padding: 5px 10px 3px; background: var(--violet); color: var(--ink); transform: rotate(-1.5deg);
  font-family: var(--display); font-weight: 900; font-size: 1.0625rem; letter-spacing: .02em; text-transform: uppercase; line-height: 1.1;
  max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; animation: slap .45s var(--ease) both; --rot: -1.5deg;
}
</style>
