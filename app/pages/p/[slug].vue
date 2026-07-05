<template>
  <div v-if="page" class="page-wrap">

    <!-- Top bar -->
    <header class="page-topbar">
      <NuxtLink to="/explore" class="back-link font-mono">← explore</NuxtLink>
      <div class="topbar-right">
        <NuxtLink v-if="loggedIn" :to="`/admin/pages/${page.id}`" class="edit-link font-mono">edit ✎</NuxtLink>
      </div>
    </header>

    <!-- Hero -->
    <div class="page-hero">
      <div class="page-meta">
        <span v-for="tag in page.tags" :key="tag" class="tag font-mono">{{ tag }}</span>
        <span v-if="page.authorName" class="author font-mono">by {{ page.authorName }}</span>
      </div>
      <h1 class="page-title font-serif">{{ page.title }}</h1>
    </div>

    <!-- Appears in -->
    <div v-if="page.usedIn?.length" class="appears-in panel">
      <p class="section-label font-mono">appears in</p>
      <div class="appears-list">
        <NuxtLink
          v-for="ref in page.usedIn"
          :key="`${ref.projectionId}-${ref.rowKey}-${ref.colKey}`"
          :to="`/table/${ref.projectionSlug}/${page.slug}`"
          class="appears-card"
        >
          <span class="appears-table">{{ ref.projectionTitle }}</span>
          <span class="appears-cell font-mono">{{ ref.rowKey }}:{{ ref.colKey }}</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Prose -->
    <article v-if="page.prose" class="page-prose" v-html="renderedProse" />

    <!-- Embedded table -->
    <section v-if="page.embeddedProjection" class="page-table">
      <div class="overflow-x-auto">
        <TableProjection
          :projection="page.embeddedProjection"
          :selected-cell="selectedCell"
          @select="onCellClick"
        />
      </div>
    </section>

    <!-- Alternatives -->
    <section v-if="altPages?.length" class="page-alts">
      <p class="section-label font-mono">other perspectives on "{{ firstTag }}"</p>
      <div class="alts-grid">
        <NuxtLink
          v-for="alt in altPages"
          :key="alt.id"
          :to="`/p/${alt.slug}`"
          class="alt-card panel"
        >
          <span class="alt-title">{{ alt.title }}</span>
          <span class="alt-tags font-mono">{{ alt.tags.slice(0, 3).join(' · ') }}</span>
        </NuxtLink>
      </div>
    </section>

  </div>

  <div v-else class="error-state font-mono">page not found</div>
</template>

<script setup lang="ts">
import type { PageData, SearchResult } from '~/types/tablespace'

const route = useRoute()
const router = useRouter()
const slug = route.params.slug as string
const { loggedIn } = useUserSession()

const { data: page } = await useFetch<PageData>(`/api/pages/by-slug/${slug}`)
if (!page.value) throw createError({ statusCode: 404, message: 'Page not found' })

useHead({
  title: `${page.value.title} — tablespaces`,
  meta: [{ name: 'description', content: page.value.prose.slice(0, 160).replace(/[#*`]/g, '') }],
})

const selectedCell = ref<string | null>(null)

const renderedProse = computed(() => {
  if (!page.value?.prose) return ''
  return page.value.prose
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .split('\n\n')
    .map(block => block.startsWith('<h') ? block : `<p>${block}</p>`)
    .join('')
})

const firstTag = computed(() => page.value?.tags?.[0] ?? '')
const { data: altResult } = firstTag.value
  ? await useFetch<SearchResult>('/api/search', { query: { q: firstTag.value } })
  : { data: ref(null) }

const altPages = computed(() =>
  (altResult.value?.pages ?? []).filter(p => p.slug !== slug).slice(0, 4),
)

function onCellClick(cellKey: string) {
  if (!page.value?.embeddedProjection) return
  const cell = page.value.embeddedProjection.cells[cellKey]
  if (cell?.pageSlug) {
    // Navigate to the page in table context
    router.push(`/table/${page.value.embeddedProjection.slug}/${cell.pageSlug}`)
  }
  else {
    selectedCell.value = selectedCell.value === cellKey ? null : cellKey
  }
}
</script>

<style scoped>
.page-wrap { max-width: 760px; margin: 0 auto; padding: 0 1.5rem 5rem; }

.page-topbar {
  display: flex; justify-content: space-between; align-items: center;
  padding: 1rem 0; border-bottom: 0.5px solid var(--border); margin-bottom: 2rem;
}
.back-link { font-size: 11px; color: var(--text-faint); text-decoration: none; }
.back-link:hover { color: var(--accent); }
.edit-link { font-size: 11px; color: var(--accent); text-decoration: none; border: 0.5px solid var(--accent-border); border-radius: 3px; padding: 3px 8px; }

.page-hero { margin-bottom: 1.5rem; }
.page-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-bottom: 0.75rem; }
.tag { font-size: 10px; padding: 2px 8px; background: var(--accent-bg); border: 0.5px solid var(--accent-border); border-radius: 20px; color: var(--accent-text); }
.author { font-size: 10px; color: var(--text-faint); }
.page-title { font-size: 48px; font-weight: 400; margin: 0; letter-spacing: -0.025em; line-height: 1.1; }

.appears-in { margin-bottom: 1.5rem; }
.section-label { font-size: 9px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--text-faint); margin: 0 0 8px; }
.appears-list { display: flex; flex-wrap: wrap; gap: 6px; }
.appears-card { display: flex; flex-direction: column; gap: 1px; text-decoration: none; padding: 6px 10px; border: 0.5px solid var(--border-strong); border-radius: 4px; transition: border-color 0.12s; }
.appears-card:hover { border-color: var(--accent-border); }
.appears-table { font-size: 12px; color: var(--text); }
.appears-cell { font-size: 10px; color: var(--text-faint); }

.page-prose { font-size: 15px; line-height: 1.7; color: var(--text-muted); margin: 1.5rem 0; }
.page-prose :deep(h2) { font-size: 22px; font-weight: 400; color: var(--text); margin: 2rem 0 0.5rem; font-family: 'Instrument Serif', Georgia, serif; letter-spacing: -0.01em; }
.page-prose :deep(h3) { font-size: 15px; font-weight: 600; color: var(--text); margin: 1.25rem 0 0.35rem; }
.page-prose :deep(strong) { color: var(--text); font-weight: 600; }
.page-prose :deep(code) { font-family: 'IBM Plex Mono', monospace; font-size: 12px; background: var(--bg-soft); border: 0.5px solid var(--border-strong); border-radius: 3px; padding: 1px 5px; color: var(--text); }
.page-prose :deep(p) { margin: 0 0 1rem; }

.page-table { margin: 1.5rem 0; }

.page-alts { margin-top: 3rem; border-top: 0.5px solid var(--border); padding-top: 1.5rem; }
.alts-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; margin-top: 0.75rem; }
.alt-card { display: flex; flex-direction: column; gap: 3px; text-decoration: none; transition: border-color 0.12s; }
.alt-card:hover { border-color: var(--accent-border); }
.alt-title { font-size: 13px; color: var(--text); }
.alt-tags { font-size: 10px; color: var(--text-faint); }

.error-state { padding: 4rem 2rem; font-size: 12px; color: var(--text-faint); }
</style>
