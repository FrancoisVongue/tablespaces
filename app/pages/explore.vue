<template>
  <div class="explore-wrap">

    <header class="explore-header">
      <div>
        <p class="eyebrow"><span class="eyebrow-dot" />tablespaces</p>
        <h1 class="explore-title font-serif">Explore</h1>
      </div>
      <NuxtLink to="/search" class="search-link font-mono">search ↗</NuxtLink>
    </header>

    <!-- Pages -->
    <section class="explore-section">
      <div class="section-header">
        <h2 class="section-title font-mono">Pages</h2>
        <span class="section-count font-mono">{{ pages?.length ?? 0 }}</span>
      </div>
      <div v-if="pages?.length" class="pages-list">
        <NuxtLink
          v-for="page in pages"
          :key="page.id"
          :to="`/p/${page.slug}`"
          class="page-card panel"
        >
          <div class="card-top">
            <div class="card-tags">
              <span v-for="tag in page.tags.slice(0, 3)" :key="tag" class="tag font-mono">{{ tag }}</span>
            </div>
            <span class="card-date font-mono">{{ formatDate(page.updatedAt) }}</span>
          </div>
          <h3 class="card-title">{{ page.title }}</h3>
          <div v-if="page.projectionId" class="card-badge font-mono">has table</div>
        </NuxtLink>
      </div>
      <p v-else class="empty font-mono">No published pages yet.</p>
    </section>

    <!-- Tables -->
    <section class="explore-section">
      <div class="section-header">
        <h2 class="section-title font-mono">Tables</h2>
        <span class="section-count font-mono">{{ tables?.length ?? 0 }}</span>
      </div>
      <div v-if="tables?.length" class="tables-list">
        <NuxtLink
          v-for="table in tables"
          :key="table.id"
          :to="`/table/${table.slug}`"
          class="table-card panel"
        >
          <div class="card-top">
            <div class="card-tags">
              <span v-for="tag in table.tags.slice(0, 3)" :key="tag" class="tag font-mono">{{ tag }}</span>
            </div>
            <span class="card-date font-mono">{{ formatDate(table.updatedAt) }}</span>
          </div>
          <h3 class="card-title">{{ table.title }}</h3>
          <p v-if="table.description" class="card-desc">{{ table.description }}</p>
        </NuxtLink>
      </div>
      <p v-else class="empty font-mono">No published tables yet.</p>
    </section>

  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Explore — tablespaces' })

const [{ data: pages }, { data: tablesRaw }] = await Promise.all([
  useFetch<Array<{ id: string; slug: string; title: string; tags: string[]; projectionId: string | null; updatedAt: string | null }>>('/api/pages'),
  useFetch<Array<{ id: string; slug: string; title: string; description: string; tags: string[]; updatedAt: string | null }>>('/api/projections'),
])

const tables = computed(() =>
  (tablesRaw.value ?? []).map(t => ({
    ...t,
    tags: typeof t.tags === 'string' ? JSON.parse(t.tags) : t.tags,
  })),
)

function formatDate(d: string | null) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en', { month: 'short', day: 'numeric' })
}
</script>

<style scoped>
.explore-wrap { max-width: 860px; margin: 0 auto; padding: 0 1.5rem 5rem; }

.explore-header {
  display: flex; justify-content: space-between; align-items: flex-end;
  padding: 2rem 0 1.5rem; border-bottom: 0.5px solid var(--border); margin-bottom: 2.5rem;
}
.explore-title { font-size: 48px; font-weight: 400; margin: 0.5rem 0 0; letter-spacing: -0.025em; }
.search-link { font-size: 12px; color: var(--accent); text-decoration: none; border: 0.5px solid var(--accent-border); border-radius: 4px; padding: 5px 12px; }

.explore-section { margin-bottom: 3rem; }
.section-header { display: flex; align-items: baseline; gap: 10px; margin-bottom: 1rem; }
.section-title { font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--text-faint); margin: 0; }
.section-count { font-size: 10px; color: var(--border-strong); }

.pages-list, .tables-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 8px; }

.page-card, .table-card { display: flex; flex-direction: column; gap: 5px; text-decoration: none; color: inherit; transition: border-color 0.12s; }
.page-card:hover, .table-card:hover { border-color: var(--accent-border); }

.card-top { display: flex; justify-content: space-between; align-items: flex-start; }
.card-tags { display: flex; flex-wrap: wrap; gap: 4px; }
.tag { font-size: 9px; padding: 1px 6px; background: var(--bg-soft); border: 0.5px solid var(--border); border-radius: 20px; color: var(--text-faint); }
.card-date { font-size: 10px; color: var(--text-faint); white-space: nowrap; }
.card-title { font-size: 15px; font-weight: 400; margin: 0; color: var(--text); line-height: 1.3; }
.card-desc { font-size: 12px; color: var(--text-faint); margin: 0; line-height: 1.4; }
.card-badge { font-size: 9px; color: var(--accent); letter-spacing: 0.06em; }

.empty { font-size: 12px; color: var(--text-faint); padding: 1rem 0; }
</style>
