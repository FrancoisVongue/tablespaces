<template>
  <div v-if="page" class="editor-wrap">

    <header class="editor-topbar">
      <NuxtLink to="/admin/pages" class="back-link font-mono">← pages</NuxtLink>
      <div class="topbar-center">
        <input v-model="page.title" class="title-input font-serif" @blur="save" />
        <span class="topbar-sep">/</span>
        <input v-model="page.slug" class="slug-input font-mono" @blur="save" />
      </div>
      <div class="topbar-actions">
        <span v-if="saving" class="autosave font-mono">saving…</span>
        <select v-model="page.status" class="status-select font-mono" @change="save">
          <option value="draft">draft</option>
          <option value="published">published</option>
        </select>
        <NuxtLink :to="`/p/${page.slug}`" target="_blank" class="preview-btn font-mono">preview ↗</NuxtLink>
      </div>
    </header>

    <div class="editor-body">

      <!-- LEFT: prose + tags + embedded table -->
      <div class="editor-left">

        <!-- Tags -->
        <div class="meta-bar">
          <span class="meta-label font-mono">tags</span>
          <div class="tags-input">
            <span v-for="(tag, i) in page.tags" :key="i" class="tag font-mono">
              {{ tag }}
              <button class="tag-remove" @click="removeTag(i)">✕</button>
            </span>
            <input
              v-model="tagInput"
              class="tag-chip-input font-mono"
              placeholder="add tag…"
              @keydown.enter.prevent="addTag"
            >
          </div>
        </div>

        <!-- Prose editor -->
        <div class="prose-editor">
          <label class="meta-label font-mono">content (markdown)</label>
          <textarea
            v-model="page.prose"
            class="prose-textarea font-mono"
            placeholder="Write in markdown…&#10;&#10;## Heading&#10;**bold**, *italic*, `code`"
            @blur="save"
          />
        </div>

        <!-- Embedded table picker -->
        <div class="embed-section">
          <span class="meta-label font-mono">embedded table</span>
          <div v-if="page.projectionId" class="embed-current">
            <span class="embed-title">{{ embeddedTableTitle }}</span>
            <button class="embed-remove font-mono" @click="detachTable">remove</button>
          </div>
          <div v-else class="embed-picker">
            <select v-model="selectedTableId" class="table-select font-mono" @change="attachTable">
              <option value="">— attach a table —</option>
              <option v-for="t in allTables" :key="t.id" :value="t.id">{{ t.title }}</option>
            </select>
          </div>
        </div>

      </div>

      <!-- RIGHT: live preview -->
      <div class="editor-right">
        <p class="meta-label font-mono">preview</p>
        <h2 class="preview-title font-serif">{{ page.title }}</h2>
        <div class="preview-tags">
          <span v-for="tag in page.tags" :key="tag" class="tag font-mono">{{ tag }}</span>
        </div>
        <div class="preview-prose" v-html="renderedProse" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'admin', layout: false })

const route = useRoute()
const pageId = route.params.id as string
const saving = ref(false)
const tagInput = ref('')
const selectedTableId = ref('')

const { data: page } = await useFetch<{
  id: string; slug: string; title: string; prose: string; tags: string[]
  status: string; projectionId: string | null
}>(`/api/pages/${pageId}`, {
  transform: (d: Record<string, unknown>) => ({
    ...d,
    tags: Array.isArray(d.tags) ? d.tags : JSON.parse(d.tags as string ?? '[]'),
  }),
})

const { data: allTablesRaw } = await useFetch<Array<{ id: string; title: string; slug: string }>>('/api/projections')
const allTables = computed(() => allTablesRaw.value ?? [])

const embeddedTableTitle = computed(() => {
  if (!page.value?.projectionId) return ''
  return allTables.value.find(t => t.id === page.value!.projectionId)?.title ?? page.value!.projectionId
})

const renderedProse = computed(() => {
  if (!page.value?.prose) return '<p style="color: var(--text-faint); font-size: 13px">Nothing written yet.</p>'
  return page.value.prose
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .split('\n\n')
    .map(b => b.startsWith('<h') ? b : `<p>${b}</p>`)
    .join('')
})

let saveTimer: ReturnType<typeof setTimeout>
async function save() {
  if (!page.value) return
  clearTimeout(saveTimer)
  saveTimer = setTimeout(async () => {
    saving.value = true
    await $fetch(`/api/pages/${pageId}`, {
      method: 'PUT',
      body: {
        title:        page.value!.title,
        slug:         page.value!.slug,
        prose:        page.value!.prose,
        tags:         page.value!.tags,
        projectionId: page.value!.projectionId,
        status:       page.value!.status,
      },
    })
    saving.value = false
  }, 800)
}

function addTag() {
  const v = tagInput.value.trim().toLowerCase().replace(/\s+/g, '-')
  if (v && page.value && !page.value.tags.includes(v)) {
    page.value.tags.push(v)
    save()
  }
  tagInput.value = ''
}

function removeTag(i: number) {
  page.value?.tags.splice(i, 1)
  save()
}

function attachTable() {
  if (!page.value || !selectedTableId.value) return
  page.value.projectionId = selectedTableId.value
  save()
}

function detachTable() {
  if (!page.value) return
  page.value.projectionId = null
  selectedTableId.value = ''
  save()
}
</script>

