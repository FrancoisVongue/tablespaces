<template>
  <div class="picker-wrap panel">
    <div class="picker-header">
      <p class="picker-title font-mono">Link a page</p>
      <button class="picker-close" aria-label="Close" @click="emit('close')">✕</button>
    </div>

    <div class="picker-search">
      <input
        v-model="query"
        class="search-input font-mono"
        placeholder="Search pages by title or tag…"
        autofocus
        @input="onInput"
      >
    </div>

    <div class="picker-results">
      <div v-if="pending" class="picker-loading font-mono">searching…</div>
      <div v-else-if="!results.length" class="picker-empty font-mono">No published pages found</div>
      <button
        v-for="r in results"
        v-else
        :key="r.id"
        class="result-item"
        :class="{ selected: modelValue === r.id }"
        @click="select(r)"
      >
        <span class="result-title">{{ r.title }}</span>
        <span class="result-tags font-mono">{{ r.tags.slice(0, 3).join(' · ') }}</span>
      </button>
    </div>

    <div v-if="modelValue" class="picker-clear">
      <button class="clear-btn font-mono" @click="emit('update:modelValue', null); emit('close')">
        Remove link
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: string | null
  tags?: string[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string | null]
  close: []
}>()

const query   = ref(props.tags?.join(' ') ?? '')
const results = ref<Array<{ id: string; slug: string; title: string; tags: string[] }>>([])
const pending = ref(false)

let debounce: ReturnType<typeof setTimeout>

function onInput() {
  clearTimeout(debounce)
  pending.value = true
  debounce = setTimeout(async () => {
    const data = await $fetch<{ pages: Array<{ id: string; slug: string; title: string; tags: string[] }> }>(
      '/api/search',
      { query: { q: query.value || (props.tags?.[0] ?? 'a') } },
    )
    results.value = data.pages
    pending.value = false
  }, 250)
}

function select(r: { id: string; slug: string; title: string }) {
  emit('update:modelValue', r.id)
  emit('close')
}

// Load on mount
onMounted(() => onInput())
</script>

<style scoped>
.picker-wrap { max-height: 360px; display: flex; flex-direction: column; overflow: hidden; }
.picker-header { display: flex; justify-content: space-between; align-items: center; padding-bottom: 10px; border-bottom: 0.5px solid var(--border); margin-bottom: 8px; }
.picker-title { font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--text-faint); margin: 0; }
.picker-close { background: none; border: none; cursor: pointer; color: var(--text-faint); font-size: 12px; padding: 0; }
.picker-search { margin-bottom: 8px; }
.search-input { width: 100%; padding: 6px 8px; background: var(--bg); border: 0.5px solid var(--border-strong); border-radius: 4px; color: var(--text); font-size: 12px; outline: none; font-family: 'IBM Plex Mono', monospace; }
.search-input:focus { border-color: var(--accent-border); }
.picker-results { overflow-y: auto; flex: 1; display: flex; flex-direction: column; gap: 2px; }
.picker-loading, .picker-empty { font-size: 11px; color: var(--text-faint); padding: 8px 0; }
.result-item { display: flex; flex-direction: column; gap: 2px; text-align: left; width: 100%; padding: 7px 8px; background: none; border: 0.5px solid transparent; border-radius: 4px; cursor: pointer; transition: background 0.1s; }
.result-item:hover { background: var(--bg-soft); }
.result-item.selected { background: var(--accent-bg); border-color: var(--accent-border); }
.result-title { font-size: 13px; color: var(--text); }
.result-tags { font-size: 10px; color: var(--text-faint); }
.picker-clear { padding-top: 8px; border-top: 0.5px solid var(--border); margin-top: 4px; }
.clear-btn { font-size: 11px; color: var(--text-faint); background: none; border: none; cursor: pointer; padding: 0; }
.clear-btn:hover { color: var(--accent); }
</style>
