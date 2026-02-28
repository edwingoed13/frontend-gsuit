<template>
  <div>
    <!-- Header -->
    <div class="sm:flex sm:items-center sm:justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Cursos de Google Classroom</h1>
        <p class="mt-2 text-sm text-gray-700">
          Gestiona los cursos de Google Classroom
        </p>
      </div>
      <div class="mt-4 sm:mt-0">
        <router-link
          to="/courses/create"
          class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <PlusIcon class="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
          Nuevo Curso
        </router-link>
      </div>
    </div>

    <!-- Filters -->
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
              placeholder="Buscar por nombre del curso..."
            />
          </div>
          <div>
            <label for="state" class="block text-sm font-medium text-gray-700">Estado</label>
            <select
              v-model="stateFilter"
              id="state"
              name="state"
              class="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              @change="filterCourses"
            >
              <option value="">Todos</option>
              <option value="ACTIVE">Activos</option>
              <option value="ARCHIVED">Archivados</option>
              <option value="PROVISIONED">Provisionados</option>
              <option value="DECLINED">Rechazados</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Courses Grid -->
    <div v-if="loading" class="flex justify-center py-8">
      <div class="inline-flex items-center">
        <svg class="animate-spin h-5 w-5 mr-3 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Cargando cursos...
      </div>
    </div>

    <div v-else-if="error" class="rounded-md bg-red-50 p-4">
      <div class="flex">
        <div class="ml-3">
          <h3 class="text-sm font-medium text-red-800">
            Error al cargar cursos: {{ error }}
          </h3>
        </div>
      </div>
    </div>

    <div v-else-if="filteredCourses.length === 0" class="text-center py-8">
      <AcademicCapIcon class="mx-auto h-12 w-12 text-gray-400" />
      <h3 class="mt-2 text-sm font-medium text-gray-900">No hay cursos</h3>
      <p class="mt-1 text-sm text-gray-500">Comienza creando un nuevo curso.</p>
      <div class="mt-6">
        <router-link
          to="/courses/create"
          class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <PlusIcon class="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
          Nuevo Curso
        </router-link>
      </div>
    </div>

    <div v-else class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="course in filteredCourses"
        :key="course.id"
        class="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow duration-200"
      >
        <div class="p-6">
          <div class="flex items-center justify-between mb-4">
            <span
              :class="[
                course.courseState === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                course.courseState === 'ARCHIVED' ? 'bg-gray-100 text-gray-800' :
                course.courseState === 'PROVISIONED' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800',
                'px-2 inline-flex text-xs leading-5 font-semibold rounded-full'
              ]"
            >
              {{ getCourseStateLabel(course.courseState) }}
            </span>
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
                <MenuItems class="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
                  <div class="py-1">
                    <MenuItem v-slot="{ active }">
                      <router-link
                        :to="`/courses/${course.id}`"
                        :class="[
                          active ? 'bg-gray-100 text-gray-900' : 'text-gray-700',
                          'block px-4 py-2 text-sm'
                        ]"
                      >
                        Ver detalles
                      </router-link>
                    </MenuItem>
                    <MenuItem v-slot="{ active }">
                      <router-link
                        :to="`/courses/${course.id}/students`"
                        :class="[
                          active ? 'bg-gray-100 text-gray-900' : 'text-gray-700',
                          'block px-4 py-2 text-sm'
                        ]"
                      >
                        Gestionar estudiantes
                      </router-link>
                    </MenuItem>
                    <MenuItem v-slot="{ active }">
                      <router-link
                        :to="`/courses/${course.id}/teachers`"
                        :class="[
                          active ? 'bg-gray-100 text-gray-900' : 'text-gray-700',
                          'block px-4 py-2 text-sm'
                        ]"
                      >
                        Gestionar profesores
                      </router-link>
                    </MenuItem>
                    <MenuItem v-slot="{ active }">
                      <button
                        @click="archiveCourse(course)"
                        :class="[
                          active ? 'bg-gray-100 text-gray-900' : 'text-gray-700',
                          'block w-full text-left px-4 py-2 text-sm'
                        ]"
                      >
                        {{ course.courseState === 'ARCHIVED' ? 'Reactivar' : 'Archivar' }}
                      </button>
                    </MenuItem>
                  </div>
                </MenuItems>
              </transition>
            </Menu>
          </div>

          <h3 class="text-lg font-medium text-gray-900 mb-2">
            {{ course.name }}
          </h3>

          <p v-if="course.section" class="text-sm text-gray-600 mb-2">
            Sección: {{ course.section }}
          </p>

          <p v-if="course.descriptionHeading" class="text-sm text-gray-500 mb-4">
            {{ course.descriptionHeading }}
          </p>

          <div class="flex items-center justify-between text-sm text-gray-500">
            <div class="flex items-center">
              <UsersIcon class="h-4 w-4 mr-1" />
              <span>{{ course.ownerId?.split('@')[0] || 'Sin propietario' }}</span>
            </div>
            <div v-if="course.room" class="flex items-center">
              <HomeIcon class="h-4 w-4 mr-1" />
              <span>{{ course.room }}</span>
            </div>
          </div>

          <div class="mt-4 pt-4 border-t border-gray-200">
            <router-link
              :to="`/courses/${course.id}`"
              class="text-indigo-600 hover:text-indigo-900 text-sm font-medium"
            >
              Ver curso →
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/vue'
import {
  PlusIcon,
  AcademicCapIcon,
  EllipsisVerticalIcon,
  UsersIcon,
  HomeIcon,
} from '@heroicons/vue/24/outline'
import { classroomService } from '../../services/api'

const courses = ref([])
const loading = ref(true)
const error = ref(null)
const searchQuery = ref('')
const stateFilter = ref('')

const filteredCourses = computed(() => {
  let filtered = courses.value

  if (searchQuery.value) {
    filtered = filtered.filter(course =>
      course.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  }

  if (stateFilter.value) {
    filtered = filtered.filter(course => course.courseState === stateFilter.value)
  }

  return filtered
})

const getCourseStateLabel = (state) => {
  const labels = {
    ACTIVE: 'Activo',
    ARCHIVED: 'Archivado',
    PROVISIONED: 'Provisionado',
    DECLINED: 'Rechazado',
    SUSPENDED: 'Suspendido'
  }
  return labels[state] || state
}

const loadCourses = async () => {
  loading.value = true
  error.value = null

  try {
    const response = await classroomService.listCourses()
    courses.value = response.data.courses || []
  } catch (err) {
    error.value = err.response?.data?.message || 'Error al cargar cursos'
  } finally {
    loading.value = false
  }
}

const archiveCourse = async (course) => {
  try {
    const newState = course.courseState === 'ARCHIVED' ? 'ACTIVE' : 'ARCHIVED'
    await classroomService.updateCourse(course.id, { courseState: newState })
    course.courseState = newState
  } catch (err) {
    alert('Error al actualizar el curso: ' + (err.response?.data?.message || err.message))
  }
}

const filterCourses = () => {
  // Filtering is done reactively via computed property
}

onMounted(() => {
  loadCourses()
})
</script>