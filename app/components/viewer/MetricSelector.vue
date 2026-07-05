<template>
  <div class="metric-bar" role="group" aria-label="Cell metric">
    <span class="metric-label">shade by</span>
    <button
      v-for="m in metrics"
      :key="m.key"
      class="metric-pill"
      :class="{ active: activeMetric === m.key }"
      @click="emit('change', m.key)"
    >
      {{ m.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
import type { MetricKey } from '~/composables/useViewer'

defineProps<{
  activeMetric: MetricKey
}>()

const emit = defineEmits<{
  change: [metric: MetricKey]
}>()

const metrics: { key: MetricKey; label: string }[] = [
  { key: 'none', label: 'none' },
  { key: 'density', label: 'density' },
]
</script>

<style scoped>
.metric-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
}

.metric-label {
  font-size: 10px;
  font-family: 'IBM Plex Mono', monospace;
  color: var(--text-faint);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  margin-right: 2px;
}

.metric-pill {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 10px;
  padding: 2px 9px;
  border-radius: 20px;
  border: 0.5px solid var(--border-strong);
  background: var(--bg-card);
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.12s ease;
}
.metric-pill:hover { background: var(--bg-soft); color: var(--text); }
.metric-pill.active {
  background: var(--accent-bg);
  border-color: var(--accent-border);
  color: var(--accent-text);
}
</style>
