<template>
  <div class="wrap">
    <header class="admin-header">
      <div>
        <NuxtLink to="/admin" class="back-link font-mono">← admin</NuxtLink>
        <h1 class="section-title font-serif">Pages</h1>
      </div>
      <button class="new-btn" @click="showNew = true">+ New page</button>
    </header>

    <div v-if="!pages?.length" class="empty font-mono">No pages yet.</div>

    <div class="page-list">
      <NuxtLink
        v-for="p in pages"
        :key="p.id"
        :to="`/admin/pages/${p.id}`"
        class="page-card panel"
      >
        <div class="card-top">
          <span class="status font-mono" :class="p.status">{{ p.status }}</span>
          <span class="date font-mono">{{ formatDate(p.updatedAt) }}</span>
        </div>
        <h2 class="card-title font-serif">{{ p.title }}</h2>
        <div class="card-tags">
          <span v-for="tag in p.tags" :key="tag" class="tag font-mono">{{ tag }}</span>
        </div>
        <span v-if="p.projectionId" class="has-table font-mono">+ embedded table</span>
      </NuxtLink>
    </div>

    <!-- New page modal -->
    <div v-if="showNew" class="modal-overlay" @click.self="showNew = false">
      <div class="modal panel">
        <h2 class="modal-title font-serif">New page</h2>
        <form @submit.prevent="createPage">
          <div class="field">
            <label class="field-label font-mono">Title</label>
            <input v-model="newPage.title" class="field-input" placeholder="e.g. Linux kernel" required>
          </div>
          <div class="field">
            <label class="field-label font-mono">Slug</label>
            <input v-model="newPage.slug" class="field-input font-mono" placeholder="linux-kernel" required>
          </div>
          <div class="modal-actions">
            <button type="button" class="cancel-btn" @click="showNew = false">Cancel</button>
            <button type="submit" class="submit-btn">Create & edit</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'admin' })

const showNew = ref(false)
const newPage = ref({ title: '', slug: '' })

watch(() => newPage.value.title, val => {
  newPage.value.slug = val.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
})

const { data: pages, refresh } = await useFetch<Array<{
  id: string; slug: string; title: string; tags: string[]; status: string
  projectionId: string | null; updatedAt: string | null
}>>('/api/pages', { query: { status: 'all' } })

async function createPage() {
  const { id } = await $fetch<{ id: string }>('/api/pages', {
    method: 'POST',
    body: newPage.value,
  })
  await navigateTo(`/admin/pages/${id}`)
}

function formatDate(d: string | null) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en', { month: 'short', day: 'numeric' })
}
</script>

<style scoped>
.wrap { max-width: 860px; margin: 0 auto; padding: 0 1.5rem 4rem; }
.admin-header { display: flex; justify-content: space-between; align-items: flex-end; padding: 1.5rem 0 1rem; border-bottom: 0.5px solid var(--border); margin-bottom: 1.5rem; }
.back-link { font-size: 11px; color: var(--text-faint); text-decoration: none; display: block; margin-bottom: 4px; }
.section-title { font-size: 36px; font-weight: 400; margin: 0; letter-spacing: -0.02em; }
.new-btn { font-size: 13px; padding: 6px 14px; background: var(--accent); color: #fff; border: none; border-radius: 4px; cursor: pointer; font-family: 'IBM Plex Sans', sans-serif; }
.page-list { display: flex; flex-direction: column; gap: 8px; }
.page-card { display: block; text-decoration: none; color: inherit; transition: border-color 0.12s; }
.page-card:hover { border-color: var(--accent-border); }
.card-top { display: flex; justify-content: space-between; margin-bottom: 5px; }
.status { font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase; }
.status.draft { color: var(--text-faint); }
.status.published { color: var(--accent); }
.date { font-size: 10px; color: var(--text-faint); }
.card-title { font-size: 18px; font-weight: 400; margin: 0 0 6px; letter-spacing: -0.01em; }
.card-tags { display: flex; gap: 5px; flex-wrap: wrap; margin-bottom: 4px; }
.tag { font-size: 10px; padding: 2px 6px; background: var(--bg-soft); border: 0.5px solid var(--border); border-radius: 10px; color: var(--text-faint); }
.has-table { font-size: 10px; color: var(--accent); letter-spacing: 0.04em; }
.empty { font-size: 12px; color: var(--text-faint); padding: 2rem 0; }
/* Modal */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; padding: 1rem; z-index: 100; }
.modal { width: 100%; max-width: 440px; }
.modal-title { font-size: 24px; font-weight: 400; margin: 0 0 1.25rem; }
.field { display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px; }
.field-label { font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-faint); }
.field-input { padding: 7px 10px; background: var(--bg); border: 0.5px solid var(--border-strong); border-radius: 4px; color: var(--text); font-size: 13px; font-family: 'IBM Plex Sans', sans-serif; outline: none; }
.field-input:focus { border-color: var(--accent-border); }
.modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 1rem; }
.cancel-btn { font-size: 13px; color: var(--text-muted); background: none; border: 0.5px solid var(--border-strong); border-radius: 4px; padding: 6px 14px; cursor: pointer; }
.submit-btn { font-size: 13px; color: #fff; background: var(--accent); border: none; border-radius: 4px; padding: 6px 14px; cursor: pointer; }
</style>
