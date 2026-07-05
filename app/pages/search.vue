<template>
  <div class="search-wrap">

    <header class="search-header">
      <NuxtLink to="/explore" class="back-link font-mono">← explore</NuxtLink>
      <div class="search-box">
        <input
          ref="inputEl"
          v-model="query"
          class="search-input font-mono"
          placeholder="Search pages and tables…"
          autofocus
          @input="onInput"
        >
        <span v-if="pending" class="search-spinner font-mono">…</span>
      </div>
    </header>

    <!-- Results -->
    <main class="search-results">

      <template v-if="query.length >= 2">
        <!-- Pages -->
        <section v-if="result?.pages?.length" class="result-section">
          <p class="result-label font-mono">Pages</p>
          <NuxtLink
            v-for="p in result.pages"
            :key="p.id"
            :to="`/p/${p.slug}`"
            class="result-item"
          >
            <div class="result-top">
              <span class="result-title">{{ p.title }}</span>
              <span class="result-tags font-mono">{{ p.tags.slice(0, 3).join(' · ') }}</span>
            </div>
            <p class="result-snippet">{{ snippet(p.prose) }}</p>
          </NuxtLink>
        </section>

        <!-- Tables -->
        <section v-if="result?.tables?.length" class="result-section">
          <p class="result-label font-mono">Tables</p>
          <NuxtLink
            v-for="t in result.tables"
            :key="t.id"
            :to="`/table/${t.slug}`"
            class="result-item"
          >
            <div class="result-top">
              <span class="result-title">{{ t.title }}</span>
              <span class="result-badge font-mono">table</span>
            </div>
            <p class="result-snippet">{{ t.description }}</p>
          </NuxtLink>
        </section>

        <!-- Empty -->
        <div
          v-if="!pending && result && !result.pages.length && !result.tables.length"
          class="no-results font-mono"
        >
          No results for "{{ query }}"
        </div>
      </template>

      <div v-else class="search-hint font-mono">Type at least 2 characters to search.</div>

    </main>
  </div>
</template>

<script setup lang="ts">
import type { SearchResult } from '~/types/tablespace'

useHead({ title: 'Search — tablespaces' })

const query = ref('')
const result = ref<SearchResult | null>(null)
const pending = ref(false)

let debounce: ReturnType<typeof setTimeout>

function onInput() {
  clearTimeout(debounce)
  if (query.value.length < 2) { result.value = null; return }
  pending.value = true
  debounce = setTimeout(async () => {
    result.value = await $fetch<SearchResult>('/api/search', { query: { q: query.value } })
    pending.value = false
  }, 250)
}

function snippet(prose: string): string {
  return prose.replace(/[#*`]/g, '').slice(0, 140).trim() + (prose.length > 140 ? '…' : '')
}

// Pre-fill from URL query param (?q=...)
const route = useRoute()
onMounted(() => {
  if (route.query.q) {
    query.value = String(route.query.q)
    onInput()
  }
})
</script>

<style scoped>
.search-wrap { max-width: 680px; margin: 0 auto; padding: 0 1.5rem 5rem; }

.search-header { padding: 1.25rem 0 1rem; border-bottom: 0.5px solid var(--border); margin-bottom: 1.5rem; display: flex; flex-direction: column; gap: 0.75rem; }
.back-link { font-size: 11px; color: var(--text-faint); text-decoration: none; }
.back-link:hover { color: var(--accent); }

.search-box { position: relative; }
.search-input {
  width: 100%; font-size: 22px; background: none; border: none; outline: none;
  color: var(--text); border-bottom: 1px solid var(--border-strong); padding: 6px 0;
  transition: border-color 0.12s;
}
.search-input:focus { border-bottom-color: var(--accent-border); }
.search-input::placeholder { color: var(--text-faint); }
.search-spinner { position: absolute; right: 0; top: 50%; transform: translateY(-50%); font-size: 12px; color: var(--text-faint); }

.result-section { margin-bottom: 2rem; }
.result-label { font-size: 9px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--text-faint); margin: 0 0 10px; }

.result-item {
  display: flex; flex-direction: column; gap: 4px;
  padding: 10px 0; border-bottom: 0.5px solid var(--border);
  text-decoration: none; transition: none;
}
.result-item:last-child { border-bottom: none; }
.result-item:hover .result-title { color: var(--accent); }

.result-top { display: flex; align-items: baseline; gap: 10px; }
.result-title { font-size: 16px; color: var(--text); }
.result-tags { font-size: 10px; color: var(--text-faint); }
.result-badge { font-size: 9px; color: var(--accent); border: 0.5px solid var(--accent-border); border-radius: 3px; padding: 1px 5px; }
.result-snippet { font-size: 13px; color: var(--text-muted); margin: 0; line-height: 1.5; }

.no-results, .search-hint { font-size: 12px; color: var(--text-faint); padding: 2rem 0; }
</style>
