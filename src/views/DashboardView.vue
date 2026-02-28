<template>
  <div>
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900">Panel de Control</h1>
      <p class="mt-2 text-sm text-gray-700">
        Bienvenido al sistema de gestión de Google Workspace
      </p>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
      <div
        v-for="item in stats"
        :key="item.name"
        class="bg-white overflow-hidden shadow rounded-lg"
      >
        <div class="p-5">
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <component
                :is="item.icon"
                class="h-6 w-6 text-gray-400"
                aria-hidden="true"
              />
            </div>
            <div class="ml-5 w-0 flex-1">
              <dl>
                <dt class="text-sm font-medium text-gray-500 truncate">
                  {{ item.name }}
                </dt>
                <dd class="flex items-baseline">
                  <div class="text-2xl font-semibold text-gray-900">
                    {{ item.loading ? '...' : item.value }}
                  </div>
                </dd>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="bg-white shadow rounded-lg mb-8">
      <div class="px-4 py-5 sm:p-6">
        <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
          Acciones Rápidas
        </h3>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <router-link
            v-for="action in quickActions"
            :key="action.name"
            :to="action.href"
            class="relative rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm flex items-center space-x-3 hover:border-gray-400 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
          >
            <div class="flex-shrink-0">
              <component
                :is="action.icon"
                class="h-10 w-10 text-indigo-600"
                aria-hidden="true"
              />
            </div>
            <div class="flex-1 min-w-0">
              <span class="absolute inset-0" aria-hidden="true" />
              <p class="text-sm font-medium text-gray-900">{{ action.name }}</p>
              <p class="text-sm text-gray-500">{{ action.description }}</p>
            </div>
          </router-link>
        </div>
      </div>
    </div>

    <!-- Recent Activity -->
    <div class="bg-white shadow rounded-lg">
      <div class="px-4 py-5 sm:p-6">
        <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4">
          Actividad Reciente
        </h3>
        <div class="flow-root">
          <ul role="list" class="-mb-8">
            <li v-for="(event, eventIdx) in recentActivity" :key="event.id">
              <div class="relative pb-8">
                <span
                  v-if="eventIdx !== recentActivity.length - 1"
                  class="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                  aria-hidden="true"
                />
                <div class="relative flex space-x-3">
                  <div>
                    <span
                      :class="[
                        event.type === 'created' ? 'bg-green-500' :
                        event.type === 'updated' ? 'bg-blue-500' :
                        event.type === 'deleted' ? 'bg-red-500' :
                        'bg-gray-400',
                        'h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white'
                      ]"
                    >
                      <component
                        :is="event.icon"
                        class="h-5 w-5 text-white"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                  <div class="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                    <div>
                      <p class="text-sm text-gray-500">
                        {{ event.content }}
                      </p>
                    </div>
                    <div class="text-right text-sm whitespace-nowrap text-gray-500">
                      {{ event.date }}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import {
  UsersIcon,
  AcademicCapIcon,
  UserGroupIcon,
  ServerIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  ArrowPathIcon,
  UserPlusIcon,
} from '@heroicons/vue/24/outline'
import { directoryService, classroomService } from '../services/api'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/es'

dayjs.extend(relativeTime)
dayjs.locale('es')

// Statistics
const stats = ref([
  { name: 'Total Usuarios', value: 0, icon: UsersIcon, loading: true },
  { name: 'Cursos Activos', value: 0, icon: AcademicCapIcon, loading: true },
  { name: 'Estudiantes', value: 0, icon: UserGroupIcon, loading: true },
  { name: 'Cuentas Sincronizadas', value: 0, icon: ServerIcon, loading: true },
])

// Quick Actions
const quickActions = [
  {
    name: 'Crear Usuario',
    description: 'Agregar nuevo usuario a Google Workspace',
    href: '/users/create',
    icon: UserPlusIcon,
  },
  {
    name: 'Crear Curso',
    description: 'Crear nuevo curso en Google Classroom',
    href: '/courses/create',
    icon: PlusIcon,
  },
  {
    name: 'Sincronizar Cuentas',
    description: 'Sincronizar cuentas con base de datos local',
    href: '/accounts',
    icon: ArrowPathIcon,
  },
]

// Recent Activity - se actualiza dinámicamente
const recentActivity = ref([])

// Helper function para formatear tiempo relativo
const formatTimeAgo = (date) => {
  if (!date) return 'Recientemente'
  return dayjs(date).fromNow()
}

// Load statistics
const loadStats = async () => {
  try {
    // Load users count - usando max: 100 para obtener un conteo más real
    const usersResponse = await directoryService.listUsers({ max: 100 })
    const userData = usersResponse.data?.message || usersResponse.data
    if (userData?.users) {
      stats.value[0].value = userData.users.length || 0

      // Actualizar actividad reciente con usuarios reales
      if (userData.users.length > 0) {
        const lastUsers = userData.users.slice(0, 3)
        lastUsers.forEach((user, index) => {
          recentActivity.value.push({
            id: `user-${index}`,
            type: 'created',
            content: `Usuario: ${user.name?.fullName || user.primaryEmail}`,
            date: user.creationTime ? formatTimeAgo(user.creationTime) : 'Recientemente',
            icon: UserPlusIcon,
          })
        })
      }
    }
    stats.value[0].loading = false
  } catch (error) {
    console.error('Error loading users:', error)
    stats.value[0].loading = false
  }

  try {
    // Load courses count
    const coursesResponse = await classroomService.listCourses()
    const courseData = coursesResponse.data?.message || coursesResponse.data
    if (courseData?.courses) {
      stats.value[1].value = courseData.courses.length || 0
    }
    stats.value[1].loading = false
  } catch (error) {
    console.error('Error loading courses:', error)
    stats.value[1].loading = false
    stats.value[1].value = 0
  }

  // Contar estudiantes (por ahora usamos el mismo conteo de usuarios)
  stats.value[2].value = stats.value[0].value
  stats.value[2].loading = false

  // Cuentas sincronizadas (por ahora igual a usuarios)
  stats.value[3].value = stats.value[0].value
  stats.value[3].loading = false

  // Si no hay actividad reciente, agregar un mensaje predeterminado
  if (recentActivity.value.length === 0) {
    recentActivity.value.push({
      id: 'default',
      type: 'created',
      content: 'Sistema iniciado correctamente',
      date: 'Ahora',
      icon: PlusIcon,
    })
  }
}

onMounted(() => {
  loadStats()
})
</script>