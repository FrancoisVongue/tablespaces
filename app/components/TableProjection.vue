<template>
  <table class="matrix" :class="{ compact }" role="grid" :aria-label="projection.title">
    <thead>
      <tr v-if="!compact">
        <th />
        <template v-for="group in colGroups" :key="group.key">
          <th class="group-header" :colspan="group.count" :aria-label="group.key || undefined">
            {{ group.key }}
          </th>
        </template>
      </tr>
      <tr>
        <th />
        <th
          v-for="col in projection.colAxis.labels"
          :key="col.key"
          class="col-header"
        >
          {{ col.label }}
        </th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="row in projection.rowAxis.labels"
        :key="row.key"
        :class="{ outside: row.outside }"
      >
        <th class="row-header" scope="row">
          {{ row.label }}
          <span v-if="row.sublabel && !compact" class="row-sublabel">{{ row.sublabel }}</span>
        </th>
        <td
          v-for="col in projection.colAxis.labels"
          :key="col.key"
          class="cell"
          :class="{
            selected: selectedCell === `${row.key}:${col.key}`,
            outside: row.outside,
            'has-density': cellDensity(`${row.key}:${col.key}`) > 0,
          }"
          :style="densityStyle(row, col)"
          :role="row.outside ? undefined : 'button'"
          :tabindex="row.outside ? undefined : 0"
          :aria-pressed="selectedCell === `${row.key}:${col.key}`"
          @click="!row.outside && emit('select', `${row.key}:${col.key}`)"
          @keydown.enter="!row.outside && emit('select', `${row.key}:${col.key}`)"
          @keydown.space.prevent="!row.outside && emit('select', `${row.key}:${col.key}`)"
        >
          <template v-if="projection.cells[`${row.key}:${col.key}`]">
            <span
              v-for="name in projection.cells[`${row.key}:${col.key}`].names"
              :key="name"
              class="cell-name"
            >{{ name }}</span>
            <span
              v-if="!compact && projection.cells[`${row.key}:${col.key}`].meta"
              class="cell-meta"
            >{{ projection.cells[`${row.key}:${col.key}`].meta }}</span>
          </template>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import type { Projection, AxisLabel } from '~/types/tablespace'

const props = withDefaults(defineProps<{
  projection: Projection
  selectedCell: string | null
  cellDensity?: (cellKey: string) => number
  compact?: boolean
}>(), {
  cellDensity: () => 0,
  compact: false,
})

const emit = defineEmits<{
  select: [key: string]
}>()

const colGroups = computed(() => {
  const groups: { key: string; count: number }[] = []
  for (const col of props.projection.colAxis.labels) {
    const g = col.group ?? ''
    const last = groups[groups.length - 1]
    if (last && last.key === g) last.count++
    else groups.push({ key: g, count: 1 })
  }
  return groups
})

function densityStyle(row: AxisLabel, col: AxisLabel) {
  if (row.outside || !props.cellDensity) return {}
  const d = props.cellDensity(`${row.key}:${col.key}`)
  if (d <= 0) return {}
  return { '--density': d }
}
</script>

<style scoped>
.group-header {
  text-align: center;
  color: var(--text-muted);
  font-size: 10px;
  padding: 6px 4px;
  letter-spacing: 0.05em;
  text-transform: lowercase;
  font-weight: 400;
}

.col-header {
  font-size: 13px;
  padding: 9px 8px;
  color: var(--text);
  white-space: nowrap;
}

.compact .col-header { font-size: 11px; padding: 6px 6px; }
.compact .cell { padding: 5px 6px; }
.compact .row-header { width: 44px; font-size: 11px; }

.row-sublabel {
  font-size: 9px;
  color: var(--text-faint);
  font-weight: 400;
  display: block;
  margin-top: 2px;
  font-family: 'IBM Plex Mono', monospace;
  letter-spacing: 0.04em;
}

/* Density shading via CSS custom property */
.cell.has-density {
  background-color: color-mix(in srgb, var(--accent-bg) calc(var(--density, 0) * 100%), var(--bg-card));
}
.cell.selected {
  background: var(--accent-bg) !important;
}
</style>
