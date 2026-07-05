<template>
  <div class="cell-editor">
    <div class="cell-editor-header">
      <p class="cell-key font-mono">{{ cellKey.replace(':', ' × ') }}</p>
      <div class="header-actions">
        <span v-if="saving" class="saving-indicator font-mono">saving…</span>
        <span v-else-if="saved" class="saved-indicator font-mono">saved</span>
      </div>
    </div>

    <!-- Names / Symbols -->
    <section class="editor-section">
      <label class="section-label font-mono">symbols</label>
      <div class="chips-input">
        <span v-for="(name, i) in localNames" :key="i" class="chip font-mono">
          {{ name }}
          <button class="chip-remove" @click="removeName(i)">✕</button>
        </span>
        <input
          v-model="nameInput"
          class="chip-input font-mono"
          placeholder="Add name…"
          @keydown.enter.prevent="addName"
          @keydown.backspace="nameInput === '' && removeName(localNames.length - 1)"
        >
      </div>
      <input v-model="localMeta" class="meta-input font-mono" placeholder="e.g. + 12 more" @blur="save">
    </section>

    <!-- Tags emitted (soft links) -->
    <section class="editor-section">
      <label class="section-label font-mono">tags emitted</label>
      <p class="section-hint">Pages matching these tags appear as alternatives for readers.</p>
      <div class="chips-input">
        <span v-for="(tag, i) in localTagsEmitted" :key="i" class="chip chip-tag font-mono">
          {{ tag }}
          <button class="chip-remove" @click="removeTag(i)">✕</button>
        </span>
        <input
          v-model="tagInput"
          class="chip-input font-mono"
          placeholder="Add tag…"
          @keydown.enter.prevent="addTag"
          @keydown.backspace="tagInput === '' && removeTag(localTagsEmitted.length - 1)"
        >
      </div>
    </section>

    <!-- Linked page (hard link) -->
    <section class="editor-section">
      <label class="section-label font-mono">linked page</label>
      <p class="section-hint">When a reader clicks this cell, this page opens in the panel.</p>

      <div v-if="localPageId" class="page-set">
        <span class="page-title">→ {{ linkedPageTitle }}</span>
        <button class="page-change font-mono" @click="showPicker = true">change</button>
        <button class="page-remove font-mono" @click="localPageId = null; save()">remove</button>
      </div>
      <button v-else class="page-add font-mono" @click="showPicker = true">
        + link a page
      </button>

      <div v-if="showPicker" class="picker-container">
        <EditorPagePicker
          v-model="localPageId"
          :tags="localTagsEmitted"
          @close="showPicker = false"
          @update:model-value="onPageChange"
        />
      </div>
    </section>

    <!-- Manual metric values -->
    <section v-if="manualMetrics.length > 0" class="editor-section">
      <label class="section-label font-mono">metrics</label>
      <div v-for="metric in manualMetrics" :key="metric.key" class="metric-row">
        <span class="metric-label font-mono">{{ metric.label }}</span>
        <input
          v-model.number="localMetricValues[metric.key]"
          type="range"
          min="0" max="1" step="0.05"
          class="metric-slider"
          @change="save"
        >
        <span class="metric-value font-mono">{{ Math.round((localMetricValues[metric.key] ?? 0) * 100) }}%</span>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  cellKey: string
  projectionId: string
  initialNames: string[]
  initialMeta: string
  initialProse: string
  initialTagsEmitted: string[]
  initialPageId: string | null
  initialMetricValues: Record<string, number>
  manualMetrics: { key: string; label: string }[]
  allMaps: { id: string; title: string }[]  // kept for compat, unused
}>()

const emit = defineEmits<{
  saved: [key: string, data: {
    names: string[]
    meta: string
    prose: string
    tagsEmitted: string[]
    pageId: string | null
    metricValues: Record<string, number>
  }]
}>()

const [rowKey, colKey] = props.cellKey.split(':')

const localNames       = ref([...props.initialNames])
const localMeta        = ref(props.initialMeta)
const localProse       = ref(props.initialProse)
const localTagsEmitted = ref([...props.initialTagsEmitted])
const localPageId      = ref<string | null>(props.initialPageId)
const localMetricValues = ref<Record<string, number>>({ ...props.initialMetricValues })

const nameInput  = ref('')
const tagInput   = ref('')
const showPicker = ref(false)
const saving     = ref(false)
const saved      = ref(false)

// Fetch page title for display
const { data: linkedPageData } = localPageId.value
  ? await useFetch<{ title: string }>(`/api/pages/${localPageId.value}`)
  : { data: ref(null) }

const linkedPageTitle = computed(() => linkedPageData.value?.title ?? localPageId.value ?? '')

