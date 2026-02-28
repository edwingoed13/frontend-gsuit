import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

// Crear instancia de axios
const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  }
})

// Interceptor para agregar el token JWT
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// Interceptor para manejar respuestas y errores
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Token expirado o inválido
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

// Google Directory endpoints
export const directoryService = {
  // Users
  listUsers: (params = {}) => api.get('/api/directory/users/list', { params }),
  getUser: (userId) => api.post('/api/directory/users/get', { userKey: userId }),
  createUser: (userData) => {
    // Transform nested name object to flat fields expected by backend
    const payload = {
      primaryEmail: userData.primaryEmail,
      name_givenName: userData.name?.givenName || '',
      name_familyName: userData.name?.familyName || '',
      orgUnitPath: userData.orgUnitPath || '/',
      password: userData.password,
      recoveryEmail: userData.recoveryEmail || '',
      recoveryPhone: userData.recoveryPhone || '',
      changePasswordAtNextLogin: userData.changePasswordAtNextLogin || false,
    }
    return api.post('/api/directory/users/insert', payload)
  },
  updateUser: (userId, userData) => api.post('/api/directory/users/patch', { userKey: userId, ...userData }),
  deleteUser: (userId) => api.post('/api/directory/users/delete', { userKey: userId }),

  // Accounts sync
  syncAccounts: () => api.post('/api/directory/accounts/sync'),
  getAccountsDataTable: (params) => api.post('/api/directory/accounts/datatable', params),
}

// Google Classroom endpoints
export const classroomService = {
  // Courses
  createCourse: (courseData) => api.post('/api/classroom/courses/create', courseData),
  listCourses: () => api.get('/api/classroom/courses'),
  getCourse: (courseId) => api.get(`/api/classroom/courses/${courseId}`),
  updateCourse: (courseId, courseData) => api.patch(`/api/classroom/courses/${courseId}`, courseData),
  deleteCourse: (courseId) => api.delete(`/api/classroom/courses/${courseId}`),

  // Students
  enrollStudent: (courseId, studentEmail) => api.post('/api/classroom/courses/students/create', {
    courseId,
    userId: studentEmail
  }),
  getStudent: (courseId, userId) => api.post('/api/classroom/courses/students/get', {
    courseId,
    userId
  }),
  removeStudent: (courseId, userId) => api.post('/api/classroom/courses/students/delete', {
    courseId,
    userId
  }),
  getStudentCourses: (studentId) => api.post('/api/classroom/courses/students/my-courses', {
    studentId
  }),
  listStudents: (courseId) => api.get(`/api/classroom/courses/${courseId}/students`),

  // Teachers
  addTeacher: (courseId, teacherEmail) => api.post('/api/classroom/courses/teachers/create', {
    courseId,
    userId: teacherEmail
  }),
  removeTeacher: (courseId, userId) => api.post('/api/classroom/courses/teachers/delete', {
    courseId,
    userId
  }),
  getTeacherCourses: (teacherId) => api.post('/api/classroom/courses/teachers/my-courses', {
    teacherId
  }),
  listTeachers: (courseId) => api.get(`/api/classroom/courses/${courseId}/teachers`),
}

export default api