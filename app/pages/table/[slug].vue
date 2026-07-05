<template>
  <div v-if="rawTable" class="viewer-wrap">

    <!-- Top bar -->
    <header class="viewer-topbar">
      <NuxtLink to="/explore" class="back-link font-mono">← explore</NuxtLink>
      <div class="topbar-title">
        <h1 class="table-title font-serif">{{ rawTable.title }}</h1>
        <p v-if="rawTable.description" class="table-desc">{{ rawTable.description }}</p>
      </div>
      <div class="topbar-actions">
        <ViewerMetricSelector v-model="activeMetric" :metrics="rawTable.metrics" />
        <ViewerEditModeToggle
          v-if="loggedIn"
          v-model="editMode"
          :status="rawTable.status"
          @status-change="onStatusChange"
        />
      </div>
    </header>

    <!-- Body: matrix left, panel right -->
    <div class="viewer-body">

      <!-- LEFT: the matrix -->
      <div class="viewer-left">
        <div class="overflow-x-auto">
          <TableProjection
            :projection="projection"
            :selected-cell="activeCellKey"
            :cell-density="cellDensityFn"
            @select="onCellClick"
          />
        </div>
        <div v-if="rawTable.tags?.length" class="table-tags">
          <span v-for="tag in rawTable.tags" :key="tag" class="tag font-mono">{{ tag }}</span>
        </div>
      </div>

      <!-- RIGHT: panel -->
      <div class="viewer-right">
        <!-- Edit mode: cell editor -->
        <template v-if="editMode && editCellKey">
          <EditorCellEditor
            :key="editCellKey"
            :cell-key="editCellKey"
            :projection-id="rawTable.id"
            :initial-names="getCellData(editCellKey)?.names ?? []"
            :initial-meta="getCellData(editCellKey)?.meta ?? ''"
            :initial-prose="getCellData(editCellKey)?.prose ?? ''"
            :initial-tags-emitted="getCellData(editCellKey)?.tagsEmitted ?? []"
            :initial-page-id="getCellData(editCellKey)?.pageId ?? null"
            :initial-metric-values="getCellData(editCellKey)?.metricValues ?? {}"
            :manual-metrics="manualMetrics"
            :all-maps="[]"
            @saved="onCellSaved"
          />
        </template>

        <!-- View mode: child route renders here -->
        <template v-else>
          <Transition name="panel" mode="out-in">
            <NuxtPage :table="rawTable" />
          </Transition>
        </template>
      </div>
    </div>
  </div>

  <div v-else-if="tableStatus === 'error'" class="error-state font-mono">
    table not found: {{ route.params.slug }}
  </div>
</template>

<script setup lang="ts">
import type { Projection } from '~/types/tablespace'

type RawCell = {
  names: string[]; meta: string; prose: string; tagsEmitted: string[]
  pageId: string | null; pageSlug: string | null; pageTitle: string | null
  metricValues: Record<string, number>
}
type RawTable = {
  id: string; slug: string; title: string; description: string; status: string; tags: string[]
  rowAxis: Projection['rowAxis']; colAxis: Projection['colAxis']
  cells: Record<string, RawCell>
  metrics: { key: string; label: string; computeType: string }[]
  updatedAt: string | null
}

const route = useRoute()
const router = useRouter()
const slug = route.params.slug as string

const { loggedIn } = useUserSession()

const { data: rawTable, status: tableStatus } = await useFetch<RawTable>(`/api/projections/by-slug/${slug}`)
if (!rawTable.value) throw createError({ statusCode: 404, message: 'Table not found' })

useHead({
  title: `${rawTable.value.title} — tablespaces`,
  meta: [{ name: 'description', content: rawTable.value.description }],
})

const editMode = ref(false)
const editCellKey = ref<string | null>(null)
const activeMetric = ref<string>('none')

// The cell highlighted in the matrix — either the edit target or the open page's cell
const activeCellKey = computed(() => {
  if (editMode.value && editCellKey.value) return editCellKey.value
  if (route.params.page) return cellKeyForPage(route.params.page as string)
  return null
})

