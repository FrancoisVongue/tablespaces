<template>
  <div class="drill-stack">
    <div
      v-for="(level, i) in stack"
      :key="level.projection.id + i"
      class="stack-level"
      :class="{ 'is-sub': i > 0 }"
    >
      <p v-if="i > 0" class="level-label">
        <span class="level-index font-mono">↳</span>
        {{ level.projection.title }}
      </p>

      <div class="overflow-x-auto">
        <TableProjection
          :projection="level.projection"
          :selected-cell="level.selectedCell"
          :cell-density="(cellKey) => cellDensity(level.projection, cellKey)"
          :compact="i > 0"
          @select="(cellKey) => onSelect(i, cellKey)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ViewerLevel } from '~/composables/useViewer'
import type { Projection } from '~/types/tablespace'

defineProps<{
  stack: ViewerLevel[]
  cellDensity: (projection: Projection, cellKey: string) => number
}>()

const emit = defineEmits<{
  select: [levelIndex: number, cellKey: string]
}>()

function onSelect(levelIndex: number, cellKey: string) {
  emit('select', levelIndex, cellKey)
}
</script>

<style scoped>
.drill-stack { display: flex; flex-direction: column; gap: 1rem; }

.stack-level { display: flex; flex-direction: column; gap: 0; }

.level-label {
  font-size: 11px;
  font-family: 'IBM Plex Mono', monospace;
  color: var(--text-faint);
  margin: 0 0 6px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.level-index { color: var(--accent); }
</style>
