import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/auth/LoginView.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/auth/RegisterView.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('../layouts/DashboardLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('../views/DashboardView.vue')
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('../views/ProfileView.vue')
      },
      // Google Directory Routes
      {
        path: 'users',
        name: 'Users',
        component: () => import('../views/directory/UsersView.vue')
      },
      {
        path: 'users/create',
        name: 'CreateUser',
        component: () => import('../views/directory/CreateUserView.vue')
      },
      {
        path: 'users/:id/edit',
        name: 'EditUser',
        component: () => import('../views/directory/EditUserView.vue')
      },
      {
        path: 'accounts',
        name: 'Accounts',
        component: () => import('../views/directory/AccountsView.vue')
      },
      // Google Classroom Routes
      {
        path: 'courses',
        name: 'Courses',
        component: () => import('../views/classroom/CoursesView.vue')
      },
      {
        path: 'courses/create',
        name: 'CreateCourse',
        component: () => import('../views/classroom/CreateCourseView.vue')
      },
      {
        path: 'courses/:id',
        name: 'CourseDetail',
        component: () => import('../views/classroom/CourseDetailView.vue')
      },
      {
        path: 'courses/:id/students',
        name: 'CourseStudents',
        component: () => import('../views/classroom/CourseStudentsView.vue')
      },
      {
        path: 'courses/:id/teachers',
        name: 'CourseTeachers',
        component: () => import('../views/classroom/CourseTeachersView.vue')
      },
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/NotFoundView.vue')
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// Navigation Guard
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  const requiresAuth = to.meta.requiresAuth !== false

  if (requiresAuth && !authStore.isAuthenticated) {
    next('/login')
  } else if (!requiresAuth && authStore.isAuthenticated && (to.name === 'Login' || to.name === 'Register')) {
    next('/')
  } else {
    next()
  }
})

export default router