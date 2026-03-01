<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-xl font-bold">Classroom • Cursos</h1>
      <RouterLink to="/courses/create" class="btn-primary">Crear curso</RouterLink>
    </div>

    <div class="rounded-2xl bg-white/5 ring-1 ring-white/10 p-4">
      <div class="flex flex-col sm:flex-row gap-3 sm:items-end">
        <div class="flex-1">
          <label class="label">Buscar</label>
          <input v-model="q" class="input" placeholder="nombre, sección..." />
        </div>
        <button class="btn" @click="load" :disabled="loading">{{ loading ? 'Cargando...' : 'Actualizar' }}</button>
      </div>
    </div>

    <div v-if="error" class="rounded-xl bg-red-500/10 ring-1 ring-red-500/20 px-4 py-3">
      <p class="text-sm text-red-200 font-medium">{{ error }}</p>
    </div>

    <div class="rounded-2xl bg-white/5 ring-1 ring-white/10 overflow-hidden">
      <div class="overflow-auto">
        <table class="min-w-full text-sm">
          <thead class="bg-white/5 text-slate-200">
            <tr>
              <th class="px-4 py-3 text-left">Nombre</th>
              <th class="px-4 py-3 text-left">Sección</th>
              <th class="px-4 py-3 text-left">Estado</th>
              <th class="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/10">
            <tr v-for="c in filtered" :key="c.id">
              <td class="px-4 py-3 font-medium">{{ c.name }}</td>
              <td class="px-4 py-3 text-slate-300">{{ c.section || '—' }}</td>
              <td class="px-4 py-3">
                <span class="pill" :class="c.courseState==='ARCHIVED' ? 'pill-yellow' : 'pill-green'">
                  {{ c.courseState || '—' }}
                </span>
              </td>
              <td class="px-4 py-3 text-right space-x-2">
                <RouterLink class="btn-mini" :to="`/courses/${c.id}`">Ver</RouterLink>
                <RouterLink class="btn-mini" :to="`/courses/${c.id}/students`">Students</RouterLink>
                <RouterLink class="btn-mini" :to="`/courses/${c.id}/teachers`">Teachers</RouterLink>
              </td>
            </tr>
            <tr v-if="filtered.length===0">
              <td colspan="4" class="px-4 py-10 text-center text-slate-400">Sin cursos</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <details class="rounded-2xl bg-white/5 ring-1 ring-white/10 p-4">
      <summary class="cursor-pointer text-sm font-semibold">Debug (última respuesta)</summary>
      <pre class="mt-3 text-xs bg-black/30 rounded-xl ring-1 ring-white/10 p-3 overflow-auto">{{ debug }}</pre>
    </details>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { classroomService } from '@/services/api'

const loading = ref(false)
const error = ref(null)
const courses = ref([])
const q = ref('')
const debug = ref('—')

const filtered = computed(() => {
  const needle = q.value.trim().toLowerCase()
  if (!needle) return courses.value
  return courses.value.filter(c => (c.name||'').toLowerCase().includes(needle) || (c.section||'').toLowerCase().includes(needle))
})

async function load() {
  loading.value = true
  error.value = null
  try {
    const r = await classroomService.listCourses()
    debug.value = JSON.stringify(r.data, null, 2)
    const payload = r.data?.message || r.data
    courses.value = payload.courses || payload.courses?.courses || payload || []
    if (!Array.isArray(courses.value)) {
      courses.value = payload.courses || []
    }
  } catch (e) {
    error.value = e.response?.data?.message || e.message || 'Error listando cursos'
  } finally {
    loading.value = false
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
.btn-mini {
  padding: 6px 10px;
  border-radius: 10px;
  background: rgba(255,255,255,0.10);
  border: 1px solid rgba(255,255,255,0.12);
  font-size: 12px;
}
.btn-mini:hover { background: rgba(255,255,255,0.14); }
.pill { padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; display:inline-block; }
.pill-green { background: rgba(16,185,129,0.16); border: 1px solid rgba(16,185,129,0.25); color: rgba(167,243,208,1); }
.pill-yellow { background: rgba(234,179,8,0.16); border: 1px solid rgba(234,179,8,0.25); color: rgba(254,243,199,1); }
</style>
