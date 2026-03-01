<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-xl font-bold">Directory • Accounts</h1>
      <button class="btn-primary" @click="sync" :disabled="syncing">
        {{ syncing ? 'Sincronizando...' : 'Sync' }}
      </button>
    </div>

    <div class="rounded-2xl bg-white/5 ring-1 ring-white/10 p-4">
      <div class="flex flex-col sm:flex-row gap-3 sm:items-end">
        <div class="flex-1">
          <label class="label">Buscar</label>
          <input v-model="search" class="input" placeholder="email, nombre..." />
        </div>
        <div>
          <label class="label">Page size</label>
          <select v-model.number="length" class="input w-36">
            <option :value="10">10</option>
            <option :value="25">25</option>
            <option :value="50">50</option>
          </select>
        </div>
        <button class="btn" @click="load(0)" :disabled="loading">{{ loading ? '...' : 'Buscar' }}</button>
      </div>
      <p class="mt-2 text-xs text-slate-400">
        Este endpoint usa formato DataTables (draw/start/length/search.value).
      </p>
    </div>

    <div v-if="error" class="rounded-xl bg-red-500/10 ring-1 ring-red-500/20 px-4 py-3">
      <p class="text-sm text-red-200 font-medium">{{ error }}</p>
    </div>

    <div class="rounded-2xl bg-white/5 ring-1 ring-white/10 overflow-hidden">
      <div class="overflow-auto">
        <table class="min-w-full text-sm">
          <thead class="bg-white/5 text-slate-200">
            <tr>
              <th v-for="col in columns" :key="col" class="px-4 py-3 text-left">{{ col }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/10">
            <tr v-for="(row, idx) in rows" :key="idx">
              <td v-for="col in columns" :key="col" class="px-4 py-3 text-slate-200">
                {{ formatCell(row[col]) }}
              </td>
            </tr>
            <tr v-if="rows.length === 0">
              <td :colspan="Math.max(columns.length,1)" class="px-4 py-10 text-center text-slate-400">Sin datos</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex items-center justify-between px-4 py-3 bg-white/5">
        <div class="text-xs text-slate-400">
          Total: {{ recordsTotal }} • Filtrados: {{ recordsFiltered }}
        </div>
        <div class="space-x-2">
          <button class="btn" @click="prev" :disabled="start===0 || loading">Anterior</button>
          <button class="btn" @click="next" :disabled="start+length>=recordsFiltered || loading">Siguiente</button>
        </div>
      </div>
    </div>

    <details class="rounded-2xl bg-white/5 ring-1 ring-white/10 p-4">
      <summary class="cursor-pointer text-sm font-semibold">Debug (última respuesta)</summary>
      <pre class="mt-3 text-xs bg-black/30 rounded-xl ring-1 ring-white/10 p-3 overflow-auto">{{ debug }}</pre>
    </details>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { directoryService } from '@/services/api'

const loading = ref(false)
const syncing = ref(false)
const error = ref(null)

const draw = ref(1)
const start = ref(0)
const length = ref(10)
const search = ref('')

const rows = ref([])
const columns = ref([])
const recordsTotal = ref(0)
const recordsFiltered = ref(0)
const debug = ref('—')

function buildReq(s) {
  return {
    draw: draw.value++,
    start: s,
    length: length.value,
    search: { value: search.value || '' }
  }
}

function normalizeResponse(data) {
  // backend puede devolver {success, message: {...}} o datatable directo
  const payload = data?.message || data
  return payload
}

function formatCell(v) {
  if (v === null || v === undefined) return '—'
  if (typeof v === 'object') return JSON.stringify(v)
  return String(v)
}

async function load(s = start.value) {
  loading.value = true
  error.value = null
  try {
    start.value = s
    const r = await directoryService.getAccountsDataTable(buildReq(s))
    debug.value = JSON.stringify(r.data, null, 2)
    const payload = normalizeResponse(r.data)

    // DataTables típico: data, recordsTotal, recordsFiltered
    const dataRows = payload.data || payload.rows || payload.items || []
    rows.value = dataRows
    recordsTotal.value = payload.recordsTotal ?? dataRows.length
    recordsFiltered.value = payload.recordsFiltered ?? payload.recordsTotal ?? dataRows.length

    // columnas dinámicas
    const first = dataRows[0] || {}
    columns.value = Object.keys(first)
    if (columns.value.length === 0) columns.value = ['(sin columnas)']
  } catch (e) {
    error.value = e.response?.data?.message || e.message || 'Error cargando accounts'
    debug.value = JSON.stringify(e.response?.data || {}, null, 2)
  } finally {
    loading.value = false
  }
}

async function sync() {
  syncing.value = true
  error.value = null
  try {
    const r = await directoryService.syncAccounts()
    debug.value = JSON.stringify(r.data, null, 2)
    // recargar tabla
    await load(0)
  } catch (e) {
    error.value = e.response?.data?.message || e.message || 'Error sincronizando'
  } finally {
    syncing.value = false
  }
}

function next() {
  const n = start.value + length.value
  load(n)
}
function prev() {
  const p = Math.max(0, start.value - length.value)
  load(p)
}

onMounted(() => load(0))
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
</style>
