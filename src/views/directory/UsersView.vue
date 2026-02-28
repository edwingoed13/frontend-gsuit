<template>
  <div>
    <!-- Header -->
    <div class="sm:flex sm:items-center sm:justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Usuarios de Google Workspace</h1>
        <p class="mt-2 text-sm text-gray-700">
          Gestiona los usuarios de tu dominio de Google Workspace
        </p>
      </div>
      <div class="mt-4 sm:mt-0">
        <router-link
          to="/users/create"
          class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <PlusIcon class="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
          Nuevo Usuario
        </router-link>
      </div>
    </div>

    <!-- Search and Filters -->
    <div class="bg-white shadow rounded-lg mb-6">
      <div class="p-4">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div class="col-span-2">
            <label for="search" class="block text-sm font-medium text-gray-700">Buscar</label>
            <input
              v-model="searchQuery"
              type="text"
              name="search"
              id="search"
              class="mt-1 focus:ring-indigo-500 focus:border-indigo-500 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
              placeholder="Buscar por nombre o email..."
              @input="debouncedSearch"
            />
          </div>
          <div>
            <label for="status" class="block text-sm font-medium text-gray-700">Estado</label>
            <select
              v-model="statusFilter"
              id="status"
              name="status"
              class="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              @change="loadUsers"
            >
              <option value="">Todos</option>
              <option value="active">Activos</option>
              <option value="suspended">Suspendidos</option>
              <option value="archived">Archivados</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Users Table -->
    <div class="bg-white shadow rounded-lg overflow-hidden">
      <div v-if="loading" class="p-4 text-center">
        <div class="inline-flex items-center">
          <svg class="animate-spin h-5 w-5 mr-3 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Cargando usuarios...
        </div>
      </div>

      <div v-else-if="error" class="p-4">
        <div class="rounded-md bg-red-50 p-4">
          <div class="flex">
            <div class="ml-3">
              <h3 class="text-sm font-medium text-red-800">
                Error al cargar usuarios: {{ error }}
              </h3>
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="users.length === 0" class="p-4 text-center text-gray-500">
        No se encontraron usuarios
      </div>

      <div v-else class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Usuario
              </th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Último acceso
              </th>
              <th scope="col" class="relative px-6 py-3">
                <span class="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="user in users" :key="user.id">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="flex-shrink-0 h-10 w-10">
                    <img
                      v-if="user.thumbnailPhotoUrl"
                      class="h-10 w-10 rounded-full"
                      :src="user.thumbnailPhotoUrl"
                      alt=""
                    />
                    <div v-else class="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                      <UserIcon class="h-6 w-6 text-gray-500" />
                    </div>
                  </div>
                  <div class="ml-4">
                    <div class="text-sm font-medium text-gray-900">
                      {{ user.name?.fullName || 'Sin nombre' }}
                    </div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">{{ user.primaryEmail }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="[
                    user.suspended ? 'bg-red-100 text-red-800' :
                    user.archived ? 'bg-gray-100 text-gray-800' :
                    'bg-green-100 text-green-800',
                    'px-2 inline-flex text-xs leading-5 font-semibold rounded-full'
                  ]"
                >
                  {{ user.suspended ? 'Suspendido' : user.archived ? 'Archivado' : 'Activo' }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ formatDate(user.lastLoginTime) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <Menu as="div" class="relative inline-block text-left">
                  <MenuButton class="text-gray-400 hover:text-gray-500">
                    <EllipsisVerticalIcon class="h-5 w-5" aria-hidden="true" />
                  </MenuButton>
                  <transition
                    enter-active-class="transition ease-out duration-100"
                    enter-from-class="transform opacity-0 scale-95"
                    enter-to-class="transform opacity-100 scale-100"
                    leave-active-class="transition ease-in duration-75"
                    leave-from-class="transform opacity-100 scale-100"
                    leave-to-class="transform opacity-0 scale-95"
                  >
                    <MenuItems class="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
                      <div class="py-1">
                        <MenuItem v-slot="{ active }">
                          <router-link
                            :to="`/users/${user.id}/edit`"
                            :class="[
                              active ? 'bg-gray-100 text-gray-900' : 'text-gray-700',
                              'block px-4 py-2 text-sm'
                            ]"
                          >
                            Editar
                          </router-link>
                        </MenuItem>
                        <MenuItem v-slot="{ active }">
                          <button
                            @click="toggleSuspend(user)"
                            :class="[
                              active ? 'bg-gray-100 text-gray-900' : 'text-gray-700',
                              'block w-full text-left px-4 py-2 text-sm'
                            ]"
                          >
                            {{ user.suspended ? 'Reactivar' : 'Suspender' }}
                          </button>
                        </MenuItem>
                        <MenuItem v-slot="{ active }">
                          <button
                            @click="deleteUser(user)"
                            :class="[
                              active ? 'bg-gray-100 text-gray-900' : 'text-gray-700',
                              'block w-full text-left px-4 py-2 text-sm text-red-600'
                            ]"
                          >
                            Eliminar
                          </button>
                        </MenuItem>
                      </div>
                    </MenuItems>
                  </transition>
                </Menu>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="users.length > 0" class="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
        <div class="flex items-center justify-between">
          <div class="flex-1 flex justify-between sm:hidden">
            <button
              @click="previousPage"
              :disabled="!pageToken"
              class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Anterior
            </button>
            <button
              @click="nextPage"
              :disabled="!nextPageToken"
              class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Siguiente
            </button>
          </div>
          <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p class="text-sm text-gray-700">
                Mostrando {{ users.length }} usuarios
              </p>
            </div>
            <div>
              <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button
                  @click="previousPage"
                  :disabled="!pageToken"
                  class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span class="sr-only">Anterior</span>
                  <ChevronLeftIcon class="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  @click="nextPage"
                  :disabled="!nextPageToken"
                  class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span class="sr-only">Siguiente</span>
                  <ChevronRightIcon class="h-5 w-5" aria-hidden="true" />
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/vue'
import {
  PlusIcon,
  UserIcon,
  EllipsisVerticalIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@heroicons/vue/24/outline'
import { directoryService } from '../../services/api'
import { useRouter } from 'vue-router'
import dayjs from 'dayjs'

const router = useRouter()

const users = ref([])
const loading = ref(true)
const error = ref(null)
const searchQuery = ref('')
const statusFilter = ref('')
const pageToken = ref(null)
const nextPageToken = ref(null)

const formatDate = (date) => {
  if (!date) return 'Nunca'

  // Verificar si la fecha es el epoch de Unix (1970) o un valor muy antiguo
  const parsedDate = dayjs(date)
  if (!parsedDate.isValid() || parsedDate.year() < 2000) {
    return 'Nunca'
  }

  return parsedDate.format('DD/MM/YYYY HH:mm')
}

const loadUsers = async () => {
  loading.value = true
  error.value = null

  try {
    const params = {
      max: 20,  // Cambiado de maxResults a max
    }

    // El backend no soporta búsqueda por query, comentado por ahora
    // if (searchQuery.value) {
    //   params.query = searchQuery.value
    // }

    if (pageToken.value) {
      params.pageToken = pageToken.value
    }

    const response = await directoryService.listUsers(params)
    // El backend envuelve la respuesta en { success: true, message: {...} }
    const data = response.data.message || response.data
    users.value = data.users || []
    nextPageToken.value = data.nextPageToken || null
  } catch (err) {
    error.value = err.response?.data?.message || 'Error al cargar usuarios'
  } finally {
    loading.value = false
  }
}

const debouncedSearch = (() => {
  let timeout
  return () => {
    clearTimeout(timeout)
    timeout = setTimeout(() => {
      pageToken.value = null
      loadUsers()
    }, 500)
  }
})()

const previousPage = () => {
  // In a real implementation, you'd need to maintain a history of page tokens
  pageToken.value = null
  loadUsers()
}

const nextPage = () => {
  if (nextPageToken.value) {
    pageToken.value = nextPageToken.value
    loadUsers()
  }
}

const toggleSuspend = async (user) => {
  try {
    await directoryService.updateUser(user.id, {
      suspended: !user.suspended
    })
    // Reload users
    loadUsers()
  } catch (err) {
    alert('Error al actualizar usuario: ' + (err.response?.data?.message || err.message))
  }
}

const deleteUser = async (user) => {
  if (confirm(`¿Estás seguro de eliminar al usuario ${user.primaryEmail}?`)) {
    try {
      await directoryService.deleteUser(user.id)
      // Reload users
      loadUsers()
    } catch (err) {
      alert('Error al eliminar usuario: ' + (err.response?.data?.message || err.message))
    }
  }
}

onMounted(() => {
  loadUsers()
})
</script>