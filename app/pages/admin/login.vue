<template>
  <div class="login-wrap">
    <div class="login-card panel">
      <p class="eyebrow"><span class="eyebrow-dot" />tablespaces admin</p>
      <h1 class="login-title font-serif">Sign in</h1>
      <form class="login-form" @submit.prevent="login">
        <input
          v-model="email"
          type="email"
          placeholder="Email"
          class="login-input"
          autocomplete="email"
          required
        >
        <input
          v-model="password"
          type="password"
          placeholder="Password"
          class="login-input font-mono"
          autocomplete="current-password"
          required
        >
        <p v-if="error" class="login-error font-mono">{{ error }}</p>
        <button type="submit" class="login-btn" :disabled="loading">
          {{ loading ? 'Signing in…' : 'Sign in' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function login() {
  loading.value = true
  error.value = ''
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: { email: email.value, password: password.value } })
    await navigateTo('/admin')
  }
  catch {
    error.value = 'Invalid credentials'
  }
  finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-wrap {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}
.login-card { width: 100%; max-width: 360px; }
.login-title { font-size: 32px; font-weight: 400; margin: 0.5rem 0 1.5rem; letter-spacing: -0.02em; }
.login-form { display: flex; flex-direction: column; gap: 10px; }
.login-input {
  width: 100%; padding: 8px 12px;
  background: var(--bg);
  border: 0.5px solid var(--border-strong);
  border-radius: 4px;
  color: var(--text);
  font-size: 13px;
  outline: none;
}
.login-input:focus { border-color: var(--accent-border); }
.login-error { font-size: 11px; color: #e03; margin: 0; }
.login-btn {
  padding: 8px 16px;
  background: var(--accent);
  color: #fff;
  border: none;
  border-radius: 4px;
  font-family: 'IBM Plex Sans', sans-serif;
  font-size: 13px;
  cursor: pointer;
  transition: opacity 0.12s;
}
.login-btn:disabled { opacity: 0.6; cursor: default; }
</style>
