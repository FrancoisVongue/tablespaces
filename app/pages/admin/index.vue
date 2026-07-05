<template>
  <div class="wrap">
    <header class="admin-header">
      <div class="admin-brand">
        <p class="eyebrow"><span class="eyebrow-dot" />tablespaces admin</p>
      </div>
      <button class="logout-btn font-mono" @click="logout">sign out</button>
    </header>

    <main class="admin-main">
      <div class="admin-nav">
        <NuxtLink to="/admin/pages" class="nav-link font-mono">Pages</NuxtLink>
        <NuxtLink to="/explore" class="nav-link font-mono" target="_blank">Explore ↗</NuxtLink>
        <NuxtLink to="/search" class="nav-link font-mono" target="_blank">Search ↗</NuxtLink>
      </div>

      <div class="section-header">
        <h1 class="section-title font-serif">Tables</h1>
        <button class="new-btn" @click="showNew = true">+ New table</button>
      </div>

      <div v-if="maps.length === 0" class="empty-state">
        <p>No tables yet. Create your first one.</p>
      </div>

      <div class="map-list">
        <NuxtLink
          v-for="map in maps"
          :key="map.id"
          :to="`/admin/tables/${map.id}`"
          class="map-card panel"
        >
          <div class="map-card-top">
            <span class="map-status font-mono" :class="map.status">{{ map.status }}</span>
            <span class="map-date font-mono">{{ formatDate(map.updatedAt) }}</span>
          </div>
          <h2 class="map-title font-serif">{{ map.title }}</h2>
          <p class="map-desc">{{ map.description || 'No description' }}</p>
          <div v-if="map.tags.length" class="map-tags">
            <span v-for="tag in map.tags" :key="tag" class="tag font-mono">{{ tag }}</span>
          </div>
        </NuxtLink>
      </div>
    </main>

    <!-- New map modal -->
    <div v-if="showNew" class="modal-overlay" @click.self="showNew = false">
      <div class="modal panel">
        <h2 class="modal-title font-serif">New table</h2>
        <form @submit.prevent="createMap">
          <div class="field">
            <label class="field-label font-mono">Title</label>
            <input v-model="newMap.title" class="field-input" placeholder="e.g. netlink as a tensor" required>
          </div>
          <div class="field">
            <label class="field-label font-mono">Slug</label>
            <input v-model="newMap.slug" class="field-input font-mono" placeholder="netlink" required>
          </div>
          <div class="field">
            <label class="field-label font-mono">Description</label>
            <textarea v-model="newMap.description" class="field-input" rows="2" />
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

const { clear } = useUserSession()

const { data: maps, refresh } = await useFetch<{ id: string; slug: string; title: string; description: string; status: string; tags: string[]; updatedAt: Date | null }[]>('/api/projections')

const showNew = ref(false)
const newMap = ref({ title: '', slug: '', description: '' })

watch(() => newMap.value.title, (val) => {
  newMap.value.slug = val.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
})

async function createMap() {
  const defaultAxis = {
    id: 'row',
    name: 'row',
    labels: [{ key: 'A', label: 'A' }],
  }
  const { id } = await $fetch<{ id: string }>('/api/projections', {
    method: 'POST',
    body: {
      ...newMap.value,
      rowAxis: defaultAxis,
      colAxis: { ...defaultAxis, id: 'col', name: 'col' },
      tags: [],
    },
  })
  await navigateTo(`/admin/tables/${id}`)
}

async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await clear()
  await navigateTo('/admin/login')
}

function formatDate(d: Date | null) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en', { month: 'short', day: 'numeric' })
}
</script>

<style scoped>
.wrap { max-width: 860px; margin: 0 auto; padding: 0 1.5rem 4rem; }

.admin-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 1.5rem 0 1rem;
  border-bottom: 0.5px solid var(--border);
  margin-bottom: 2rem;
}
.logout-btn {
  font-size: 11px; color: var(--text-faint); background: none; border: none;
  cursor: pointer; letter-spacing: 0.06em; transition: color 0.12s;
}
.logout-btn:hover { color: var(--text); }

.admin-nav { display: flex; gap: 1rem; margin-bottom: 1.5rem; }
.nav-link { font-size: 12px; color: var(--accent); text-decoration: none; border: 0.5px solid var(--accent-border); border-radius: 4px; padding: 4px 10px; }
.section-header { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 1.25rem; }
.section-title { font-size: 36px; font-weight: 400; margin: 0; letter-spacing: -0.02em; }
.new-btn {
  font-family: 'IBM Plex Sans', sans-serif; font-size: 13px;
  padding: 6px 14px; background: var(--accent); color: #fff;
  border: none; border-radius: 4px; cursor: pointer; transition: opacity 0.12s;
}
.new-btn:hover { opacity: 0.85; }

.map-list { display: flex; flex-direction: column; gap: 10px; }

.map-card { display: block; text-decoration: none; color: inherit; transition: border-color 0.12s; }
.map-card:hover { border-color: var(--accent-border); }

.map-card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
.map-status { font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase; }
.map-status.draft { color: var(--text-faint); }
.map-status.published { color: var(--accent); }
.map-date { font-size: 10px; color: var(--text-faint); }

.map-title { font-size: 20px; font-weight: 400; margin: 0 0 4px; letter-spacing: -0.01em; }
.map-desc { font-size: 13px; color: var(--text-muted); margin: 0 0 8px; }
.map-tags { display: flex; gap: 6px; flex-wrap: wrap; }
.tag { font-size: 10px; padding: 2px 7px; background: var(--bg-soft); border: 0.5px solid var(--border); border-radius: 20px; color: var(--text-faint); }

.empty-state { padding: 3rem 0; font-size: 13px; color: var(--text-faint); }

/* Modal */
.modal-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.3);
  display: flex; align-items: center; justify-content: center;
  padding: 1rem; z-index: 100;
}
.modal { width: 100%; max-width: 440px; }
.modal-title { font-size: 24px; font-weight: 400; margin: 0 0 1.25rem; letter-spacing: -0.02em; }
.field { display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px; }
.field-label { font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-faint); }
.field-input {
  padding: 7px 10px; background: var(--bg); border: 0.5px solid var(--border-strong);
  border-radius: 4px; color: var(--text); font-size: 13px; font-family: 'IBM Plex Sans', sans-serif;
  resize: vertical; outline: none; width: 100%;
}
.field-input:focus { border-color: var(--accent-border); }
.modal-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 1rem; }
.cancel-btn { font-size: 13px; color: var(--text-muted); background: none; border: 0.5px solid var(--border-strong); border-radius: 4px; padding: 6px 14px; cursor: pointer; }
.submit-btn { font-size: 13px; color: #fff; background: var(--accent); border: none; border-radius: 4px; padding: 6px 14px; cursor: pointer; }
</style>
