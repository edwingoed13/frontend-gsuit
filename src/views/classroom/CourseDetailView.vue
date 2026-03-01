<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-xl font-bold">Classroom • Curso</h1>
      <RouterLink to="/courses" class="btn">Volver</RouterLink>
    </div>

    <div v-if="error" class="rounded-xl bg-red-500/10 ring-1 ring-red-500/20 px-4 py-3">
      <p class="text-sm text-red-200 font-medium">{{ error }}</p>
    </div>

    <div class="rounded-2xl bg-white/5 ring-1 ring-white/10 p-6">
      <div class="flex items-center justify-between">
        <div>
          <div class="text-slate-400 text-xs">ID</div>
          <div class="font-mono text-sm">{{ courseId }}</div>
        </div>
        <div class="space-x-2">
          <RouterLink class="btn" :to="`/courses/${courseId}/students`">Students</RouterLink>
          <RouterLink class="btn" :to="`/courses/${courseId}/teachers`">Teachers</RouterLink>
          <button class="btn" @click="load" :disabled="loading">{{ loading ? '...' : 'Actualizar' }}</button>
        </div>
      </div>

      <pre class="mt-4 text-xs bg-black/30 rounded-xl ring-1 ring-white/10 p-3 overflow-auto">{{ raw }}</pre>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { classroomService } from '@/services/api'

const route = useRoute()
const courseId = route.params.id
const loading = ref(false)
const error = ref(null)
const raw = ref('—')

async function load() {
  loading.value = true
  error.value = null
  try {
    const r = await classroomService.getCourse(courseId)
    raw.value = JSON.stringify(r.data?.message || r.data, null, 2)
  } catch (e) {
    error.value = e.response?.data?.message || e.message || 'No se pudo obtener curso'
  } finally {
    loading.value = false
  }
}

onMounted(load)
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
