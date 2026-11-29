import axios from 'axios'
import { mockAdminAPI } from './mockApi'

// Mọi API đi qua API Gateway (VKU-Schedule-API-Gateway)
const API_BASE_URL = import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:8080'
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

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
      return api.post('/api/admin/schedules/import', formData, {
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
      return api.post('/api/admin/courses/import', formData, {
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

  toggleActive: (id) => useMockOrReal(
    () => mockAdminAPI.toggleActive(id),
    () => api.put(`/api/admin/auth/admins/${id}/toggle-active`)
  )()
}

export default api