function addName() {
  const v = nameInput.value.trim()
  if (v) { localNames.value.push(v); nameInput.value = '' }
  save()
}

function removeName(i: number) {
  localNames.value.splice(i, 1)
  save()
}

function addTag() {
  const v = tagInput.value.trim().toLowerCase().replace(/\s+/g, '-')
  if (v && !localTagsEmitted.value.includes(v)) localTagsEmitted.value.push(v)
  tagInput.value = ''
  save()
}

function removeTag(i: number) {
  localTagsEmitted.value.splice(i, 1)
  save()
}

function onPageChange() {
  save()
}

let saveTimer: ReturnType<typeof setTimeout>

async function save() {
  clearTimeout(saveTimer)
  saveTimer = setTimeout(async () => {
    saving.value = true
    saved.value = false
    try {
      await $fetch(`/api/cells/${props.projectionId}`, {
        method: 'PUT',
        body: {
          rowKey,
          colKey,
          names:        localNames.value,
          meta:         localMeta.value,
          prose:        localProse.value,
          tagsEmitted:  localTagsEmitted.value,
          pageId:       localPageId.value,
          metricValues: localMetricValues.value,
        },
      })
      emit('saved', props.cellKey, {
        names:        localNames.value,
        meta:         localMeta.value,
        prose:        localProse.value,
        tagsEmitted:  localTagsEmitted.value,
        pageId:       localPageId.value,
        metricValues: localMetricValues.value,
      })
      saved.value = true
      setTimeout(() => { saved.value = false }, 2000)
    }
    finally { saving.value = false }
  }, 600)
}
</script>

<style scoped>
.cell-editor { display: flex; flex-direction: column; gap: 0; padding: 1.5rem; }

.cell-editor-header {
  display: flex; justify-content: space-between; align-items: center;
  padding-bottom: 1rem; margin-bottom: 0.25rem;
  border-bottom: 0.5px solid var(--border);
}
.cell-key { font-size: 13px; color: var(--text-muted); margin: 0; letter-spacing: 0.04em; }
.saving-indicator, .saved-indicator { font-size: 10px; letter-spacing: 0.06em; }
.saving-indicator { color: var(--text-faint); }
.saved-indicator { color: var(--accent); }

.editor-section { padding: 1rem 0; border-bottom: 0.5px solid var(--border); }
.editor-section:last-child { border-bottom: none; }
.section-label { font-size: 9px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--text-faint); display: block; margin-bottom: 6px; }
.section-hint { font-size: 11px; color: var(--text-faint); margin: 0 0 8px; line-height: 1.5; }

.chips-input {
  display: flex; flex-wrap: wrap; gap: 5px; align-items: center;
  padding: 6px 8px; background: var(--bg);
  border: 0.5px solid var(--border-strong); border-radius: 4px;
  min-height: 36px;
}
.chip { display: flex; align-items: center; gap: 4px; font-size: 11px; background: var(--bg-soft); border: 0.5px solid var(--border-strong); border-radius: 3px; padding: 2px 7px; color: var(--text); }
.chip-tag { background: var(--accent-bg); border-color: var(--accent-border); color: var(--accent-text); }
.chip-remove { background: none; border: none; cursor: pointer; color: inherit; opacity: 0.5; font-size: 10px; padding: 0; }
.chip-remove:hover { opacity: 1; }
.chip-input { border: none; outline: none; background: none; font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--text); min-width: 80px; flex: 1; }

.meta-input { margin-top: 6px; width: 100%; padding: 5px 8px; background: var(--bg); border: 0.5px solid var(--border-strong); border-radius: 4px; font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: var(--text-muted); outline: none; }

.page-set { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.page-title { font-size: 13px; color: var(--text); flex: 1; }
.page-change, .page-remove { font-size: 10px; color: var(--text-faint); background: none; border: 0.5px solid var(--border-strong); border-radius: 3px; padding: 2px 7px; cursor: pointer; font-family: 'IBM Plex Mono', monospace; }
.page-change:hover, .page-remove:hover { color: var(--text); }
.page-add { font-size: 11px; color: var(--accent); background: var(--accent-bg); border: 0.5px solid var(--accent-border); border-radius: 4px; padding: 5px 12px; cursor: pointer; font-family: 'IBM Plex Mono', monospace; }
.picker-container { margin-top: 10px; }

.metric-row { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
.metric-label { font-size: 11px; color: var(--text-muted); width: 80px; }
.metric-slider { flex: 1; accent-color: var(--accent); }
.metric-value { font-size: 11px; color: var(--text-faint); width: 36px; text-align: right; }
</style>
