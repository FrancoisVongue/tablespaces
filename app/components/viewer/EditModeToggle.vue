<template>
  <div class="edit-toggle-wrap">
    <button
      class="edit-toggle font-mono"
      :class="{ active: modelValue }"
      :title="modelValue ? 'Exit edit mode' : 'Edit this table'"
      @click="emit('update:modelValue', !modelValue)"
    >
      <span class="toggle-dot" />
      {{ modelValue ? 'editing' : 'edit' }}
    </button>

    <template v-if="modelValue">
      <select
        class="status-pill font-mono"
        :value="status"
        @change="emit('status-change', ($event.target as HTMLSelectElement).value)"
      >
        <option value="draft">draft</option>
        <option value="published">published</option>
      </select>

      <NuxtLink to="/admin" class="dash-link font-mono">dashboard</NuxtLink>
    </template>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  modelValue: boolean
  status: string
}>()

const emit = defineEmits<{
  'update:modelValue': [val: boolean]
  'status-change': [status: string]
}>()
</script>

<style scoped>
.edit-toggle-wrap {
  position: fixed;
  bottom: 1.5rem;
  right: 1.5rem;
  display: flex;
  align-items: center;
  gap: 8px;
  z-index: 50;
}

.edit-toggle {
  display: flex; align-items: center; gap: 6px;
  font-size: 11px; letter-spacing: 0.06em;
  padding: 6px 12px;
  background: var(--bg-card);
  border: 0.5px solid var(--border-strong);
  border-radius: 20px;
  color: var(--text-muted);
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  transition: all 0.15s ease;
}
.edit-toggle:hover { color: var(--text); border-color: var(--accent-border); }
.edit-toggle.active {
  background: var(--accent-bg);
  border-color: var(--accent-border);
  color: var(--accent-text);
}

.toggle-dot {
  width: 5px; height: 5px; border-radius: 50%;
  background: var(--text-faint);
  transition: background 0.15s;
}
.edit-toggle.active .toggle-dot { background: var(--accent); }

.status-pill {
  font-size: 10px; padding: 4px 8px;
  background: var(--bg-card); border: 0.5px solid var(--border-strong);
  border-radius: 20px; color: var(--text-faint); cursor: pointer; outline: none;
}

.dash-link {
  font-size: 10px; letter-spacing: 0.06em;
  color: var(--text-faint); text-decoration: none;
  border-bottom: 0.5px solid var(--border);
  transition: color 0.12s;
}
.dash-link:hover { color: var(--accent); }
</style>
