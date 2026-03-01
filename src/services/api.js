import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

// Crear instancia de axios
const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' }
})

// Interceptor para agregar el token JWT
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  error => Promise.reject(error)
)

// Interceptor para manejar respuestas y errores
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth endpoints
export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/api/profile'),
}

// Google Directory endpoints (Admin SDK)
export const directoryService = {
  // Listar usuarios (Directory API)
  listUsers: (params = {}) => api.get('/api/directory/users/list', { params }),

  // IMPORTANTE: backend espera { accountId }
  getUser: (accountId) => api.post('/api/directory/users/get', { accountId }),

  // Crear usuario (backend usa campos flat)
  createUser: (userData) => {
    const payload = {
      primaryEmail: userData.primaryEmail,
      name_givenName: userData.name_givenName || userData.name?.givenName || '',
      name_familyName: userData.name_familyName || userData.name?.familyName || '',
      password: userData.password,
      role: userData.role || '',
      orgUnitPath: userData.orgUnitPath || '',
      recoveryEmail: userData.recoveryEmail || '',
      recoveryPhone: userData.recoveryPhone || '',
      // custom schemas (flat + opcional nested)
      customSchemas: userData.customSchemas || undefined,
    }
    return api.post('/api/directory/users/insert', payload)
  },

  // IMPORTANTE: backend patch espera { email, password } (por tu handler actual)
  updateUser: (email, userData) => api.post('/api/directory/users/patch', { email, ...userData }),

  // IMPORTANTE: backend delete espera { userId }
  deleteUser: (userId) => api.post('/api/directory/users/delete', { userId }),

  // Accounts sync
  syncAccounts: (opts = {}) => api.post('/api/directory/accounts/sync', opts),
  getAccountsDataTable: (params) => api.post('/api/directory/accounts/datatable', params),
}

// Google Classroom endpoints
export const classroomService = {
  // Courses
  createCourse: (courseData) => api.post('/api/classroom/courses/create', courseData),
  listCourses: () => api.get('/api/classroom/courses'),
  getCourse: (courseId) => api.get(`/api/classroom/courses/${courseId}`),

  // Students
  enrollStudent: (courseId, studentEmail) => api.post('/api/classroom/courses/students/create', { courseId, userId: studentEmail }),
  getStudent: (courseId, userId) => api.post('/api/classroom/courses/students/get', { courseId, userId }),
  removeStudent: (courseId, userId) => api.post('/api/classroom/courses/students/delete', { courseId, userId }),
  getStudentCourses: (studentId) => api.post('/api/classroom/courses/students/my-courses', { studentId }),

  // Teachers
  addTeacher: (courseId, teacherEmail) => api.post('/api/classroom/courses/teachers/create', { courseId, userId: teacherEmail }),
  removeTeacher: (courseId, userId) => api.post('/api/classroom/courses/teachers/delete', { courseId, userId }),
  getTeacherCourses: (teacherId) => api.post('/api/classroom/courses/teachers/my-courses', { teacherId }),

  // Opcionales (si luego implementas en backend)
  listStudents: (courseId) => api.get(`/api/classroom/courses/${courseId}/students`),
  listTeachers: (courseId) => api.get(`/api/classroom/courses/${courseId}/teachers`),
}

export default api
