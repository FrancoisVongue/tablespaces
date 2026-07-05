<template>
  <div class="axis-editor">
    <div v-for="(label, i) in modelValue" :key="i" class="label-row">
      <input v-model="label.key" class="key-input font-mono" placeholder="key" @blur="emit('update')" />
      <input v-model="label.label" class="label-input font-mono" placeholder="label" @blur="emit('update')" />
      <input v-model="label.sublabel" class="sub-input font-mono" placeholder="sub" @blur="emit('update')" />
      <label class="outside-label">
        <input v-model="label.outside" type="checkbox" @change="emit('update')" />
        <span class="font-mono">out</span>
      </label>
      <button class="remove-btn" @click="remove(i)">✕</button>
    </div>
    <button class="add-btn font-mono" @click="add">+ row</button>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: { key: string; label: string; sublabel?: string; outside?: boolean }[]
}>()
const emit = defineEmits<{
  'update:modelValue': [val: typeof props.modelValue]
  update: []
}>()

function add() {
  emit('update:modelValue', [...props.modelValue, { key: '', label: '' }])
  emit('update')
}

function remove(i: number) {
  const next = [...props.modelValue]
  next.splice(i, 1)
  emit('update:modelValue', next)
  emit('update')
}
</script>

<style scoped>
.axis-editor { display: flex; flex-direction: column; gap: 4px; }
.label-row { display: flex; gap: 4px; align-items: center; }
.key-input { width: 44px; }
.label-input { width: 90px; }
.sub-input { width: 60px; }
.key-input, .label-input, .sub-input {
  padding: 3px 5px; font-size: 11px;
  background: var(--bg); border: 0.5px solid var(--border-strong); border-radius: 3px;
  color: var(--text); outline: none;
}
.key-input:focus, .label-input:focus, .sub-input:focus { border-color: var(--accent-border); }
.outside-label { display: flex; align-items: center; gap: 3px; cursor: pointer; }
.outside-label span { font-size: 9px; color: var(--text-faint); }
.remove-btn { background: none; border: none; cursor: pointer; color: var(--text-faint); font-size: 10px; }
.remove-btn:hover { color: var(--text); }
.add-btn { font-size: 10px; color: var(--accent); background: none; border: 0.5px solid var(--accent-border); border-radius: 3px; padding: 2px 8px; cursor: pointer; align-self: flex-start; margin-top: 2px; }
</style>
