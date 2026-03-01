<template>
  <div class="rounded-2xl bg-white/5 ring-1 ring-white/10 p-6">
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-bold">Perfil</h2>
      <button class="btn" @click="loadProfile" :disabled="loading">
        {{ loading ? 'Cargando...' : 'Actualizar' }}
      </button>
    </div>

    <div class="mt-4 text-sm text-slate-200 space-y-1">
      <div><span class="text-slate-400">Email:</span> {{ email }}</div>
      <div><span class="text-slate-400">JWT:</span> <span class="text-slate-300">{{ tokenPreview }}</span></div>
    </div>

    <pre class="mt-4 text-xs bg-black/30 rounded-xl ring-1 ring-white/10 p-3 overflow-auto">{{ raw }}</pre>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { authService } from '@/services/api'

const auth = useAuthStore()
const loading = ref(false)
const raw = ref('—')

const email = computed(() => auth.user?.email || '—')
const tokenPreview = computed(() => (auth.token ? auth.token.slice(0, 18) + '…' : '—'))

async function loadProfile() {
  loading.value = true
  try {
    const r = await authService.getProfile()
    raw.value = JSON.stringify(r.data, null, 2)
  } catch (e) {
    raw.value = 'No se pudo cargar /api/profile'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.btn {
  padding: 8px 12px;
  border-radius: 12px;
  background: rgba(255,255,255,0.10);
  border: 1px solid rgba(255,255,255,0.12);
}
.btn:hover { background: rgba(255,255,255,0.14); }
.btn:disabled { opacity: 0.6; cursor: not-allowed; }
</style>
