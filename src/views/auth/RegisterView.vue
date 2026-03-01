<template>
  <div class="min-h-screen flex items-center justify-center px-4 py-10 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
    <div class="w-full max-w-md">
      <div class="mb-6 text-center">
        <div class="mx-auto flex items-center justify-center gap-3">
          <div class="h-12 w-12 rounded-xl bg-white/10 ring-1 ring-white/10 flex items-center justify-center overflow-hidden">
            <img src="https://cepreuna.edu.pe/assets/images/logo/logo.png" alt="CEPREUNA" class="h-10 w-10 object-contain" />
          </div>
          <div class="text-left">
            <h1 class="text-white font-extrabold tracking-tight text-xl leading-5">CEPREUNA</h1>
            <p class="text-slate-300 text-xs">GSuite Dashboard</p>
          </div>
        </div>

        <h2 class="mt-6 text-2xl font-bold text-white">Crear cuenta</h2>
        <p class="mt-2 text-sm text-slate-300">Regístrate para acceder al panel.</p>
      </div>

      <div class="rounded-2xl bg-white/5 ring-1 ring-white/10 shadow-2xl backdrop-blur px-6 py-6">
        <form class="space-y-4" @submit.prevent="handleRegister">
          <div>
            <label for="email" class="block text-sm font-medium text-slate-200 mb-1">Correo</label>
            <input
              id="email"
              name="email"
              type="email"
              autocomplete="email"
              required
              v-model="form.email"
              class="w-full rounded-xl bg-slate-950/50 text-white placeholder-slate-400 ring-1 ring-white/10 focus:ring-2 focus:ring-indigo-500 px-3 py-2 outline-none"
              placeholder="correo@ejemplo.com"
            />
          </div>

          <div>
            <label for="password" class="block text-sm font-medium text-slate-200 mb-1">Contraseña</label>
            <input
              id="password"
              name="password"
              type="password"
              autocomplete="new-password"
              required
              v-model="form.password"
              class="w-full rounded-xl bg-slate-950/50 text-white placeholder-slate-400 ring-1 ring-white/10 focus:ring-2 focus:ring-indigo-500 px-3 py-2 outline-none"
              placeholder="Mínimo 8 caracteres"
            />
          </div>

          <div>
            <label for="confirmPassword" class="block text-sm font-medium text-slate-200 mb-1">Confirmar contraseña</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autocomplete="new-password"
              required
              v-model="form.confirmPassword"
              class="w-full rounded-xl bg-slate-950/50 text-white placeholder-slate-400 ring-1 ring-white/10 focus:ring-2 focus:ring-indigo-500 px-3 py-2 outline-none"
              placeholder="Repite la contraseña"
            />
          </div>

          <div v-if="error" class="rounded-xl bg-red-500/10 ring-1 ring-red-500/20 px-4 py-3">
            <p class="text-sm text-red-200 font-medium">{{ error }}</p>
          </div>

          <div v-if="success" class="rounded-xl bg-emerald-500/10 ring-1 ring-emerald-500/20 px-4 py-3">
            <p class="text-sm text-emerald-200 font-medium">Cuenta creada exitosamente. Redirigiendo al login...</p>
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full rounded-xl px-4 py-2.5 font-semibold text-slate-950 bg-gradient-to-r from-indigo-400 to-emerald-300 hover:opacity-95 active:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="loading">Registrando...</span>
            <span v-else>Registrarse</span>
          </button>

          <div class="flex items-center justify-between pt-2">
            <router-link to="/login" class="text-sm font-medium text-indigo-300 hover:text-indigo-200">
              ¿Ya tienes cuenta? Inicia sesión
            </router-link>
            <a href="/swagger" class="text-sm font-medium text-slate-300 hover:text-white" target="_blank" rel="noreferrer">Swagger</a>
          </div>
        </form>
      </div>

      <p class="mt-6 text-center text-xs text-slate-400">
        API: <span class="text-slate-200">{{ apiUrl }}</span>
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080'

const form = ref({ email: '', password: '', confirmPassword: '' })
const loading = ref(false)
const error = ref(null)
const success = ref(false)

const handleRegister = async () => {
  error.value = null

  if (form.value.password !== form.value.confirmPassword) {
    error.value = 'Las contraseñas no coinciden'
    return
  }
  if (form.value.password.length < 8) {
    error.value = 'La contraseña debe tener al menos 8 caracteres'
    return
  }

  loading.value = true
  const result = await authStore.register({ email: form.value.email, password: form.value.password })

  if (result.success) {
    success.value = true
    setTimeout(() => router.push('/login'), 1500)
  } else {
    error.value = result.error
  }
  loading.value = false
}
</script>