<style scoped>
.editor-wrap { display: flex; flex-direction: column; min-height: 100vh; }
.editor-topbar { display: flex; align-items: center; gap: 1rem; padding: 0.75rem 1.5rem; border-bottom: 0.5px solid var(--border); background: var(--bg-card); position: sticky; top: 0; z-index: 10; }
.back-link { font-size: 11px; color: var(--text-faint); text-decoration: none; white-space: nowrap; }
.topbar-center { display: flex; align-items: center; gap: 6px; flex: 1; }
.topbar-sep { color: var(--border-strong); }
.title-input { font-size: 18px; font-weight: 400; background: none; border: none; outline: none; color: var(--text); flex: 1; border-bottom: 0.5px solid transparent; transition: border-color 0.12s; font-family: 'Instrument Serif', Georgia, serif; }
.title-input:focus { border-bottom-color: var(--accent-border); }
.slug-input { font-size: 12px; background: none; border: none; outline: none; color: var(--text-faint); width: 180px; border-bottom: 0.5px solid transparent; transition: border-color 0.12s; font-family: 'IBM Plex Mono', monospace; }
.slug-input:focus { border-bottom-color: var(--accent-border); }
.topbar-actions { display: flex; align-items: center; gap: 10px; }
.autosave { font-size: 10px; color: var(--text-faint); letter-spacing: 0.06em; }
.status-select { font-size: 11px; color: var(--text-faint); background: none; border: 0.5px solid var(--border-strong); border-radius: 3px; padding: 3px 6px; cursor: pointer; outline: none; font-family: 'IBM Plex Mono', monospace; }
.preview-btn { font-size: 11px; color: var(--accent); text-decoration: none; border: 0.5px solid var(--accent-border); border-radius: 3px; padding: 3px 8px; font-family: 'IBM Plex Mono', monospace; }

.editor-body { display: grid; grid-template-columns: 1fr 1fr; flex: 1; align-items: start; }
.editor-left { padding: 1.5rem; border-right: 0.5px solid var(--border); display: flex; flex-direction: column; gap: 1.25rem; }
.editor-right { padding: 1.5rem; position: sticky; top: 49px; max-height: calc(100vh - 49px); overflow-y: auto; }

.meta-label { font-size: 9px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--text-faint); display: block; margin-bottom: 6px; }
.meta-bar { display: flex; align-items: flex-start; gap: 10px; flex-wrap: wrap; }
.tags-input { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; padding: 5px 8px; background: var(--bg); border: 0.5px solid var(--border-strong); border-radius: 4px; flex: 1; }
.tag { font-size: 10px; display: flex; align-items: center; gap: 4px; padding: 2px 7px; background: var(--accent-bg); border: 0.5px solid var(--accent-border); border-radius: 10px; color: var(--accent-text); }
.tag-remove { background: none; border: none; cursor: pointer; color: inherit; opacity: 0.5; font-size: 9px; padding: 0; }
.tag-chip-input { border: none; outline: none; background: none; font-family: 'IBM Plex Mono', monospace; font-size: 10px; color: var(--text); min-width: 60px; }

.prose-editor { display: flex; flex-direction: column; gap: 6px; }
.prose-textarea { width: 100%; min-height: 320px; padding: 10px; background: var(--bg); border: 0.5px solid var(--border-strong); border-radius: 4px; color: var(--text); font-size: 13px; line-height: 1.6; resize: vertical; outline: none; font-family: 'IBM Plex Mono', monospace; }
.prose-textarea:focus { border-color: var(--accent-border); }

.embed-section { display: flex; flex-direction: column; gap: 6px; }
.embed-current { display: flex; align-items: center; gap: 10px; padding: 8px 10px; background: var(--bg); border: 0.5px solid var(--border-strong); border-radius: 4px; }
.embed-title { font-size: 13px; color: var(--text); flex: 1; }
.embed-remove { font-size: 11px; color: var(--text-faint); background: none; border: none; cursor: pointer; font-family: 'IBM Plex Mono', monospace; }
.table-select { width: 100%; font-size: 12px; padding: 7px 10px; background: var(--bg); border: 0.5px solid var(--border-strong); border-radius: 4px; color: var(--text); outline: none; font-family: 'IBM Plex Mono', monospace; }

.preview-title { font-size: 28px; font-weight: 400; margin: 0 0 8px; letter-spacing: -0.02em; }
.preview-tags { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 1rem; }
.preview-prose { font-size: 14px; line-height: 1.65; color: var(--text-muted); }
.preview-prose :deep(h2) { font-size: 18px; font-weight: 400; color: var(--text); margin: 1.25rem 0 0.4rem; font-family: 'Instrument Serif', Georgia, serif; }
.preview-prose :deep(h3) { font-size: 14px; font-weight: 600; color: var(--text); margin: 1rem 0 0.3rem; }
.preview-prose :deep(strong) { color: var(--text); font-weight: 600; }
.preview-prose :deep(code) { font-family: 'IBM Plex Mono', monospace; font-size: 12px; background: var(--bg-soft); border: 0.5px solid var(--border-strong); border-radius: 3px; padding: 1px 5px; }
.preview-prose :deep(p) { margin: 0 0 0.75rem; }
</style>
