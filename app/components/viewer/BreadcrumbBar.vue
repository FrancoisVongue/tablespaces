<template>
  <nav class="breadcrumbs" aria-label="Navigation path">
    <template v-for="(crumb, i) in breadcrumbs" :key="crumb.index">
      <span v-if="i > 0" class="sep" aria-hidden="true">›</span>
      <button
        class="crumb"
        :class="{ active: i === breadcrumbs.length - 1 }"
        :aria-current="i === breadcrumbs.length - 1 ? 'page' : undefined"
        @click="emit('navigate', crumb.index)"
      >
        {{ crumb.label }}
      </button>
    </template>
  </nav>
</template>

<script setup lang="ts">
defineProps<{
  breadcrumbs: { label: string; index: number }[]
}>()

const emit = defineEmits<{
  navigate: [index: number]
}>()
</script>

<style scoped>
.breadcrumbs {
  display: flex;
  align-items: center;
  gap: 4px;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 11px;
  color: var(--text-faint);
  padding: 0 0 1rem;
  flex-wrap: wrap;
}

.sep { color: var(--border-strong); user-select: none; }

.crumb {
  background: none;
  border: none;
  padding: 2px 4px;
  cursor: pointer;
  color: var(--text-faint);
  font-family: inherit;
  font-size: inherit;
  border-radius: 3px;
  transition: color 0.12s ease, background 0.12s ease;
}
.crumb:hover { color: var(--text-muted); background: var(--bg-soft); }
.crumb.active { color: var(--text); cursor: default; }
.crumb.active:hover { background: none; }
</style>
