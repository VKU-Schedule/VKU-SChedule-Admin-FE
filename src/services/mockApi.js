import {
  mockSchedules,
  mockImportResponse,
  mockSchedulingJobs,
  mockSucceededResult,
  MOCK_LOADED_AT
} from './mockData'

// Simulate API delay
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms))

const JOB_STEPS = ['guardrail', 'parse', 'sa', 'review_stats', 'scheduler']

// Job "live" trong mock: chờ queuedFor giây, rồi chạy qua từng bước trong runFor giây rồi xong,
// để thử tự làm mới của trang lịch sử xếp lịch.
const advanceMockJob = (job) => {
  const { live, ...rest } = job
  if (!live) return rest
  const t = (Date.now() - MOCK_LOADED_AT) / 1000
  if (t < live.queuedFor) return { ...rest, status: 'queued', position: 0, step: null }
  const startedAt = live.queuedFor ? new Date(MOCK_LOADED_AT + live.queuedFor * 1000).toISOString() : rest.started_at
  const run = Date.now() - new Date(startedAt).getTime()
  if (run < live.runFor * 1000) {
    const step = JOB_STEPS[Math.min(JOB_STEPS.length - 1, Math.floor(run / (live.runFor * 1000 / JOB_STEPS.length)))]
    return { ...rest, status: 'running', position: null, step, started_at: startedAt }
  }
  const finished = new Date(new Date(startedAt).getTime() + live.runFor * 1000)
  return {
    ...rest,
    status: 'succeeded',
    position: null,
    step: null,
    started_at: startedAt,
    finished_at: finished.toISOString(),
    elapsed_ms: live.runFor * 1000,
    schedule_count: mockSucceededResult.schedules.length,
    result: { ...mockSucceededResult, prompt: rest.prompt }
  }
}

const SUMMARY_DROP = ['pinned', 'preferences_given', 'result']
const toSummary = (job) => {
  const summary = { ...job }
  SUMMARY_DROP.forEach((key) => delete summary[key])
  if (summary.error) {
    const { body, ...error } = summary.error
    summary.error = error
  }
  return summary
}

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

  getSchedulingJobs: async ({ page = 0, size = 20, status, type, user } = {}) => {
    await delay(300)
    const needle = (user || '').trim().toLowerCase()
    const items = mockSchedulingJobs
      .map(advanceMockJob)
      .filter((job) => !status || job.status === status)
      .filter((job) => !type || job.type === type)
      .filter((job) => !needle || job.user_email.toLowerCase().includes(needle) || String(job.user_id).includes(needle))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
    return {
      data: {
        items: items.slice(page * size, (page + 1) * size).map(toSummary),
        total: items.length,
        page,
        size
      }
    }
  },

  getSchedulingJob: async (id) => {
    await delay(300)
    const job = mockSchedulingJobs.find((j) => j.id === id)
    if (!job) {
      const error = new Error('Không tìm thấy job')
      error.response = { status: 404, data: { error: 'not_found', message: 'Không tìm thấy job' } }
      throw error
    }
    return { data: advanceMockJob(job) }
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
