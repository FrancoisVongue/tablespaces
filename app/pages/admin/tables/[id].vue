<template>
  <div v-if="map" class="editor-wrap">

    <!-- Top bar -->
    <header class="editor-topbar">
      <NuxtLink to="/admin" class="back-link font-mono">← tables</NuxtLink>

      <div class="topbar-center">
        <input v-model="map.title" class="title-input font-serif" @blur="saveMap" />
        <span class="topbar-sep">/</span>
        <input v-model="map.slug" class="slug-input font-mono" @blur="saveMap" />
      </div>

      <div class="topbar-actions">
        <span v-if="autoSaving" class="autosave font-mono">saving…</span>
        <select v-model="map.status" class="status-select font-mono" @change="saveMap">
          <option value="draft">draft</option>
          <option value="published">published</option>
        </select>
        <NuxtLink :to="`/table/${map.slug}`" target="_blank" class="preview-btn font-mono">preview ↗</NuxtLink>
      </div>
    </header>

    <!-- Body: same split as reader -->
    <div class="editor-body">

      <!-- LEFT: editable matrix + axis controls -->
      <div class="editor-left">

        <!-- Table tags (for federation discovery) -->
        <div class="meta-bar">
          <span class="meta-label font-mono">table tags</span>
          <div class="tags-input">
            <span v-for="(tag, i) in map.tags" :key="i" class="tag font-mono">
              {{ tag }}
              <button class="tag-remove" @click="removeMapTag(i)">✕</button>
            </span>
            <input
              v-model="mapTagInput"
              class="tag-chip-input font-mono"
              placeholder="add tag…"
              @keydown.enter.prevent="addMapTag"
            >
          </div>
        </div>

        <!-- Axis editor row -->
        <div class="axis-controls">
          <div class="axis-block">
            <span class="meta-label font-mono">row axis</span>
            <AxisLabelEditor v-model="map.rowAxis.labels" @update="saveMap" />
          </div>
          <div class="axis-block">
            <span class="meta-label font-mono">col axis</span>
            <AxisLabelEditor v-model="map.colAxis.labels" @update="saveMap" />
          </div>
        </div>

        <!-- The editable matrix -->
        <div class="matrix-container">
          <div class="overflow-x-auto">
            <table class="matrix edit-mode">
              <thead>
                <tr>
                  <th />
                  <th
                    v-for="col in map.colAxis.labels"
                    :key="col.key"
                    class="col-header"
                  >
                    {{ col.label }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in map.rowAxis.labels"
                  :key="row.key"
                  :class="{ outside: row.outside }"
                >
                  <th class="row-header">
                    {{ row.label }}
                    <span v-if="row.sublabel" class="row-sublabel">{{ row.sublabel }}</span>
                  </th>
                  <td
                    v-for="col in map.colAxis.labels"
                    :key="col.key"
                    class="cell"
                    :class="{
                      selected: selectedCellKey === `${row.key}:${col.key}`,
                      'has-continuation': hasContinuation(`${row.key}:${col.key}`),
                      outside: row.outside,
                    }"
                    @click="selectCell(`${row.key}:${col.key}`)"
                  >
                    <template v-if="getCellData(`${row.key}:${col.key}`)">
                      <span
                        v-for="name in getCellData(`${row.key}:${col.key}`)!.names"
                        :key="name"
                        class="cell-name"
                      >{{ name }}</span>
                      <span v-if="getCellData(`${row.key}:${col.key}`)!.meta" class="cell-meta">
                        {{ getCellData(`${row.key}:${col.key}`)!.meta }}
                      </span>
                    </template>
                    <span v-else class="cell-empty font-mono">empty</span>

                    <!-- Continuation indicator -->
                    <span
                      v-if="hasContinuation(`${row.key}:${col.key}`)"
                      class="cont-indicator"
                      title="Has default continuation"
                    >→</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Metrics config -->
        <div class="metrics-config panel">
          <p class="meta-label font-mono">metrics for readers</p>
          <div class="metrics-list">
            <div v-for="(m, i) in map.metrics" :key="i" class="metric-item">
              <input v-model="m.label" class="metric-input font-mono" placeholder="label" @blur="saveMap">
              <select v-model="m.computeType" class="metric-select font-mono" @change="saveMap">
                <option value="auto">auto (density)</option>
                <option value="manual">manual (per cell)</option>
              </select>
              <button class="metric-remove" @click="removeMetric(i)">✕</button>
            </div>
          </div>
          <button class="add-metric-btn font-mono" @click="addMetric">+ add metric</button>
        </div>
      </div>

      <!-- RIGHT: cell editor -->
      <div class="editor-right">
        <template v-if="selectedCellKey">
          <EditorCellEditor
            :key="selectedCellKey"
            :cell-key="selectedCellKey"
            :projection-id="map.id"
            :initial-names="getCellData(selectedCellKey)?.names ?? []"
            :initial-meta="getCellData(selectedCellKey)?.meta ?? ''"
            :initial-prose="getCellData(selectedCellKey)?.prose ?? ''"
            :initial-tags-emitted="getCellData(selectedCellKey)?.tagsEmitted ?? []"
            :initial-page-id="getCellData(selectedCellKey)?.pageId ?? null"
            :initial-metric-values="getCellData(selectedCellKey)?.metricValues ?? {}"
            :manual-metrics="manualMetrics"
            :all-maps="allMaps"
            @saved="onCellSaved"
          />
        </template>
        <div v-else class="right-empty">
          <p class="font-mono">Select a cell to edit it.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'admin', layout: false })

