<template>
  <div class="grid gap-4">
    <div class="rounded-2xl bg-white/5 ring-1 ring-white/10 p-6">
      <h1 class="text-xl font-bold">Dashboard</h1>
      <p class="text-slate-300 mt-2 text-sm">
        Panel para gestionar Google Workspace (Directory + Classroom) con el backend Go.
      </p>

      <div class="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <RouterLink to="/users" class="card-link">Usuarios</RouterLink>
        <RouterLink to="/courses" class="card-link">Cursos</RouterLink>
        <RouterLink to="/accounts" class="card-link">Accounts</RouterLink>
      </div>
    </div>

    <div class="rounded-2xl bg-white/5 ring-1 ring-white/10 p-6">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-bold">Estado</h2>
        <button @click="checkHealth" class="btn">Revisar</button>
      </div>
      <pre class="mt-3 text-xs bg-black/30 rounded-xl ring-1 ring-white/10 p-3 overflow-auto">{{ healthOut }}</pre>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'
const healthOut = ref('—')

async function checkHealth() {
  try {
    const r = await axios.get(`${API_URL}/health`)
    healthOut.value = JSON.stringify(r.data, null, 2)
  } catch (e) {
    healthOut.value = 'Error consultando /health'
  }
}
</script>

<style scoped>
.card-link {
  display: block;
  padding: 14px 14px;
  border-radius: 16px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.10);
  text-align: center;
  font-weight: 700;
}
.card-link:hover { background: rgba(255,255,255,0.09); }
.btn {
  padding: 8px 12px;
  border-radius: 12px;
  background: rgba(255,255,255,0.10);
  border: 1px solid rgba(255,255,255,0.12);
}
.btn:hover { background: rgba(255,255,255,0.14); }
</style>
