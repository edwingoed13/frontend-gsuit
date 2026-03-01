<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-xl font-bold">Curso • Students</h1>
      <div class="space-x-2">
        <RouterLink :to="`/courses/${courseId}`" class="btn">Detalle</RouterLink>
        <RouterLink to="/courses" class="btn">Volver</RouterLink>
      </div>
    </div>

    <div v-if="error" class="rounded-xl bg-red-500/10 ring-1 ring-red-500/20 px-4 py-3">
      <p class="text-sm text-red-200 font-medium">{{ error }}</p>
    </div>

    <div class="grid gap-4 lg:grid-cols-2">
      <div class="rounded-2xl bg-white/5 ring-1 ring-white/10 p-6">
        <h2 class="font-bold">Matricular / Retirar</h2>
        <div class="mt-3 space-y-3">
          <div>
            <label class="label">Student email</label>
            <input v-model="email" class="input" placeholder="student@dominio.pe" />
          </div>

          <div class="flex gap-2">
            <button class="btn-primary" @click="enroll" :disabled="loading || !email">{{ loading ? '...' : 'Matricular' }}</button>
            <button class="btn-danger" @click="remove" :disabled="loading || !email">Retirar</button>
            <button class="btn" @click="check" :disabled="loading || !email">Verificar</button>
          </div>
        </div>

        <pre class="mt-4 text-xs bg-black/30 rounded-xl ring-1 ring-white/10 p-3 overflow-auto">{{ debug }}</pre>
      </div>

      <div class="rounded-2xl bg-white/5 ring-1 ring-white/10 p-6">
        <h2 class="font-bold">Cursos de un estudiante</h2>
        <p class="text-xs text-slate-400 mt-1">Usa endpoint: <code>/api/classroom/courses/students/my-courses</code></p>

        <div class="mt-3 space-y-3">
          <div>
            <label class="label">studentId (email)</label>
            <input v-model="studentId" class="input" placeholder="student@dominio.pe" />
          </div>
          <button class="btn" @click="myCourses" :disabled="loading2 || !studentId">{{ loading2 ? '...' : 'Consultar' }}</button>
        </div>

        <pre class="mt-4 text-xs bg-black/30 rounded-xl ring-1 ring-white/10 p-3 overflow-auto">{{ debug2 }}</pre>
      </div>
    </div>

    <details class="rounded-2xl bg-white/5 ring-1 ring-white/10 p-4">
      <summary class="cursor-pointer text-sm font-semibold">Opcional: Listar estudiantes del curso</summary>
      <p class="text-xs text-slate-400 mt-2">
        Tu frontend tiene <code>GET /api/classroom/courses/:courseId/students</code>, pero tu backend Go puede no tener ese endpoint.
        Si devuelve 404, es normal.
      </p>
      <button class="btn mt-3" @click="tryList" :disabled="loading3">{{ loading3 ? '...' : 'Intentar listar' }}</button>
      <pre class="mt-3 text-xs bg-black/30 rounded-xl ring-1 ring-white/10 p-3 overflow-auto">{{ debug3 }}</pre>
    </details>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { classroomService } from '@/services/api'

const route = useRoute()
const courseId = route.params.id

const email = ref('')
const studentId = ref('')

const loading = ref(false)
const loading2 = ref(false)
const loading3 = ref(false)

const error = ref(null)
const debug = ref('—')
const debug2 = ref('—')
const debug3 = ref('—')

async function enroll() {
  loading.value = true
  error.value = null
  try {
    const r = await classroomService.enrollStudent(courseId, email.value)
    debug.value = JSON.stringify(r.data, null, 2)
  } catch (e) {
    error.value = e.response?.data?.message || e.message || 'Error matriculando'
    debug.value = JSON.stringify(e.response?.data || {}, null, 2)
  } finally {
    loading.value = false
  }
}

async function remove() {
  if (!confirm(`Retirar ${email.value} del curso?`)) return
  loading.value = true
  error.value = null
  try {
    const r = await classroomService.removeStudent(courseId, email.value)
    debug.value = JSON.stringify(r.data, null, 2)
  } catch (e) {
    error.value = e.response?.data?.message || e.message || 'Error retirando'
    debug.value = JSON.stringify(e.response?.data || {}, null, 2)
  } finally {
    loading.value = false
  }
}

async function check() {
  loading.value = true
  error.value = null
  try {
    const r = await classroomService.getStudent(courseId, email.value)
    debug.value = JSON.stringify(r.data, null, 2)
  } catch (e) {
    error.value = e.response?.data?.message || e.message || 'Error verificando'
    debug.value = JSON.stringify(e.response?.data || {}, null, 2)
  } finally {
    loading.value = false
  }
}

async function myCourses() {
  loading2.value = true
  error.value = null
  try {
    const r = await classroomService.getStudentCourses(studentId.value)
    debug2.value = JSON.stringify(r.data, null, 2)
  } catch (e) {
    error.value = e.response?.data?.message || e.message || 'Error consultando cursos'
    debug2.value = JSON.stringify(e.response?.data || {}, null, 2)
  } finally {
    loading2.value = false
  }
}

async function tryList() {
  loading3.value = true
  error.value = null
  try {
    const r = await classroomService.listStudents(courseId)
    debug3.value = JSON.stringify(r.data, null, 2)
  } catch (e) {
    debug3.value = JSON.stringify(e.response?.data || { message: e.message }, null, 2)
  } finally {
    loading3.value = false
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
