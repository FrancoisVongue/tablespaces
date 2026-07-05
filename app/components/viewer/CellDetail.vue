<template>
  <div class="cell-detail">
    <template v-if="cellKey && cellData">
      <div class="cell-header">
        <p class="cell-id font-mono">{{ cellKey.replace(':', ' × ') }}</p>
        <div class="cell-chips">
          <span v-for="name in cellData.names" :key="name" class="chip font-mono">{{ name }}</span>
          <span v-if="cellData.meta" class="chip chip-meta font-mono">{{ cellData.meta }}</span>
        </div>
      </div>

      <div v-if="prose" class="prose-body">
        <ContentRenderer :value="prose" />
      </div>
      <div v-else class="no-prose">
        <p>No narrative written for this cell yet.</p>
      </div>

      <div v-if="subProjection" class="sub-drill panel">
        <p class="sub-title">
          <span class="font-mono" style="color: var(--accent)">↳</span>
          {{ subProjection.title }}
        </p>
        <div class="overflow-x-auto">
          <table class="sub-table">
            <thead>
              <tr>
                <th />
                <th v-for="col in subProjection.colLabels" :key="col">{{ col }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in subProjection.rowLabels" :key="row">
                <th>{{ row }}</th>
                <td
                  v-for="col in subProjection.colLabels"
                  :key="col"
                  :class="{ empty: !subProjection.data[`${row}:${col}`] }"
                >
                  {{ subProjection.data[`${row}:${col}`] || '—' }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div v-if="cellData.tags_emitted?.length" class="tags-emitted">
        <span class="tags-label font-mono">emits</span>
        <span v-for="tag in cellData.tags_emitted" :key="tag" class="tag font-mono">{{ tag }}</span>
      </div>
    </template>

    <template v-else>
      <div class="empty-state">
        <p>Select a cell to see its contents.</p>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { CellData, SubProjection } from '~/types/tablespace'

const props = defineProps<{
  cellKey: string | null
  cellData: CellData | null
  prose: Record<string, unknown> | null
  subProjection: SubProjection | null
}>()
</script>

<style scoped>
.cell-detail {
  position: sticky;
  top: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cell-header {
  background: var(--bg-card);
  border: 0.5px solid var(--border-strong);
  border-radius: 4px;
  padding: 12px 14px;
}

.cell-id {
  font-size: 12px;
  color: var(--text-faint);
  margin: 0 0 8px;
  letter-spacing: 0.04em;
}

.cell-chips { display: flex; flex-wrap: wrap; gap: 5px; }

.chip {
  font-size: 11px;
  background: var(--bg-soft);
  border: 0.5px solid var(--border-strong);
  border-radius: 3px;
  padding: 3px 8px;
  color: var(--text);
}
.chip-meta { color: var(--text-faint); }

/* Prose */
.prose-body {
  background: var(--bg-card);
  border: 0.5px solid var(--border-strong);
  border-radius: 4px;
  padding: 14px 16px;
  font-size: 13px;
  line-height: 1.65;
  color: var(--text-muted);
}

.prose-body :deep(p) { margin: 0 0 0.75em; }
.prose-body :deep(p:last-child) { margin-bottom: 0; }
.prose-body :deep(strong) { color: var(--text); font-weight: 500; }
.prose-body :deep(code) {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 12px;
  background: var(--bg-soft);
  border: 0.5px solid var(--border);
  border-radius: 3px;
  padding: 1px 5px;
  color: var(--text);
}
.prose-body :deep(pre) {
  background: var(--bg-soft);
  border: 0.5px solid var(--border-strong);
  border-radius: 4px;
  padding: 12px 14px;
  overflow-x: auto;
  margin: 0.75em 0;
}
.prose-body :deep(pre code) {
  background: none;
  border: none;
  padding: 0;
  font-size: 11.5px;
  line-height: 1.55;
}

.no-prose {
  padding: 1rem 0;
  font-size: 12px;
  color: var(--text-faint);
  font-family: 'IBM Plex Sans', sans-serif;
}
.no-prose p { margin: 0; }

/* Sub drill table */
.sub-drill { }
.sub-title {
  font-size: 11px;
  color: var(--text-faint);
  margin: 0 0 10px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.sub-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 11.5px;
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
  font-size: 10.5px;
  color: var(--text);
  font-family: 'IBM Plex Sans', sans-serif;
}
.sub-table tbody th {
  background: var(--bg-soft);
  font-weight: 500;
  font-size: 10.5px;
  color: var(--text);
  font-family: 'IBM Plex Sans', sans-serif;
  white-space: nowrap;
}
.sub-table td { color: var(--text-muted); }
.sub-table td.empty { color: var(--text-faint); }

/* Tags emitted */
.tags-emitted {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}
.tags-label {
  font-size: 10px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-faint);
}
.tag {
  font-size: 10px;
  padding: 2px 7px;
  background: var(--bg-soft);
  border: 0.5px solid var(--border);
  border-radius: 20px;
  color: var(--text-faint);
}

.empty-state {
  padding: 2rem 0;
  font-size: 13px;
  color: var(--text-faint);
}
.empty-state p { margin: 0; }
</style>
