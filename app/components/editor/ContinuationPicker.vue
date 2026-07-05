<template>
  <div class="picker-wrap">
    <div class="picker-header">
      <p class="picker-title font-mono">Set default continuation</p>
      <button class="picker-close" aria-label="Close" @click="emit('close')">✕</button>
    </div>

    <div class="picker-search">
      <input
        v-model="query"
        class="search-input font-mono"
        placeholder="Search tables by title…"
        autofocus
      >
    </div>

    <div class="picker-results">
      <div v-if="loading" class="picker-loading font-mono">searching…</div>
      <div v-else-if="results.length === 0" class="picker-empty font-mono">No published tables found</div>
      <button
        v-for="r in results"
        v-else
        :key="r.id"
        class="result-item"
        :class="{ selected: modelValue === r.id }"
        @click="select(r)"
      >
        <span class="result-title">{{ r.title }}</span>
        <span class="result-slug font-mono">{{ r.slug }}</span>
        <div class="result-tags">
          <span v-for="tag in r.tags" :key="tag" class="tag font-mono">{{ tag }}</span>
        </div>
      </button>

      <button v-if="modelValue" class="result-item clear-item" @click="select(null)">
        <span class="result-title" style="color: var(--text-faint)">✕ Remove continuation</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: string | null
  excludeId?: string
  cellTags?: string[]
}>()

const emit = defineEmits<{
  'update:modelValue': [id: string | null]
  close: []
}>()

const query = ref('')
const loading = ref(false)
const results = ref<{ id: string; slug: string; title: string; tags: string[] }[]>([])

watchDebounced([query, () => props.cellTags], async () => {
  loading.value = true
  try {
    results.value = await $fetch<{ id: string; slug: string; title: string; tags: string[] }[]>('/api/continuations/search', {
      query: {
        q: query.value || undefined,
        tags: props.cellTags?.join(',') || undefined,
        exclude: props.excludeId,
      },
    })
  }
  finally { loading.value = false }
}, { debounce: 250, immediate: true })

function select(r: { id: string } | null) {
  emit('update:modelValue', r?.id ?? null)
  emit('close')
}
</script>

<style scoped>
.picker-wrap {
  background: var(--bg-card);
  border: 0.5px solid var(--border-strong);
  border-radius: 4px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  max-height: 420px;
}

.picker-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 10px 12px;
  border-bottom: 0.5px solid var(--border);
}
.picker-title { font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-faint); margin: 0; }
.picker-close { background: none; border: none; cursor: pointer; color: var(--text-faint); font-size: 12px; line-height: 1; }

.picker-search { padding: 8px 10px; border-bottom: 0.5px solid var(--border); }
.search-input {
  width: 100%; padding: 5px 8px; font-size: 12px;
  background: var(--bg); border: 0.5px solid var(--border-strong);
  border-radius: 3px; color: var(--text); outline: none;
}
.search-input:focus { border-color: var(--accent-border); }

.picker-results { overflow-y: auto; flex: 1; }
.picker-loading, .picker-empty { font-size: 11px; color: var(--text-faint); padding: 1rem 12px; }

.result-item {
  display: block; width: 100%; text-align: left;
  padding: 8px 12px; border: none; background: none;
  cursor: pointer; transition: background 0.1s;
  border-bottom: 0.5px solid var(--border);
}
.result-item:hover { background: var(--bg-soft); }
.result-item.selected { background: var(--accent-bg); }

.result-title { display: block; font-size: 13px; color: var(--text); }
.result-slug { display: block; font-size: 10px; color: var(--text-faint); margin: 1px 0 4px; }
.result-tags { display: flex; gap: 4px; flex-wrap: wrap; }
.tag { font-size: 9px; padding: 1px 5px; background: var(--bg-soft); border: 0.5px solid var(--border); border-radius: 10px; color: var(--text-faint); }
.clear-item { border-bottom: none; }
</style>
