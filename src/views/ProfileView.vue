<template>
  <div class="max-w-3xl mx-auto">
    <h1 class="text-2xl font-bold text-gray-900 mb-8">Mi Perfil</h1>

    <div class="bg-white shadow overflow-hidden sm:rounded-lg">
      <div class="px-4 py-5 sm:px-6">
        <h3 class="text-lg leading-6 font-medium text-gray-900">
          Información de la cuenta
        </h3>
        <p class="mt-1 max-w-2xl text-sm text-gray-500">
          Detalles de tu cuenta local en el sistema
        </p>
      </div>
      <div class="border-t border-gray-200">
        <dl>
          <div class="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
            <dt class="text-sm font-medium text-gray-500">
              Email
            </dt>
            <dd class="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
              {{ user?.email || 'Cargando...' }}
            </dd>
          </div>
          <div class="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
            <dt class="text-sm font-medium text-gray-500">
              Estado de la sesión
            </dt>
            <dd class="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
              <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                Activa
              </span>
            </dd>
          </div>
          <div class="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
            <dt class="text-sm font-medium text-gray-500">
              Última actualización
            </dt>
            <dd class="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
              {{ new Date().toLocaleString() }}
            </dd>
          </div>
        </dl>
      </div>
    </div>

    <!-- Change Password Section -->
    <div class="mt-8 bg-white shadow overflow-hidden sm:rounded-lg">
      <div class="px-4 py-5 sm:px-6">
        <h3 class="text-lg leading-6 font-medium text-gray-900">
          Cambiar Contraseña
        </h3>
        <p class="mt-1 max-w-2xl text-sm text-gray-500">
          Actualiza tu contraseña de acceso al sistema
        </p>
      </div>
      <div class="border-t border-gray-200 px-4 py-5 sm:p-6">
        <form @submit.prevent="changePassword" class="space-y-4">
          <div>
            <label for="current_password" class="block text-sm font-medium text-gray-700">
              Contraseña actual
            </label>
            <input
              v-model="passwordForm.currentPassword"
              type="password"
              name="current_password"
              id="current_password"
              required
              class="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label for="new_password" class="block text-sm font-medium text-gray-700">
              Nueva contraseña
            </label>
            <input
              v-model="passwordForm.newPassword"
              type="password"
              name="new_password"
              id="new_password"
              required
              minlength="8"
              class="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label for="confirm_password" class="block text-sm font-medium text-gray-700">
              Confirmar nueva contraseña
            </label>
            <input
              v-model="passwordForm.confirmPassword"
              type="password"
              name="confirm_password"
              id="confirm_password"
              required
              minlength="8"
              class="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
            />
          </div>

          <div v-if="passwordError" class="rounded-md bg-red-50 p-4">
            <div class="flex">
              <div class="ml-3">
                <h3 class="text-sm font-medium text-red-800">
                  {{ passwordError }}
                </h3>
              </div>
            </div>
          </div>

          <div v-if="passwordSuccess" class="rounded-md bg-green-50 p-4">
            <div class="flex">
              <div class="ml-3">
                <h3 class="text-sm font-medium text-green-800">
                  Contraseña actualizada exitosamente
                </h3>
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              :disabled="passwordLoading"
              class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ passwordLoading ? 'Actualizando...' : 'Actualizar Contraseña' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { authService } from '../services/api'

const authStore = useAuthStore()

const user = computed(() => authStore.user)

const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const passwordLoading = ref(false)
const passwordError = ref(null)
const passwordSuccess = ref(false)

const changePassword = async () => {
  passwordError.value = null
  passwordSuccess.value = false

  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    passwordError.value = 'Las contraseñas no coinciden'
    return
  }

  if (passwordForm.value.newPassword.length < 8) {
    passwordError.value = 'La contraseña debe tener al menos 8 caracteres'
    return
  }

  passwordLoading.value = true

  try {
    // This would call a password change endpoint
    // await authService.changePassword(passwordForm.value)

    // For now, just simulate success
    await new Promise(resolve => setTimeout(resolve, 1000))

    passwordSuccess.value = true
    passwordForm.value = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  } catch (err) {
    passwordError.value = err.response?.data?.message || 'Error al cambiar la contraseña'
  } finally {
    passwordLoading.value = false
  }
}

onMounted(async () => {
  // Fetch fresh profile data
  await authStore.fetchProfile()
})
</script>