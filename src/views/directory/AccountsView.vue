<template>
  <div>
    <!-- Header -->
    <div class="sm:flex sm:items-center sm:justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Cuentas Sincronizadas</h1>
        <p class="mt-2 text-sm text-gray-700">
          Gestiona las cuentas sincronizadas desde Google Workspace a la base de datos local
        </p>
      </div>
      <div class="mt-4 sm:mt-0">
        <button
          @click="syncAccounts"
          :disabled="syncing"
          class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ArrowPathIcon class="-ml-1 mr-2 h-5 w-5" :class="{ 'animate-spin': syncing }" aria-hidden="true" />
          {{ syncing ? 'Sincronizando...' : 'Sincronizar Ahora' }}
        </button>
      </div>
    </div>

    <!-- Sync Status -->
    <div v-if="syncStatus" class="mb-6">
      <div
        :class="[
          syncStatus.type === 'success' ? 'bg-green-50 border-green-400' :
          syncStatus.type === 'error' ? 'bg-red-50 border-red-400' :
          'bg-yellow-50 border-yellow-400',
          'border-l-4 p-4'
        ]"
      >
        <div class="flex">
          <div class="flex-shrink-0">
            <CheckCircleIcon
              v-if="syncStatus.type === 'success'"
              class="h-5 w-5 text-green-400"
              aria-hidden="true"
            />
            <XCircleIcon
              v-else-if="syncStatus.type === 'error'"
              class="h-5 w-5 text-red-400"
              aria-hidden="true"
            />
            <ExclamationTriangleIcon
              v-else
              class="h-5 w-5 text-yellow-400"
              aria-hidden="true"
            />
          </div>
          <div class="ml-3">
            <p
              :class="[
                syncStatus.type === 'success' ? 'text-green-800' :
                syncStatus.type === 'error' ? 'text-red-800' :
                'text-yellow-800',
                'text-sm font-medium'
              ]"
            >
              {{ syncStatus.message }}
            </p>
            <p v-if="syncStatus.details" class="mt-2 text-sm text-gray-600">
              {{ syncStatus.details }}
            </p>
          </div>
        </div>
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
            <label for="filter" class="block text-sm font-medium text-gray-700">Filtrar por</label>
            <select
              v-model="filterType"
              id="filter"
              name="filter"
              class="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              @change="loadAccounts"
            >
              <option value="">Todos</option>
              <option value="suspended">Suspendidos</option>
              <option value="archived">Archivados</option>
              <option value="active">Activos</option>
              <option value="password_change">Cambio de contraseña requerido</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Accounts Table -->
    <div class="bg-white shadow rounded-lg overflow-hidden">
      <div v-if="loading" class="p-4 text-center">
        <div class="inline-flex items-center">
          <svg class="animate-spin h-5 w-5 mr-3 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Cargando cuentas...
        </div>
      </div>

      <div v-else-if="error" class="p-4">
        <div class="rounded-md bg-red-50 p-4">
          <div class="flex">
            <div class="ml-3">
              <h3 class="text-sm font-medium text-red-800">
                Error al cargar cuentas: {{ error }}
              </h3>
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="accounts.length === 0" class="p-4 text-center text-gray-500">
        No se encontraron cuentas. Intenta sincronizar desde Google Workspace.
      </div>

      <div v-else class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Usuario
              </th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email Principal
              </th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Unidad Organizativa
              </th>
              <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Última Sincronización
              </th>
              <th scope="col" class="relative px-6 py-3">
                <span class="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="account in accounts" :key="account.id">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900">
                  {{ account.name_given_name }} {{ account.name_family_name }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">{{ account.primary_email }}</div>
                <div v-if="account.recovery_email" class="text-xs text-gray-500">
                  Recuperación: {{ account.recovery_email }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="[
                    account.suspended ? 'bg-red-100 text-red-800' :
                    account.archived ? 'bg-gray-100 text-gray-800' :
                    'bg-green-100 text-green-800',
                    'px-2 inline-flex text-xs leading-5 font-semibold rounded-full'
                  ]"
                >
                  {{ account.suspended ? 'Suspendido' : account.archived ? 'Archivado' : 'Activo' }}
                </span>
                <span
                  v-if="account.change_password_at_next_login"
                  class="ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800"
                >
                  Cambio contraseña
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ account.org_unit_path || '/' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ formatDate(account.synced_at) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button
                  @click="viewDetails(account)"
                  class="text-indigo-600 hover:text-indigo-900"
                >
                  Ver detalles
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
        <div class="flex items-center justify-between">
          <div class="flex-1 flex justify-between sm:hidden">
            <button
              @click="previousPage"
              :disabled="currentPage === 1"
              class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Anterior
            </button>
            <button
              @click="nextPage"
              :disabled="currentPage === totalPages"
              class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Siguiente
            </button>
          </div>
          <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p class="text-sm text-gray-700">
                Mostrando
                <span class="font-medium">{{ (currentPage - 1) * pageSize + 1 }}</span>
                a
                <span class="font-medium">{{ Math.min(currentPage * pageSize, totalRecords) }}</span>
                de
                <span class="font-medium">{{ totalRecords }}</span>
                resultados
              </p>
            </div>
            <div>
              <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button
                  @click="previousPage"
                  :disabled="currentPage === 1"
                  class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span class="sr-only">Anterior</span>
                  <ChevronLeftIcon class="h-5 w-5" aria-hidden="true" />
                </button>
                <span class="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                  Página {{ currentPage }} de {{ totalPages }}
                </span>
                <button
                  @click="nextPage"
                  :disabled="currentPage === totalPages"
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
import { ref, onMounted, computed } from 'vue'
import {
  ArrowPathIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@heroicons/vue/24/outline'
import { directoryService } from '../../services/api'
import dayjs from 'dayjs'

const accounts = ref([])
const loading = ref(true)
const syncing = ref(false)
const error = ref(null)
const syncStatus = ref(null)
const searchQuery = ref('')
const filterType = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const totalRecords = ref(0)

const totalPages = computed(() => Math.ceil(totalRecords.value / pageSize.value))

const formatDate = (date) => {
  if (!date) return 'Nunca'
  return dayjs(date).format('DD/MM/YYYY HH:mm')
}

const loadAccounts = async () => {
  loading.value = true
  error.value = null

  try {
    const params = {
      draw: 1,
      start: (currentPage.value - 1) * pageSize.value,
      length: pageSize.value,
      search: { value: searchQuery.value },
      order: [{ column: 0, dir: 'asc' }],
    }

    // Apply filters
    if (filterType.value) {
      switch (filterType.value) {
        case 'suspended':
          params.suspended = true
          break
        case 'archived':
          params.archived = true
          break
        case 'active':
          params.active = true
          break
        case 'password_change':
          params.change_password_at_next_login = true
          break
      }
    }

    const response = await directoryService.getAccountsDataTable(params)
    accounts.value = response.data.data || []
    totalRecords.value = response.data.recordsTotal || 0
  } catch (err) {
    error.value = err.response?.data?.message || 'Error al cargar cuentas'
  } finally {
    loading.value = false
  }
}

const syncAccounts = async () => {
  syncing.value = true
  syncStatus.value = null

  try {
    const response = await directoryService.syncAccounts()
    syncStatus.value = {
      type: 'success',
      message: 'Sincronización completada exitosamente',
      details: `Se sincronizaron ${response.data.count || 0} cuentas desde Google Workspace`
    }
    // Reload accounts after sync
    await loadAccounts()
  } catch (err) {
    syncStatus.value = {
      type: 'error',
      message: 'Error durante la sincronización',
      details: err.response?.data?.message || 'No se pudo completar la sincronización'
    }
  } finally {
    syncing.value = false
  }
}

const debouncedSearch = (() => {
  let timeout
  return () => {
    clearTimeout(timeout)
    timeout = setTimeout(() => {
      currentPage.value = 1
      loadAccounts()
    }, 500)
  }
})()

const previousPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
    loadAccounts()
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
    loadAccounts()
  }
}

const viewDetails = (account) => {
  // Could open a modal or navigate to a detail page
  alert(`Detalles de ${account.primary_email}:\n\n` +
    `Nombre: ${account.name_given_name} ${account.name_family_name}\n` +
    `Creación: ${formatDate(account.creation_time)}\n` +
    `Unidad Organizativa: ${account.org_unit_path || '/'}\n` +
    `Customer ID: ${account.customer_id}\n` +
    `Recuperación: ${account.recovery_email || 'No configurado'}`)
}

onMounted(() => {
  loadAccounts()
})
</script>