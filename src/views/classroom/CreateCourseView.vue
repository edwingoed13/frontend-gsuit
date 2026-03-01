<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-xl font-bold">Classroom • Crear curso</h1>
      <RouterLink to="/courses" class="btn">Volver</RouterLink>
    </div>

    <div class="rounded-2xl bg-white/5 ring-1 ring-white/10 p-6">
      <form class="space-y-4" @submit.prevent="submit">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="sm:col-span-2">
            <label class="label">Nombre</label>
            <input v-model="form.name" class="input" placeholder="Curso de Prueba" required />
          </div>
          <div>
            <label class="label">Sección (opcional)</label>
            <input v-model="form.section" class="input" placeholder="2026-I" />
          </div>
          <div>
            <label class="label">Descripción (opcional)</label>
            <input v-model="form.descriptionHeading" class="input" placeholder="CEPREUNA" />
          </div>
        </div>

        <div v-if="error" class="rounded-xl bg-red-500/10 ring-1 ring-red-500/20 px-4 py-3">
          <p class="text-sm text-red-200 font-medium">{{ error }}</p>
        </div>
        <div v-if="ok" class="rounded-xl bg-emerald-500/10 ring-1 ring-emerald-500/20 px-4 py-3">
          <p class="text-sm text-emerald-200 font-medium">Curso creado ✅</p>
        </div>

        <button class="btn-primary" type="submit" :disabled="loading">
          {{ loading ? 'Creando...' : 'Crear' }}
        </button>

        <pre class="mt-2 text-xs bg-black/30 rounded-xl ring-1 ring-white/10 p-3 overflow-auto">{{ debug }}</pre>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { classroomService } from '@/services/api'

const router = useRouter()
const loading = ref(false)
const error = ref(null)
const ok = ref(false)
const debug = ref('—')

const form = ref({
  name: '',
  section: '',
  descriptionHeading: ''
})

async function submit() {
  loading.value = true
  error.value = null
  ok.value = false
  debug.value = ''
  try {
    const r = await classroomService.createCourse(form.value)
    debug.value = JSON.stringify(r.data, null, 2)
    ok.value = true
    // si el backend devuelve courseId/id, redirigir
    const payload = r.data?.message || r.data
    const id = payload.id || payload.courseId || payload?.message?.id
    setTimeout(() => router.push('/courses'), 700)
  } catch (e) {
    error.value = e.response?.data?.message || e.message || 'Error creando curso'
    debug.value = JSON.stringify(e.response?.data || {}, null, 2)
  } finally {
    loading.value = false
  }
}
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
.btn-primary {
  padding: 10px 12px;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(99,102,241,0.9), rgba(16,185,129,0.75));
  color: #0b1220;
  font-weight: 800;
}
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
</style>
