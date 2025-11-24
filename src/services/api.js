import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

// Admin APIs
export const adminAPI = {
  // Import schedule
  importSchedule: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/admin/schedules/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },

  // Import courses
  importCourses: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/admin/courses/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },

  // Get all schedules
  getSchedules: (courseName) => {
    const params = courseName ? { courseName } : {}
    return api.get('/admin/schedules', { params })
  }
}

export default api