const route = useRoute()
const mapId = route.params.id as string

interface CellEditorData {
  names: string[]
  meta: string
  prose: string
  tagsEmitted: string[]
  pageId: string | null
  metricValues: Record<string, number>
}

interface MapData {
  id: string
  slug: string
  title: string
  description: string
  status: string
  tags: string[]
  rowAxis: { id: string; name: string; labels: { key: string; label: string; sublabel?: string; outside?: boolean }[] }
  colAxis: { id: string; name: string; labels: { key: string; label: string; sublabel?: string; outside?: boolean }[] }
  cells: Record<string, CellEditorData>
  metrics: { key: string; label: string; computeType: string }[]
}

const { data: mapRaw } = await useFetch<MapData>(`/api/projections/${mapId}`)
const map = ref<MapData | null>(mapRaw.value)

const { data: allMaps } = await useFetch<{ id: string; title: string }[]>('/api/projections')

const selectedCellKey = ref<string | null>(null)
const autoSaving = ref(false)
const mapTagInput = ref('')

const manualMetrics = computed(() =>
  (map.value?.metrics ?? []).filter(m => m.computeType === 'manual'),
)

function getCellData(key: string): CellEditorData | null {
  return map.value?.cells[key] ?? null
}

function hasContinuation(key: string): boolean {
  return !!getCellData(key)?.pageId
}

function selectCell(key: string) {
  selectedCellKey.value = selectedCellKey.value === key ? null : key
}

function onCellSaved(key: string, data: CellEditorData) {
  if (!map.value) return
  map.value.cells[key] = data
}

let saveTimer: ReturnType<typeof setTimeout>

async function saveMap() {
  if (!map.value) return
  clearTimeout(saveTimer)
  saveTimer = setTimeout(async () => {
    autoSaving.value = true
    try {
      await $fetch(`/api/projections/${mapId}`, {
        method: 'PUT',
        body: {
          title:       map.value!.title,
          description: map.value!.description,
          slug:        map.value!.slug,
          status:      map.value!.status,
          rowAxis:     map.value!.rowAxis,
          colAxis:     map.value!.colAxis,
          tags:        map.value!.tags,
          metrics:     map.value!.metrics,
        },
      })
    }
    finally { autoSaving.value = false }
  }, 800)
}

function addMapTag() {
  const v = mapTagInput.value.trim().toLowerCase().replace(/\s+/g, '-')
  if (v && map.value && !map.value.tags.includes(v)) {
    map.value.tags.push(v)
    saveMap()
  }
  mapTagInput.value = ''
}

function removeMapTag(i: number) {
  map.value?.tags.splice(i, 1)
  saveMap()
}

function addMetric() {
  map.value?.metrics.push({ key: `metric-${Date.now()}`, label: 'new metric', computeType: 'auto' })
  saveMap()
}

function removeMetric(i: number) {
  map.value?.metrics.splice(i, 1)
  saveMap()
}
</script>

<style scoped>
.editor-wrap { display: flex; flex-direction: column; min-height: 100vh; }

