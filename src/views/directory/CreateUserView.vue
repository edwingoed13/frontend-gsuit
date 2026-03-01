<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-xl font-bold">Directory • Crear usuario</h1>
      <RouterLink to="/users" class="btn">Volver</RouterLink>
    </div>

    <div class="rounded-2xl bg-white/5 ring-1 ring-white/10 p-6">
      <form class="grid gap-4" @submit.prevent="submit">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="label">Correo (primaryEmail)</label>
            <input v-model="form.primaryEmail" class="input" placeholder="docente1@tu-dominio.pe" required />
          </div>
          <div>
            <label class="label">Rol</label>
            <select v-model="form.role" class="input">
              <option value="teacher">teacher (docente)</option>
              <option value="student">student (estudiante)</option>
            </select>
          </div>
          <div>
            <label class="label">Nombre</label>
            <input v-model="form.name_givenName" class="input" placeholder="Ana" required />
          </div>
          <div>
            <label class="label">Apellido</label>
            <input v-model="form.name_familyName" class="input" placeholder="Perez" required />
          </div>
          <div>
            <label class="label">Contraseña temporal</label>
            <input v-model="form.password" class="input" placeholder="TempP4ssw0rd!" required />
          </div>
          <div>
            <label class="label">OrgUnitPath (opcional)</label>
            <input v-model="form.orgUnitPath" class="input" placeholder="/Teachers o /Students" />
            <p class="help">Si lo dejas vacío, se setea por rol.</p>
          </div>
          <div>
            <label class="label">Recovery Email</label>
            <input v-model="form.recoveryEmail" class="input" placeholder="recovery@gmail.com" />
          </div>
          <div>
            <label class="label">Recovery Phone</label>
            <input v-model="form.recoveryPhone" class="input" placeholder="+51999999999" />
          </div>
          <div>
            <label class="label">Documento (customSchemas)</label>
            <input v-model="form.customSchemas_Institution_Document" class="input" placeholder="12345678" />
          </div>
          <div>
            <label class="label">Tipo (customSchemas)</label>
            <input v-model="form.customSchemas_Institution_Type" class="input" placeholder="DNI" />
          </div>
        </div>

        <div v-if="error" class="rounded-xl bg-red-500/10 ring-1 ring-red-500/20 px-4 py-3">
          <p class="text-sm text-red-200 font-medium">{{ error }}</p>
        </div>
        <div v-if="success" class="rounded-xl bg-emerald-500/10 ring-1 ring-emerald-500/20 px-4 py-3">
          <p class="text-sm text-emerald-200 font-medium">Usuario creado ✅</p>
        </div>

        <div class="flex gap-2">
          <button class="btn-primary" type="submit" :disabled="loading">
            {{ loading ? 'Creando...' : 'Crear usuario' }}
          </button>
          <button class="btn" type="button" @click="fillOrgByRole">Autocompletar OU</button>
        </div>

        <pre class="mt-2 text-xs bg-black/30 rounded-xl ring-1 ring-white/10 p-3 overflow-auto">{{ debugOut }}</pre>
      </form>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { directoryService } from '@/services/api'

const loading = ref(false)
const error = ref(null)
const success = ref(false)
const debugOut = ref('')

const form = ref({
  primaryEmail: '',
  name_givenName: '',
  name_familyName: '',
  orgUnitPath: '',
  password: '',
  recoveryEmail: '',
  recoveryPhone: '',
  role: 'teacher',
})

function fillOrgByRole() {
  if (form.value.orgUnitPath) return
  form.value.orgUnitPath = form.value.role === 'teacher' ? '/Teachers' : '/Students'
}

watch(() => form.value.role, () => {
  // no pisar si el usuario escribió algo
  if (!form.value.orgUnitPath) fillOrgByRole()
})

const payload = computed(() => ({
  ...form.value,
  // Extra: también mando formato "nested" por si tu backend lo usa (si no, lo ignora)
  customSchemas: {
    Institution: {
      Document: form.value.customSchemas_Institution_Document,
      Type: form.value.customSchemas_Institution_Type,
    }
  }
}))

async function submit() {
  loading.value = true
  error.value = null
  success.value = false
  debugOut.value = ''
  try {
    const r = await directoryService.createUser(payload.value)
    debugOut.value = JSON.stringify(r.data, null, 2)
    success.value = true
  } catch (e) {
    error.value = e.response?.data?.message || e.message || 'Error creando usuario'
    debugOut.value = JSON.stringify(e.response?.data || {}, null, 2)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.label { display:block; font-size:12px; color: rgba(148,163,184,1); margin-bottom:6px; }
.help { font-size: 11px; color: rgba(148,163,184,1); margin-top: 6px; }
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
