<template>
  <div class="panel cell-panel">
    <template v-if="cell">
      <p class="panel-title">
        <strong>{{ cell.drill?.title ?? cell.key }}</strong>
      </p>

      <template v-if="cell.drill">
        <table class="sub-table">
          <thead>
            <tr>
              <th />
              <th v-for="col in cell.drill.cols" :key="col">{{ col }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in cell.drill.rows" :key="row">
              <th>{{ row }}</th>
              <td
                v-for="col in cell.drill.cols"
                :key="col"
                :class="{ empty: !cell.drill.data[`${row}:${col}`] }"
              >
                {{ cell.drill.data[`${row}:${col}`] || '—' }}
              </td>
            </tr>
          </tbody>
        </table>
      </template>

      <template v-else>
        <p class="no-drill">
          No sub-projection wired for this cell yet.
          A real implementation synthesises one from the IR —
          rows × cols inferred from the cell's contents.
        </p>
        <div class="cell-names">
          <span v-for="name in cell.cell.names" :key="name" class="name-chip">{{ name }}</span>
        </div>
      </template>
    </template>

    <template v-else>
      <p class="empty-state">Select a cell to drill in.</p>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { Cell } from '~/types/tablespace'

defineProps<{
  cell: Cell | null
}>()
</script>

<style scoped>
.cell-panel { min-height: 200px; }

.panel-title {
  font-size: 12px;
  color: var(--text-faint);
  margin: 0 0 10px;
  font-family: 'IBM Plex Sans', sans-serif;
  line-height: 1.4;
}
.panel-title strong { color: var(--text); font-weight: 500; }

.sub-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}
.sub-table th,
.sub-table td {
  border: 0.5px solid var(--border);
  padding: 5px 8px;
  text-align: left;
  font-family: 'IBM Plex Mono', monospace;
}
.sub-table thead th {
  background: var(--bg-soft);
  font-weight: 500;
  font-size: 11px;
  color: var(--text);
  font-family: 'IBM Plex Sans', sans-serif;
  letter-spacing: 0.02em;
}
.sub-table tbody th {
  background: var(--bg-soft);
  font-weight: 500;
  font-size: 11px;
  color: var(--text);
  width: 80px;
  font-family: 'IBM Plex Sans', sans-serif;
}
.sub-table td { color: var(--text-muted); }
.sub-table td.empty { color: var(--text-faint); }

.no-drill {
  font-size: 12px;
  color: var(--text-faint);
  line-height: 1.5;
  margin: 0 0 12px;
  font-family: 'IBM Plex Sans', sans-serif;
}

.cell-names {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.name-chip {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 11px;
  background: var(--bg-soft);
  border: 0.5px solid var(--border-strong);
  border-radius: 3px;
  padding: 3px 8px;
  color: var(--text);
}

.empty-state {
  font-size: 12px;
  color: var(--text-faint);
  margin: 0;
  padding: 1rem 0;
  font-family: 'IBM Plex Sans', sans-serif;
}
</style>