/* Top bar */
.editor-topbar {
  display: flex; align-items: center; gap: 1rem;
  padding: 0.75rem 1.5rem;
  border-bottom: 0.5px solid var(--border);
  background: var(--bg-card);
  position: sticky; top: 0; z-index: 10;
}
.back-link { font-size: 11px; color: var(--text-faint); text-decoration: none; white-space: nowrap; }
.back-link:hover { color: var(--accent); }
.topbar-center { display: flex; align-items: center; gap: 6px; flex: 1; }
.topbar-sep { color: var(--border-strong); }
.title-input {
  font-size: 18px; font-weight: 400; letter-spacing: -0.02em;
  background: none; border: none; outline: none; color: var(--text); flex: 1;
  border-bottom: 0.5px solid transparent; transition: border-color 0.12s;
}
.title-input:focus { border-bottom-color: var(--accent-border); }
.slug-input {
  font-size: 12px; background: none; border: none; outline: none;
  color: var(--text-faint); width: 160px;
  border-bottom: 0.5px solid transparent; transition: border-color 0.12s;
}
.slug-input:focus { border-bottom-color: var(--accent-border); }
.topbar-actions { display: flex; align-items: center; gap: 10px; }
.autosave { font-size: 10px; color: var(--text-faint); letter-spacing: 0.06em; }
.status-select {
  font-size: 11px; color: var(--text-faint); background: none;
  border: 0.5px solid var(--border-strong); border-radius: 3px;
  padding: 3px 6px; cursor: pointer; outline: none;
}
.preview-btn {
  font-size: 11px; color: var(--accent); text-decoration: none;
  border: 0.5px solid var(--accent-border); border-radius: 3px; padding: 3px 8px;
}

/* Body */
.editor-body {
  display: grid;
  grid-template-columns: 1fr 320px;
  flex: 1;
  align-items: start;
}

.editor-left {
  padding: 1.5rem 1.5rem 3rem;
  border-right: 0.5px solid var(--border);
  display: flex; flex-direction: column; gap: 1.25rem;
}

.editor-right {
  padding: 1.5rem;
  position: sticky; top: 49px;
  max-height: calc(100vh - 49px);
  overflow-y: auto;
}

.right-empty { padding: 2rem 0; }
.right-empty p { font-size: 12px; color: var(--text-faint); margin: 0; }

/* Meta bar */
.meta-bar { display: flex; align-items: flex-start; gap: 10px; flex-wrap: wrap; }
.meta-label { font-size: 9px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--text-faint); white-space: nowrap; padding-top: 2px; }
.tags-input {
  display: flex; flex-wrap: wrap; gap: 5px; align-items: center;
  padding: 5px 8px; background: var(--bg); border: 0.5px solid var(--border-strong); border-radius: 4px; flex: 1;
}
.tag { font-size: 10px; display: flex; align-items: center; gap: 4px; padding: 2px 7px; background: var(--accent-bg); border: 0.5px solid var(--accent-border); border-radius: 10px; color: var(--accent-text); }
.tag-remove { background: none; border: none; cursor: pointer; color: inherit; opacity: 0.5; font-size: 9px; padding: 0; }
.tag-remove:hover { opacity: 1; }
.tag-chip-input { border: none; outline: none; background: none; font-family: 'IBM Plex Mono', monospace; font-size: 10px; color: var(--text); min-width: 60px; }

/* Axis controls */
.axis-controls { display: flex; gap: 1rem; flex-wrap: wrap; }
.axis-block { display: flex; flex-direction: column; gap: 4px; min-width: 200px; }

/* Edit mode matrix */
.matrix.edit-mode td.cell { cursor: pointer; }
.matrix.edit-mode td.cell:hover { background: var(--bg-soft); }
.matrix.edit-mode td.cell.selected {
  background: var(--accent-bg);
  outline: 1.5px solid var(--accent-border);
  outline-offset: -1px;
}
.matrix.edit-mode td.cell.outside { border-style: dashed; background: transparent; cursor: default; }

.cell-empty { font-size: 10px; color: var(--border-strong); font-style: italic; }

/* Continuation indicator in cell */
.cont-indicator {
  position: absolute; top: 3px; right: 4px;
  font-size: 10px; color: var(--accent); font-family: 'IBM Plex Mono', monospace;
}
.cell { position: relative; }

/* Metrics config */
.metrics-config { margin-top: 0.5rem; }
.metrics-list { display: flex; flex-direction: column; gap: 6px; margin: 8px 0; }
.metric-item { display: flex; gap: 6px; align-items: center; }
.metric-input { font-size: 11px; padding: 3px 6px; background: var(--bg); border: 0.5px solid var(--border-strong); border-radius: 3px; color: var(--text); outline: none; flex: 1; }
.metric-select { font-size: 11px; padding: 3px 6px; background: var(--bg); border: 0.5px solid var(--border-strong); border-radius: 3px; color: var(--text); outline: none; }
.metric-remove { background: none; border: none; cursor: pointer; color: var(--text-faint); font-size: 11px; }
.add-metric-btn { font-size: 10px; color: var(--accent); background: none; border: 0.5px solid var(--accent-border); border-radius: 3px; padding: 3px 10px; cursor: pointer; letter-spacing: 0.04em; }

@media (max-width: 860px) {
  .editor-body { grid-template-columns: 1fr; }
  .editor-right { position: static; max-height: none; border-top: 0.5px solid var(--border); }
}
</style>