// Find the cell whose pageSlug matches the current route page param
function cellKeyForPage(pageSlug: string): string | null {
  if (!rawTable.value) return null
  for (const [key, cell] of Object.entries(rawTable.value.cells)) {
    if (cell.pageSlug === pageSlug) return key
  }
  return null
}

function getCellData(key: string) {
  return rawTable.value?.cells[key] ?? null
}

const manualMetrics = computed(() =>
  (rawTable.value?.metrics ?? []).filter(m => m.computeType === 'manual'),
)

function toProjection(raw: RawTable): Projection {
  const projCells: Projection['cells'] = {}
  for (const [key, c] of Object.entries(raw.cells)) {
    projCells[key] = { names: c.names, meta: c.meta, tags_emitted: c.tagsEmitted }
  }
  return {
    id: raw.id, title: raw.title, description: raw.description, tags: raw.tags,
    rowAxis: raw.rowAxis, colAxis: raw.colAxis, cells: projCells,
  }
}

const projection = computed(() => toProjection(rawTable.value!))
const viewer = useViewer(toProjection(rawTable.value!))

const cellDensityFn = (key: string) => viewer.cellDensity(projection.value, key)

watch(editMode, (val) => {
  if (!val) editCellKey.value = null
})

function onCellClick(cellKey: string) {
  if (editMode.value) {
    editCellKey.value = editCellKey.value === cellKey ? null : cellKey
    return
  }
  const cell = rawTable.value?.cells[cellKey]
  if (cell?.pageSlug) {
    // Navigate to the page — panel updates, matrix stays
    router.push(`/table/${slug}/${cell.pageSlug}`)
  }
  else if (cell?.tagsEmitted?.length) {
    // Soft link — navigate to search by tag
    router.push(`/search?q=${cell.tagsEmitted[0]}`)
  }
}

function onCellSaved(key: string, data: RawCell) {
  if (!rawTable.value) return
  rawTable.value.cells[key] = data
}

async function onStatusChange(status: string) {
  if (!rawTable.value) return
  rawTable.value.status = status
  await $fetch(`/api/projections/${rawTable.value.id}`, {
    method: 'PUT',
    body: { ...rawTable.value, status },
  })
}
</script>

<style scoped>
.viewer-wrap { display: flex; flex-direction: column; min-height: 100vh; }

/* Top bar */
.viewer-topbar {
  display: flex; align-items: flex-start; gap: 1rem;
  padding: 1rem 1.5rem;
  border-bottom: 0.5px solid var(--border);
  background: var(--bg-card);
  position: sticky; top: 0; z-index: 10;
}
.back-link { font-size: 11px; color: var(--text-faint); text-decoration: none; white-space: nowrap; padding-top: 4px; }
.back-link:hover { color: var(--accent); }
.topbar-title { flex: 1; }
.table-title { font-size: 20px; font-weight: 400; margin: 0; letter-spacing: -0.02em; line-height: 1.2; }
.table-desc { font-size: 12px; color: var(--text-faint); margin: 2px 0 0; }
.topbar-actions { display: flex; align-items: center; gap: 8px; padding-top: 2px; }

/* Body */
.viewer-body {
  display: grid;
  grid-template-columns: 1fr 420px;
  flex: 1;
  align-items: start;
}

.viewer-left {
  padding: 1.5rem;
  border-right: 0.5px solid var(--border);
  display: flex; flex-direction: column; gap: 1rem;
}

.viewer-right {
  position: sticky; top: 57px;
  height: calc(100vh - 57px);
  overflow-y: auto;
}

/* Table tags */
.table-tags { display: flex; flex-wrap: wrap; gap: 5px; }
.tag { font-size: 10px; padding: 2px 8px; background: var(--bg-soft); border: 0.5px solid var(--border); border-radius: 20px; color: var(--text-faint); }

/* Panel transition */
.panel-enter-active, .panel-leave-active { transition: opacity 0.15s ease, transform 0.15s ease; }
.panel-enter-from, .panel-leave-to { opacity: 0; transform: translateX(8px); }

/* Error */
.error-state { padding: 4rem 2rem; font-size: 13px; color: var(--text-faint); }

@media (max-width: 860px) {
  .viewer-body { grid-template-columns: 1fr; }
  .viewer-right { position: static; height: auto; border-top: 0.5px solid var(--border); }
}
</style>
