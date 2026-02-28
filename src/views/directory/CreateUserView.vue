<template>
  <div class="max-w-3xl mx-auto">
    <!-- Header -->
    <div class="mb-8">
      <router-link
        to="/users"
        class="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-block"
      >
        ← Volver a usuarios
      </router-link>
      <h1 class="text-2xl font-bold text-gray-900">Crear Nuevo Usuario</h1>
      <p class="mt-2 text-sm text-gray-700">
        Agrega un nuevo usuario a tu dominio de Google Workspace
      </p>
    </div>

    <!-- Form -->
    <form @submit.prevent="handleSubmit" class="space-y-6 bg-white shadow rounded-lg p-6">
      <!-- Basic Information -->
      <div>
        <h3 class="text-lg font-medium text-gray-900 mb-4">Información Básica</h3>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label for="firstName" class="block text-sm font-medium text-gray-700">
              Nombre <span class="text-red-500">*</span>
            </label>
            <input
              v-model="form.name.givenName"
              type="text"
              name="firstName"
              id="firstName"
              required
              class="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label for="lastName" class="block text-sm font-medium text-gray-700">
              Apellido <span class="text-red-500">*</span>
            </label>
            <input
              v-model="form.name.familyName"
              type="text"
              name="lastName"
              id="lastName"
              required
              class="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
            />
          </div>
        </div>
      </div>

      <!-- Account Information -->
      <div>
        <h3 class="text-lg font-medium text-gray-900 mb-4">Información de Cuenta</h3>
        <div class="grid grid-cols-1 gap-4">
          <div>
            <label for="email" class="block text-sm font-medium text-gray-700">
              Email principal <span class="text-red-500">*</span>
            </label>
            <div class="mt-1 flex rounded-md shadow-sm">
              <input
                v-model="form.primaryEmail"
                type="text"
                name="email"
                id="email"
                required
                class="focus:ring-indigo-500 focus:border-indigo-500 flex-1 block w-full rounded-none rounded-l-md sm:text-sm border-gray-300"
                placeholder="usuario"
              />
              <span class="inline-flex items-center px-3 rounded-r-md border border-l-0 border-gray-300 bg-gray-50 text-gray-500 text-sm">
                @waready.org.pe
              </span>
            </div>
          </div>

          <div>
            <label for="password" class="block text-sm font-medium text-gray-700">
              Contraseña <span class="text-red-500">*</span>
            </label>
            <input
              v-model="form.password"
              type="password"
              name="password"
              id="password"
              required
              minlength="8"
              class="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
              placeholder="Mínimo 8 caracteres"
            />
          </div>

          <div>
            <label for="orgUnit" class="block text-sm font-medium text-gray-700">
              Unidad Organizativa
            </label>
            <input
              v-model="form.orgUnitPath"
              type="text"
              name="orgUnit"
              id="orgUnit"
              class="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
              placeholder="/"
            />
            <p class="mt-1 text-sm text-gray-500">Deja en "/" para la raíz de la organización</p>
          </div>
        </div>
      </div>

      <!-- Additional Information -->
      <div>
        <h3 class="text-lg font-medium text-gray-900 mb-4">Información Adicional</h3>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label for="recoveryEmail" class="block text-sm font-medium text-gray-700">
              Email de recuperación
            </label>
            <input
              v-model="form.recoveryEmail"
              type="email"
              name="recoveryEmail"
              id="recoveryEmail"
              class="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
            />
          </div>

          <div>
            <label for="recoveryPhone" class="block text-sm font-medium text-gray-700">
              Teléfono de recuperación
            </label>
            <input
              v-model="form.recoveryPhone"
              type="tel"
              name="recoveryPhone"
              id="recoveryPhone"
              class="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
              placeholder="+51 999999999"
            />
          </div>
        </div>
      </div>

      <!-- Options -->
      <div>
        <h3 class="text-lg font-medium text-gray-900 mb-4">Opciones</h3>
        <div class="space-y-3">
          <div class="flex items-start">
            <div class="flex items-center h-5">
              <input
                v-model="form.changePasswordAtNextLogin"
                id="changePassword"
                name="changePassword"
                type="checkbox"
                class="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
              />
            </div>
            <div class="ml-3 text-sm">
              <label for="changePassword" class="font-medium text-gray-700">
                Cambiar contraseña en el próximo inicio de sesión
              </label>
              <p class="text-gray-500">El usuario deberá crear una nueva contraseña al iniciar sesión</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Error Message -->
      <div v-if="error" class="rounded-md bg-red-50 p-4">
        <div class="flex">
          <div class="ml-3">
            <h3 class="text-sm font-medium text-red-800">
              {{ error }}
            </h3>
          </div>
        </div>
      </div>

      <!-- Success Message -->
      <div v-if="success" class="rounded-md bg-green-50 p-4">
        <div class="flex">
          <div class="ml-3">
            <h3 class="text-sm font-medium text-green-800">
              Usuario creado exitosamente
            </h3>
          </div>
        </div>
      </div>

      <!-- Form Actions -->
      <div class="flex justify-end space-x-3 pt-4 border-t">
        <router-link
          to="/users"
          class="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Cancelar
        </router-link>
        <button
          type="submit"
          :disabled="loading"
          class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span v-if="loading">Creando...</span>
          <span v-else>Crear Usuario</span>
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { directoryService } from '../../services/api'

const router = useRouter()

const form = ref({
  name: {
    givenName: '',
    familyName: '',
  },
  primaryEmail: '',
  password: '',
  orgUnitPath: '/',
  recoveryEmail: '',
  recoveryPhone: '',
  changePasswordAtNextLogin: false,
})

const loading = ref(false)
const error = ref(null)
const success = ref(false)

const handleSubmit = async () => {
  loading.value = true
  error.value = null
  success.value = false

  // Add domain to email if not present
  if (!form.value.primaryEmail.includes('@')) {
    form.value.primaryEmail += '@waready.org.pe'
  }

  try {
    await directoryService.createUser(form.value)
    success.value = true

    // Redirect after success
    setTimeout(() => {
      router.push('/users')
    }, 2000)
  } catch (err) {
    error.value = err.response?.data?.message || 'Error al crear usuario'
  } finally {
    loading.value = false
  }
}
</script>