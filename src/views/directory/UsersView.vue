<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-xl font-bold">Directory • Usuarios</h1>
      <RouterLink to="/users/create" class="btn-primary">Crear usuario</RouterLink>
    </div>

    <div class="rounded-2xl bg-white/5 ring-1 ring-white/10 p-4">
      <div class="flex flex-col sm:flex-row gap-3 sm:items-end">
        <div class="flex-1">
          <label class="label">Buscar (client-side)</label>
          <input v-model="q" class="input" placeholder="correo, nombre..." />
        </div>
        <div>
          <label class="label">Max</label>
          <input v-model.number="max" type="number" min="1" max="500" class="input w-28" />
        </div>
        <button class="btn" @click="load()" :disabled="loading">{{ loading ? 'Cargando...' : 'Cargar' }}</button>
      </div>

      <p class="mt-2 text-xs text-slate-400">
        Nota: el endpoint `/api/directory/users/list` no soporta búsqueda en servidor (solo paginación por pageToken).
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
              <th class="px-4 py-3 text-left">Email</th>
              <th class="px-4 py-3 text-left">Nombre</th>
              <th class="px-4 py-3 text-left">OU</th>
              <th class="px-4 py-3 text-left">Estado</th>
              <th class="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/10">
            <tr v-for="u in filtered" :key="u.id || u.primaryEmail">
              <td class="px-4 py-3 font-medium text-slate-100">{{ u.primaryEmail }}</td>
              <td class="px-4 py-3 text-slate-200">
                {{ u.name?.fullName || (u.name?.givenName + ' ' + u.name?.familyName) || '—' }}
              </td>
              <td class="px-4 py-3 text-slate-300">{{ u.orgUnitPath || '—' }}</td>
              <td class="px-4 py-3">
                <span class="pill" :class="u.suspended ? 'pill-red' : 'pill-green'">
                  {{ u.suspended ? 'Suspendido' : 'Activo' }}
                </span>
              </td>
              <td class="px-4 py-3 text-right space-x-2">
                <button class="btn-mini" @click="viewUser(u.primaryEmail)">Ver</button>
                <RouterLink class="btn-mini" :to="`/users/${encodeURIComponent(u.primaryEmail)}/edit`">Editar</RouterLink>
                <button class="btn-mini btn-danger" @click="del(u.primaryEmail)">Eliminar</button>
              </td>
            </tr>
            <tr v-if="filtered.length === 0">
              <td colspan="5" class="px-4 py-10 text-center text-slate-400">Sin resultados</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex items-center justify-between px-4 py-3 bg-white/5">
        <div class="text-xs text-slate-400">
          Mostrando {{ filtered.length }} de {{ users.length }}
        </div>
        <div class="space-x-2">
          <button class="btn" @click="prevPage" :disabled="!canPrev || loading">Anterior</button>
          <button class="btn" @click="nextPage" :disabled="!nextPageToken || loading">Siguiente</button>
        </div>
      </div>
    </div>

    <!-- Modal ver usuario -->
    <div v-if="modalOpen" class="fixed inset-0 bg-black/60 flex items-center justify-center p-4">
      <div class="w-full max-w-3xl rounded-2xl bg-slate-950 ring-1 ring-white/10 shadow-2xl overflow-hidden">
        <div class="flex items-center justify-between px-4 py-3 bg-white/5">
          <div class="font-semibold">Usuario</div>
          <button class="btn-mini" @click="modalOpen=false">Cerrar</button>
        </div>
        <pre class="p-4 text-xs overflow-auto max-h-[70vh]">{{ modalJson }}</pre>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { directoryService } from '@/services/api'

const loading = ref(false)
const error = ref(null)
const users = ref([])
const q = ref('')
const max = ref(50)

// Paginación Directory API
const pageTokenStack = ref([]) // para volver atrás
const nextPageToken = ref('')

const modalOpen = ref(false)
const modalJson = ref('')

const filtered = computed(() => {
  const needle = q.value.trim().toLowerCase()
  if (!needle) return users.value
  return users.value.filter(u => {
    const email = (u.primaryEmail || '').toLowerCase()
    const name = (u.name?.fullName || `${u.name?.givenName||''} ${u.name?.familyName||''}`).toLowerCase()
    const ou = (u.orgUnitPath || '').toLowerCase()
    return email.includes(needle) || name.includes(needle) || ou.includes(needle)
  })
})

const canPrev = computed(() => pageTokenStack.value.length > 0)

async function load(pageToken = '') {
  loading.value = true
  error.value = null
  try {
    const params = { max: max.value }
    if (pageToken) params.pageToken = pageToken
    const r = await directoryService.listUsers(params)
    // Backend suele devolver {success, message: <resp>}
    const payload = r.data?.message || r.data
    users.value = payload.users || payload.Users || payload.items || []
    nextPageToken.value = payload.nextPageToken || payload.nextPageToken || ''
  } catch (e) {
    error.value = e.response?.data?.message || e.message || 'Error cargando usuarios'
  } finally {
    loading.value = false
  }
}

async function nextPage() {
  if (!nextPageToken.value) return
  pageTokenStack.value.push(currentPageToken.value)
  currentPageToken.value = nextPageToken.value
  await load(currentPageToken.value)
}

const currentPageToken = ref('')

async function prevPage() {
  if (!canPrev.value) return
  const prev = pageTokenStack.value.pop() || ''
  currentPageToken.value = prev
  await load(prev)
}

async function viewUser(email) {
  try {
    const r = await directoryService.getUser(email)
    const payload = r.data?.message || r.data
    modalJson.value = JSON.stringify(payload, null, 2)
    modalOpen.value = true
  } catch (e) {
    error.value = e.response?.data?.message || e.message || 'No se pudo obtener usuario'
  }
}

async function del(email) {
  if (!confirm(`¿Eliminar ${email}?`)) return
  try {
    await directoryService.deleteUser(email)
    await load(currentPageToken.value)
  } catch (e) {
    error.value = e.response?.data?.message || e.message || 'No se pudo eliminar'
  }
}

onMounted(() => load())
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
.btn-danger { background: rgba(239,68,68,0.15); border-color: rgba(239,68,68,0.25); }
.pill { padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; display:inline-block; }
.pill-green { background: rgba(16,185,129,0.16); border: 1px solid rgba(16,185,129,0.25); color: rgba(167,243,208,1); }
.pill-red { background: rgba(239,68,68,0.16); border: 1px solid rgba(239,68,68,0.25); color: rgba(254,202,202,1); }
</style>
