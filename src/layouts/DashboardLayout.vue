<template>
  <div class="min-h-screen bg-slate-950 text-slate-100">
    <div class="flex min-h-screen">
      <!-- Sidebar -->
      <aside class="w-72 border-r border-white/10 bg-white/5">
        <div class="p-4 flex items-center gap-3">
          <div class="h-11 w-11 rounded-xl bg-white/10 ring-1 ring-white/10 overflow-hidden flex items-center justify-center">
            <!-- Pon tu logo en /publichttps://cepreuna.edu.pe/assets/images/logo/logo.png o cambia la ruta -->
            <img src="https://cepreuna.edu.pe/assets/images/logo/logo.png" alt="CEPREUNA" class="h-9 w-9 object-contain" />
          </div>
          <div>
            <div class="font-extrabold leading-5">CEPREUNA</div>
            <div class="text-xs text-slate-300">GSuite Dashboard</div>
          </div>
        </div>

        <nav class="px-3 pb-4 space-y-1 text-sm">
          <RouterLink class="nav" to="/">Dashboard</RouterLink>
          <RouterLink class="nav" to="/profile">Perfil</RouterLink>

          <div class="mt-4 px-2 text-xs uppercase tracking-wider text-slate-400">Directory</div>
          <RouterLink class="nav" to="/users">Usuarios</RouterLink>
          <RouterLink class="nav" to="/users/create">Crear usuario</RouterLink>
          <RouterLink class="nav" to="/accounts">Accounts</RouterLink>

          <div class="mt-4 px-2 text-xs uppercase tracking-wider text-slate-400">Classroom</div>
          <RouterLink class="nav" to="/courses">Cursos</RouterLink>
          <RouterLink class="nav" to="/courses/create">Crear curso</RouterLink>
        </nav>

        <div class="p-3 mt-auto">
          <button
            class="w-full rounded-xl px-3 py-2 bg-white/10 hover:bg-white/15 ring-1 ring-white/10"
            @click="logout"
          >
            Cerrar sesión
          </button>
          <p class="mt-2 text-[11px] text-slate-400 text-center">
            API: {{ apiUrl }}
          </p>
        </div>
      </aside>

      <!-- Main -->
      <main class="flex-1">
        <header class="border-b border-white/10 bg-white/5">
          <div class="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <div class="font-semibold">Panel</div>
            <div class="text-sm text-slate-300 truncate max-w-[60%]">{{ userEmail }}</div>
          </div>
        </header>

        <div class="max-w-6xl mx-auto px-6 py-6">
          <RouterView />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const userEmail = computed(() => auth.user?.email || '—')
const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080'

function logout() {
  auth.logout()
  window.location.href = '/login'
}
</script>

<style scoped>
.nav {
  display: block;
  padding: 10px 12px;
  border-radius: 12px;
  color: rgba(226, 232, 240, 0.92);
}
.nav:hover {
  background: rgba(255, 255, 255, 0.08);
}
.router-link-active.nav {
  background: rgba(99, 102, 241, 0.22);
  box-shadow: inset 0 0 0 1px rgba(99, 102, 241, 0.25);
}
</style>
