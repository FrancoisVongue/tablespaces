<template>
  <div v-if="page" class="page-panel">

    <!-- Header -->
    <div class="panel-header">
      <div class="panel-meta">
        <span v-for="tag in page.tags" :key="tag" class="tag font-mono">{{ tag }}</span>
      </div>
      <h2 class="panel-title font-serif">{{ page.title }}</h2>
      <div v-if="page.usedIn?.length > 1" class="used-in">
        <span class="used-label font-mono">also in</span>
        <NuxtLink
          v-for="ref in otherParents"
          :key="ref.projectionId"
          :to="`/table/${ref.projectionSlug}/${pageSlug}`"
          class="used-link font-mono"
        >{{ ref.projectionTitle }}</NuxtLink>
      </div>
    </div>

    <!-- Prose -->
    <div v-if="page.prose" class="panel-prose" v-html="renderedProse" />

    <!-- Embedded table -->
    <div v-if="page.embeddedProjection" class="panel-table">
      <p class="table-label font-mono">{{ page.embeddedProjection.title }}</p>
      <div class="overflow-x-auto">
        <TableProjection
          :projection="page.embeddedProjection"
          :selected-cell="selectedEmbedCell"
          @select="onEmbedCellClick"
        />
      </div>
    </div>

    <!-- Alternatives: other pages with same tags -->
    <div v-if="altPages && altPages.length" class="panel-alts">
      <p class="alts-label font-mono">other perspectives</p>
      <NuxtLink
        v-for="alt in altPages"
        :key="alt.id"
        :to="`/p/${alt.slug}`"
        class="alt-card"
      >
        <span class="alt-title">{{ alt.title }}</span>
        <span class="alt-tags font-mono">{{ alt.tags.slice(0, 3).join(' · ') }}</span>
      </NuxtLink>
    </div>

    <!-- Link to canonical page -->
    <div class="panel-footer">
      <NuxtLink :to="`/p/${pageSlug}`" class="canon-link font-mono">
        open full page ↗
      </NuxtLink>
    </div>
  </div>

  <div v-else-if="status === 'error'" class="panel-error font-mono">
    page not found
  </div>
</template>

<script setup lang="ts">
import type { PageData, SearchResult } from '~/types/tablespace'

const route = useRoute()
const router = useRouter()
const pageSlug = route.params.page as string
const tableSlug = route.params.slug as string

const { data: page, status } = await useFetch<PageData>(`/api/pages/by-slug/${pageSlug}`)

useHead(() => ({
  title: page.value ? `${page.value.title} — tablespaces` : 'tablespaces',
}))

const selectedEmbedCell = ref<string | null>(null)

// Simple markdown → HTML (bold, italic, code, headings, paragraphs)
const renderedProse = computed(() => {
  if (!page.value?.prose) return ''
  return page.value.prose
    .replace(/^## (.+)$/gm, '<h3>$1</h3>')
    .replace(/^### (.+)$/gm, '<h4>$1</h4>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(?!<h[234]>)/, '<p>')
    .replace(/$(?!<\/h[234]>)/, '</p>')
})

// Other tables that also reference this page
const otherParents = computed(() =>
  (page.value?.usedIn ?? []).filter(r => r.projectionSlug !== tableSlug),
)

// Alternative pages by first tag
const firstTag = computed(() => page.value?.tags?.[0] ?? '')
const { data: altResult } = firstTag.value
  ? await useFetch<SearchResult>('/api/search', { query: { q: firstTag.value } })
  : { data: ref(null) }

const altPages = computed(() =>
  (altResult.value?.pages ?? []).filter(p => p.slug !== pageSlug).slice(0, 4),
)

function onEmbedCellClick(cellKey: string) {
  if (!page.value?.embeddedProjection) return
  const cell = page.value.embeddedProjection.cells[cellKey]
  if (cell?.pageSlug) {
    router.push(`/table/${page.value.embeddedProjection.slug}/${cell.pageSlug}`)
  }
  else {
    selectedEmbedCell.value = selectedEmbedCell.value === cellKey ? null : cellKey
  }
}
</script>

<style scoped>
.page-panel { padding: 1.5rem; display: flex; flex-direction: column; gap: 1.25rem; }

.panel-header { display: flex; flex-direction: column; gap: 6px; }
.panel-meta { display: flex; flex-wrap: wrap; gap: 5px; }
.tag { font-size: 10px; padding: 2px 7px; background: var(--accent-bg); border: 0.5px solid var(--accent-border); border-radius: 20px; color: var(--accent-text); }
.panel-title { font-size: 26px; font-weight: 400; margin: 0; letter-spacing: -0.02em; line-height: 1.15; }

.used-in { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.used-label { font-size: 9px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--text-faint); }
.used-link { font-size: 10px; color: var(--accent); text-decoration: none; border-bottom: 0.5px solid var(--accent-border); }

.panel-prose { font-size: 14px; line-height: 1.65; color: var(--text-muted); }
.panel-prose :deep(h3) { font-size: 14px; font-weight: 600; color: var(--text); margin: 1rem 0 0.35rem; font-family: 'IBM Plex Sans', sans-serif; }
.panel-prose :deep(h4) { font-size: 13px; font-weight: 600; color: var(--text); margin: 0.75rem 0 0.25rem; font-family: 'IBM Plex Sans', sans-serif; }
.panel-prose :deep(strong) { color: var(--text); font-weight: 600; }
.panel-prose :deep(code) { font-family: 'IBM Plex Mono', monospace; font-size: 12px; background: var(--bg-soft); border: 0.5px solid var(--border-strong); border-radius: 3px; padding: 1px 5px; color: var(--text); }
.panel-prose :deep(p) { margin: 0 0 0.75rem; }

.panel-table { display: flex; flex-direction: column; gap: 6px; }
.table-label { font-size: 9px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--text-faint); margin: 0; }

.panel-alts { display: flex; flex-direction: column; gap: 6px; border-top: 0.5px solid var(--border); padding-top: 1rem; }
.alts-label { font-size: 9px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--text-faint); margin: 0 0 4px; }
.alt-card { display: flex; flex-direction: column; gap: 2px; text-decoration: none; padding: 8px 10px; border: 0.5px solid var(--border-strong); border-radius: 4px; transition: border-color 0.12s; }
.alt-card:hover { border-color: var(--accent-border); }
.alt-title { font-size: 13px; color: var(--text); }
.alt-tags { font-size: 10px; color: var(--text-faint); }

.panel-footer { border-top: 0.5px solid var(--border); padding-top: 1rem; }
.canon-link { font-size: 11px; color: var(--text-faint); text-decoration: none; }
.canon-link:hover { color: var(--accent); }

.panel-error { padding: 2rem; font-size: 12px; color: var(--text-faint); }
</style>
