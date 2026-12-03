import { mockSchedules, mockImportResponse } from './mockData'

// Simulate API delay
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms))

// Mock Admin APIs
export const mockAdminAPI = {
  importSchedule: async (file) => {
    await delay(1000)
    const count = Math.floor(Math.random() * 50) + 10
    return {
      data: {
        success: true,
        message: `Import successful: ${file.name}`,
        count: count
      }
    }
  },

  importCourses: async (file) => {
    await delay(1000)
    const count = Math.floor(Math.random() * 30) + 5
    return {
      data: {
        success: true,
        message: `Import successful: ${file.name}`,
        count: count
      }
    }
  },

  getSchedules: async (courseName) => {
    await delay()
    let schedules = [...mockSchedules]
    
    if (courseName) {
      schedules = schedules.filter(s =>
        s.courseName.toLowerCase().includes(courseName.toLowerCase())
      )
    }
    
    return { data: schedules }
  },

  getStatistics: async () => {
    await delay()
    const uniqueCourses = new Set(mockSchedules.map(s => s.courseName)).size
    return {
      data: {
        totalSchedules: mockSchedules.length,
        totalCourses: uniqueCourses,
        totalStudents: 0
      }
    }
  },

  login: async (credentials) => {
    await delay()
    if (credentials.username === 'admin' && credentials.password === 'admin123') {
      return {
        data: {
          id: 1,
          username: 'admin',
          fullName: 'Administrator',
          email: 'admin@vku.edu.vn',
          isActive: true,
          // Như kết quả POST /api/admin/auth/login: token giả (chế độ mock không gọi gateway)
          token: 'mock-token',
          expiresAt: '2099-01-01T00:00:00Z'
        }
      }
    }
    throw new Error('Invalid username or password')
  },

  createAdmin: async (data) => {
    await delay()
    return {
      data: {
        id: Date.now(),
        ...data,
        password: undefined,
        isActive: true,
        createdAt: new Date().toISOString()
      }
    }
  },

  getAdmins: async () => {
    await delay()
    return {
      data: [
        {
          id: 1,
          username: 'admin',
          fullName: 'Administrator',
          email: 'admin@vku.edu.vn',
          isActive: true,
          createdAt: '2024-01-01T00:00:00'
        },
        {
          id: 2,
          username: 'admin2',
          fullName: 'Admin User 2',
          email: 'admin2@vku.edu.vn',
          isActive: true,
          createdAt: '2024-01-15T00:00:00'
        }
      ]
    }
  },

  deleteAdmin: async (id) => {
    await delay()
    return { data: { success: true } }
  },

  toggleActive: async (id) => {
    await delay()
    return {
      data: {
        id,
        isActive: Math.random() > 0.5
      }
    }
  }
}
