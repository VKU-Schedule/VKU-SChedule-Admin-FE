import { mockAdminAPI } from './mockApi'
import { clientTimeout, createClient, IMPORT_TIMEOUT_MS } from './httpClient'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

const api = createClient()

// Import Excel: gateway cho route import 120 s (User Service tự đọc Excel, đồng bộ lớp sang Scheduling Service
// và index môn học vào Meilisearch)
const importApi = createClient({ timeout: clientTimeout(IMPORT_TIMEOUT_MS) })

// Helper to switch between mock and real API
const useMockOrReal = (mockFn, realFn) => {
  return USE_MOCK ? mockFn : realFn
}

// Admin APIs
export const adminAPI = {
  // Import schedule
  importSchedule: (file) => useMockOrReal(
    () => mockAdminAPI.importSchedule(file),
    () => {
      const formData = new FormData()
      formData.append('file', file)
      return importApi.post('/api/admin/schedules/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
    }
  )(),

  // Import courses
  importCourses: (file) => useMockOrReal(
    () => mockAdminAPI.importCourses(file),
    () => {
      const formData = new FormData()
      formData.append('file', file)
      return importApi.post('/api/admin/courses/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
    }
  )(),

  // Get all schedules
  getSchedules: (courseName) => useMockOrReal(
    () => mockAdminAPI.getSchedules(courseName),
    () => {
      const params = courseName ? { courseName } : {}
      return api.get('/api/admin/schedules', { params })
    }
  )(),

  // Get statistics
  getStatistics: () => useMockOrReal(
    () => mockAdminAPI.getStatistics(),
    () => api.get('/api/admin/statistics')
  )(),

  // Admin authentication
  login: (credentials) => useMockOrReal(
    () => mockAdminAPI.login(credentials),
    () => api.post('/api/admin/auth/login', credentials)
  )(),

  createAdmin: (data) => useMockOrReal(
    () => mockAdminAPI.createAdmin(data),
    () => api.post('/api/admin/auth/register', data)
  )(),

  getAdmins: () => useMockOrReal(
    () => mockAdminAPI.getAdmins(),
    () => api.get('/api/admin/auth/admins')
  )(),

  deleteAdmin: (id) => useMockOrReal(
    () => mockAdminAPI.deleteAdmin(id),
    () => api.delete(`/api/admin/auth/admins/${id}`)
  )(),

  // Lịch sử xếp lịch của mọi sinh viên (Scheduling Service, Mongo scheduling_jobs), mới nhất trước.
  // params: { page (từ 0), size, status, type, user (một phần email hoặc id sinh viên) }
  getSchedulingJobs: (params = {}) => useMockOrReal(
    () => mockAdminAPI.getSchedulingJobs(params),
    () => {
      const query = Object.fromEntries(
        Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '')
      )
      return api.get('/api/admin/scheduling/jobs', { params: query })
    }
  )(),

  getSchedulingJob: (id) => useMockOrReal(
    () => mockAdminAPI.getSchedulingJob(id),
    () => api.get(`/api/admin/scheduling/jobs/${encodeURIComponent(id)}`)
  )(),

  toggleActive: (id) => useMockOrReal(
    () => mockAdminAPI.toggleActive(id),
    () => api.put(`/api/admin/auth/admins/${id}/toggle-active`)
  )()
}

export default api
