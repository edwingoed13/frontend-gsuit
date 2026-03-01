<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-xl font-bold">Directory • Editar usuario</h1>
      <RouterLink to="/users" class="btn">Volver</RouterLink>
    </div>

    <div v-if="error" class="rounded-xl bg-red-500/10 ring-1 ring-red-500/20 px-4 py-3">
      <p class="text-sm text-red-200 font-medium">{{ error }}</p>
    </div>

    <div class="grid gap-4 md:grid-cols-2">
      <div class="rounded-2xl bg-white/5 ring-1 ring-white/10 p-6">
        <div class="flex items-center justify-between">
          <h2 class="font-bold">Detalle</h2>
          <button class="btn" @click="load" :disabled="loading">{{ loading ? '...' : 'Actualizar' }}</button>
        </div>

        <pre class="mt-3 text-xs bg-black/30 rounded-xl ring-1 ring-white/10 p-3 overflow-auto max-h-[60vh]">{{ userJson }}</pre>
      </div>

      <div class="rounded-2xl bg-white/5 ring-1 ring-white/10 p-6">
        <h2 class="font-bold">Cambiar contraseña</h2>
        <p class="text-xs text-slate-400 mt-1">El backend actual soporta: <code>email + password</code> en <code>/api/directory/users/patch</code>.</p>

        <form class="mt-4 space-y-3" @submit.prevent="resetPass">
          <div>
            <label class="label">Email</label>
            <input class="input" v-model="email" disabled />
          </div>
          <div>
            <label class="label">Nueva contraseña</label>
            <input class="input" v-model="newPassword" placeholder="NuevaClave123!" required />
          </div>

          <button class="btn-primary" type="submit" :disabled="loading2">
            {{ loading2 ? 'Enviando...' : 'Actualizar' }}
          </button>

          <div v-if="ok" class="rounded-xl bg-emerald-500/10 ring-1 ring-emerald-500/20 px-4 py-3">
            <p class="text-sm text-emerald-200 font-medium">Contraseña actualizada ✅</p>
          </div>
        </form>

        <div class="mt-6 border-t border-white/10 pt-4">
          <h3 class="font-bold text-sm">Eliminar usuario</h3>
          <button class="btn-danger mt-2" @click="del" :disabled="loading2">Eliminar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { directoryService } from '@/services/api'

const route = useRoute()
const router = useRouter()

const email = ref(decodeURIComponent(route.params.id))
const loading = ref(false)
const loading2 = ref(false)
const error = ref(null)
const userJson = ref('—')
const newPassword = ref('')
const ok = ref(false)

async function load() {
  loading.value = true
  error.value = null
  try {
    const r = await directoryService.getUser(email.value)
    const payload = r.data?.message || r.data
    userJson.value = JSON.stringify(payload, null, 2)
  } catch (e) {
    error.value = e.response?.data?.message || e.message || 'No se pudo cargar usuario'
  } finally {
    loading.value = false
  }
}

async function resetPass() {
  loading2.value = true
  error.value = null
  ok.value = false
  try {
    await directoryService.updateUser(email.value, { password: newPassword.value })
    ok.value = true
    newPassword.value = ''
  } catch (e) {
    error.value = e.response?.data?.message || e.message || 'No se pudo actualizar contraseña'
  } finally {
    loading2.value = false
  }
}

async function del() {
  if (!confirm(`¿Eliminar ${email.value}?`)) return
  loading2.value = true
  error.value = null
  try {
    await directoryService.deleteUser(email.value)
    router.push('/users')
  } catch (e) {
    error.value = e.response?.data?.message || e.message || 'No se pudo eliminar'
  } finally {
    loading2.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.label { display:block; font-size:12px; color: rgba(148,163,184,1); margin-bottom:6px; }
.input {
  width: 100%;
  border-radius: 12px;
  background: rgba(2,6,23,0.5);
  color: white;
  padding: 10px 12px;
  border: 1px solid rgba(255,255,255,0.12);
  outline: none;
}
.input:focus { box-shadow: 0 0 0 2px rgba(99,102,241,0.6); }
.btn {
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(255,255,255,0.10);
  border: 1px solid rgba(255,255,255,0.12);
}
.btn:hover { background: rgba(255,255,255,0.14); }
.btn:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-primary {
  padding: 10px 12px;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(99,102,241,0.9), rgba(16,185,129,0.75));
  color: #0b1220;
  font-weight: 800;
}
.btn-danger {
  padding: 10px 12px;
  border-radius: 12px;
  background: rgba(239,68,68,0.18);
  border: 1px solid rgba(239,68,68,0.25);
}
.btn-danger:hover { background: rgba(239,68,68,0.25); }
</style>
