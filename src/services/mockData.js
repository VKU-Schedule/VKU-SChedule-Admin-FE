// Mock data for admin-web

export const mockSchedules = [
  {
    id: 1,
    courseName: 'Lập trình Java',
    classNumber: 1,
    language: 'Tiếng Việt',
    major: 'Công nghệ thông tin',
    classGroup: 'Nhóm 1',
    subtopic: 'Lập trình hướng đối tượng',
    instructor: 'Nguyễn Văn A',
    dayOfWeek: 'Thứ 2',
    periods: '1-3',
    location: 'A',
    roomNumber: 'A101',
    weeks: '1-15',
    capacity: 40
  },
  {
    id: 2,
    courseName: 'Cơ sở dữ liệu',
    classNumber: 1,
    language: 'Tiếng Việt',
    major: 'Công nghệ thông tin',
    classGroup: 'Nhóm 1',
    subtopic: 'SQL và NoSQL',
    instructor: 'Trần Thị B',
    dayOfWeek: 'Thứ 3',
    periods: '4-6',
    location: 'B',
    roomNumber: 'B201',
    weeks: '1-15',
    capacity: 35
  },
  {
    id: 3,
    courseName: 'Lập trình Web',
    classNumber: 2,
    language: 'Tiếng Việt',
    major: 'Công nghệ thông tin',
    classGroup: 'Nhóm 2',
    subtopic: 'Frontend và Backend',
    instructor: 'Lê Văn C',
    dayOfWeek: 'Thứ 4',
    periods: '7-9',
    location: 'C',
    roomNumber: 'C301',
    weeks: '1-15',
    capacity: 30
  },
  {
    id: 4,
    courseName: 'Cấu trúc dữ liệu và giải thuật',
    classNumber: 1,
    language: 'Tiếng Việt',
    major: 'Công nghệ thông tin',
    classGroup: 'Nhóm 1',
    subtopic: 'Thuật toán cơ bản',
    instructor: 'Phạm Thị D',
    dayOfWeek: 'Thứ 5',
    periods: '1-3',
    location: 'A',
    roomNumber: 'A202',
    weeks: '1-15',
    capacity: 45
  },
  {
    id: 5,
    courseName: 'Mạng máy tính',
    classNumber: 1,
    language: 'Tiếng Việt',
    major: 'Công nghệ thông tin',
    classGroup: 'Nhóm 1',
    subtopic: 'TCP/IP và Routing',
    instructor: 'Hoàng Văn E',
    dayOfWeek: 'Thứ 6',
    periods: '4-6',
    location: 'B',
    roomNumber: 'B102',
    weeks: '1-15',
    capacity: 40
  }
]

export const mockImportResponse = {
  success: true,
  message: 'Import successful',
  count: 0
}

// Mock admin user for testing
export const mockAdminUser = {
  id: 1,
  username: 'admin',
  fullName: 'Quản Trị Viên',
  email: 'admin@vku.edu.vn',
  isActive: true,
  createdAt: '2024-01-01T00:00:00',
  lastLogin: new Date().toISOString()
}

// Mock admin credentials for testing
// Username: admin
// Password: admin123

// ---------------------------------------------------------------------------
// Lịch sử xếp lịch (GET /api/admin/scheduling/jobs) — giống bản ghi `scheduling_jobs`
// của Scheduling Service. Thời gian tính lùi từ lúc nạp module để trông "mới".
// ---------------------------------------------------------------------------

export const MOCK_LOADED_AT = Date.now()
const ago = (seconds) => new Date(MOCK_LOADED_AT - seconds * 1000).toISOString()

const JAVA = 'Lập trình Java'
const CSDL = 'Cơ sở dữ liệu'
const MMT = 'Mạng máy tính'
const AUTOMAT = 'Ôtômát và ngôn ngữ hình thức'

const cls = (course_name, class_index, teacher, day, periods, area, room, extra = {}) => ({
  course_name, sub_topic: null, class_index, teacher, day, periods, area, room,
  language: 'Tiếng Việt', class_size: 60, ...extra
})

const sampleParsed = {
  version: '2.0',
  constraints: [
    { avoid: { day: 'thứ 7' }, level: 'must' },
    { prefer: { session: 'sáng' }, level: 'strong' },
    { prefer: { teacher: 'Trần Đình Sơn' }, scope: { course: AUTOMAT }, level: 'normal' },
    { limit: 'subjects_per_day', max: 2, level: 'normal' }
  ]
}

const sampleConstraints = [
  { id: 0, kind: 'avoid', level: 'must', weight: null, source: { avoid: { day: 'thứ 7' }, level: 'must' } },
  { id: 1, kind: 'prefer', level: 'strong', weight: 5, source: { prefer: { session: 'sáng' }, level: 'strong' } },
  { id: 2, kind: 'prefer', level: 'normal', weight: 2, source: { prefer: { teacher: 'Trần Đình Sơn' }, scope: { course: AUTOMAT } } },
  { id: 3, kind: 'limit', level: 'normal', weight: 2, source: { limit: 'subjects_per_day', max: 2 } }
]

const sampleResult = {
  version: '2.0',
  schedules: [
    {
      rank: 1,
      classes: [
        cls(JAVA, '2', 'TS.Nguyễn Văn A', 'Thứ Hai', [1, 2, 3], 'K', 'A101'),
        cls(CSDL, '1', 'ThS.Trần Thị B', 'Thứ Ba', [1, 2], 'K', 'A203'),
        cls(AUTOMAT, '1', 'ThS.Trần Đình Sơn', 'Thứ Sáu', [3, 4], 'K', 'A213', { class_size: 80 })
      ],
      hard_violations: 0,
      penalty: 0,
      objectives: { time: 0, people_place: 0, shape: 0 },
      violations: []
    },
    {
      rank: 2,
      classes: [
        cls(JAVA, '1', 'TS.Nguyễn Văn A', 'Thứ Hai', [1, 2, 3], 'K', 'A102'),
        cls(CSDL, '3', 'TS.Lê Văn C', 'Thứ Tư', [3, 4], 'V', 'B201'),
        cls(AUTOMAT, '2', 'ThS.Dương Thị Mai Nga', 'Thứ Tư', [1, 2], 'K', 'A313', { class_size: 75 })
      ],
      hard_violations: 0,
      penalty: 4,
      objectives: { time: 0, people_place: 2, shape: 2 },
      violations: [
        { constraint_id: 2, amount: 1, penalty: 2, hard: false },
        { constraint_id: 3, amount: 1, penalty: 2, hard: false }
      ]
    },
    {
      rank: 3,
      classes: [
        cls(JAVA, '3', 'ThS.Phạm Văn D', 'Thứ Năm', [6, 7, 8], 'K', 'A105'),
        cls(CSDL, '1', 'ThS.Trần Thị B', 'Thứ Ba', [1, 2], 'K', 'A203'),
        cls(AUTOMAT, '3', 'TS.Nguyễn Đức Hiển', 'Thứ Hai', [1, 2], 'K', 'A113', { class_size: 70 })
      ],
      hard_violations: 0,
      penalty: 7,
      objectives: { time: 5, people_place: 2, shape: 0 },
      violations: [
        { constraint_id: 1, amount: 1, penalty: 5, hard: false },
        { constraint_id: 2, amount: 1, penalty: 2, hard: false }
      ]
    }
  ],
  constraints: sampleConstraints,
  unsupported: [
    { index: null, source: 'muốn học cùng lớp với bạn Nam', reason: 'Không hỗ trợ ràng buộc theo bạn học' }
  ],
  warnings: ['Không tìm thấy giảng viên "thầy Hùng" trong các môn đã chọn'],
  infeasible: [],
  meta: { algorithm: 'cpsat', elapsed_ms: 412.7, optimal: true, evaluations: 0, search_space: 96 },
  prompt: 'Không học thứ 7, ưu tiên học buổi sáng, Ôtômát học thầy Trần Đình Sơn, mỗi ngày tối đa 2 môn, muốn học cùng lớp với bạn Nam',
  parsed_prompt: sampleParsed,
  pipeline: {
    guardrail: { checked: true, is_valid: true, severity: 'ok' },
    parser: { model: 'conanWinner/vku-schedule-qwen3-0.6b', steps: 2, seconds: 8.42 },
    sa: { filled: 0 },
    elapsed_ms: 9310.4
  }
}

const courses3 = [{ name: JAVA }, { name: CSDL }, { name: AUTOMAT }]

const baseJob = (overrides) => ({
  pinned: [],
  preferences_given: false,
  result: null,
  error: null,
  step: null,
  position: null,
  elapsed_ms: null,
  schedule_count: null,
  started_at: null,
  finished_at: null,
  ...overrides
})

// Job còn chạy: mockApi cho chúng tiến dần theo thời gian (xem advanceMockJob)
export const mockSchedulingJobs = [
  baseJob({
    id: 'job-queued-0001', user_id: '21', user_email: 'nvan.21it@vku.udn.vn', type: 'schedule',
    status: 'queued', position: 0, courses: [{ name: MMT }, { name: CSDL }],
    prompt: 'Học dồn vào 3 ngày đầu tuần, tránh tiết 9-10', created_at: ago(3),
    live: { queuedFor: 10, runFor: 20 }
  }),
  baseJob({
    id: 'job-running-0002', user_id: '17', user_email: 'ttbinh.22it@vku.udn.vn', type: 'schedule',
    status: 'running', step: 'guardrail', courses: courses3,
    prompt: 'Ưu tiên giảng viên được đánh giá dạy dễ hiểu, không học chiều thứ 6',
    created_at: ago(8), started_at: ago(6),
    live: { queuedFor: 0, runFor: 20 }
  }),
  baseJob({
    id: 'job-ok-0003', user_id: '21', user_email: 'nvan.21it@vku.udn.vn', type: 'schedule',
    status: 'succeeded', courses: courses3, prompt: sampleResult.prompt,
    created_at: ago(600), started_at: ago(598), finished_at: ago(588.6),
    elapsed_ms: 9310.4, schedule_count: 3, result: sampleResult
  }),
  baseJob({
    id: 'job-blocked-0004', user_id: '33', user_email: 'lhoang.23it@vku.udn.vn', type: 'schedule',
    status: 'failed', step: 'guardrail', courses: [{ name: JAVA }, { name: MMT }],
    prompt: 'Xếp lịch sao cho tôi không phải gặp ông thầy *** đó nữa',
    created_at: ago(1500), started_at: ago(1499), finished_at: ago(1497.8), elapsed_ms: 1210.3,
    error: {
      status: 422, code: 'prompt_blocked', message: 'Yêu cầu chứa ngôn từ không phù hợp, vui lòng viết lại',
      body: {
        error: 'prompt_blocked', message: 'Yêu cầu chứa ngôn từ không phù hợp, vui lòng viết lại',
        suggestion: 'Hãy mô tả mong muốn về thời gian hoặc giảng viên một cách lịch sự',
        issues: ['toxic_language']
      }
    }
  }),
  baseJob({
    id: 'job-resched-0005', user_id: '21', user_email: 'nvan.21it@vku.udn.vn', type: 'reschedule',
    status: 'succeeded', courses: courses3, prompt: sampleResult.prompt, preferences_given: true,
    pinned: [{ course: JAVA, class_index: '2' }, { course: CSDL, class_index: '1' }],
    created_at: ago(3600), started_at: ago(3599), finished_at: ago(3598.4), elapsed_ms: 620.1,
    schedule_count: 2,
    result: {
      ...sampleResult,
      schedules: sampleResult.schedules.slice(0, 2).map((s, i) => i === 0 ? s : {
        ...s,
        classes: [sampleResult.schedules[0].classes[0], sampleResult.schedules[0].classes[1], s.classes[2]]
      }),
      unsupported: [],
      warnings: [],
      meta: { algorithm: 'cpsat', elapsed_ms: 35.2, optimal: true, evaluations: 0, search_space: 4 },
      pipeline: {
        guardrail: { checked: false, reason: 'dùng preferences đã lưu' },
        parser: { skipped: true, reason: 'dùng preferences đã lưu' },
        sa: { filled: 0 },
        elapsed_ms: 620.1
      }
    }
  }),
  baseJob({
    id: 'job-busy-0006', user_id: '45', user_email: 'pthu.22ds@vku.udn.vn', type: 'schedule',
    status: 'failed', step: 'parse', courses: [{ name: CSDL }],
    prompt: 'Chỉ học buổi sáng', created_at: ago(5400), started_at: ago(5399), finished_at: ago(5339),
    elapsed_ms: 60012.5,
    error: {
      status: 503, code: 'model_busy', message: 'Hệ thống đang xử lý nhiều yêu cầu, vui lòng thử lại sau ít phút',
      body: { error: 'model_busy', message: 'Hệ thống đang xử lý nhiều yêu cầu, vui lòng thử lại sau ít phút' }
    }
  }),
  baseJob({
    id: 'job-infeasible-0007', user_id: '17', user_email: 'ttbinh.22it@vku.udn.vn', type: 'schedule',
    status: 'succeeded', courses: [{ name: AUTOMAT }, { name: MMT, sub_topic: 'Thực hành' }],
    prompt: 'Ôtômát bắt buộc học thứ 7', created_at: ago(7200), started_at: ago(7199), finished_at: ago(7187),
    elapsed_ms: 12044.9, schedule_count: 1,
    result: {
      version: '2.0',
      schedules: [{
        rank: 1,
        classes: [
          cls(AUTOMAT, '1', 'ThS.Trần Đình Sơn', 'Thứ Sáu', [8, 9], 'K', 'A213'),
          cls(MMT, '2', 'TS.Hoàng Văn E', 'Thứ Ba', [6, 7], 'V', 'B105', { sub_topic: 'Thực hành' })
        ],
        hard_violations: 1,
        penalty: 0,
        objectives: { time: 0, people_place: 0, shape: 0 },
        violations: [{ constraint_id: 0, amount: 1, penalty: 0, hard: true }]
      }],
      constraints: [{ id: 0, kind: 'prefer', level: 'must', weight: null, source: { prefer: { day: 'thứ 7' }, scope: { course: AUTOMAT }, level: 'must' } }],
      unsupported: [],
      warnings: [],
      infeasible: [{ constraint_id: 0, amount: 1, reason: `Không lớp nào của môn ${AUTOMAT} thoả` }],
      meta: { algorithm: 'cpsat', elapsed_ms: 18.3, optimal: true, evaluations: 0, search_space: 12 },
      prompt: 'Ôtômát bắt buộc học thứ 7',
      parsed_prompt: { version: '2.0', constraints: [{ prefer: { day: 'thứ 7' }, scope: { course: AUTOMAT }, level: 'must' }] },
      pipeline: {
        guardrail: { checked: false, error: 'Guardrails không phản hồi' },
        parser: { model: 'conanWinner/vku-schedule-qwen3-0.6b', steps: 1, seconds: 11.2 },
        sa: { filled: 0 },
        elapsed_ms: 12044.9
      }
    }
  })
]

// Thêm job cũ để thử phân trang
const fillerUsers = [['21', 'nvan.21it@vku.udn.vn'], ['17', 'ttbinh.22it@vku.udn.vn'], ['52', 'dkhanh.21ce@vku.udn.vn']]
for (let i = 0; i < 20; i++) {
  const [user_id, user_email] = fillerUsers[i % fillerUsers.length]
  const failed = i % 7 === 3
  const start = 10000 + i * 1800
  mockSchedulingJobs.push(baseJob({
    id: `job-old-${String(i + 8).padStart(4, '0')}`, user_id, user_email,
    type: i % 4 === 1 ? 'reschedule' : 'schedule',
    status: failed ? 'failed' : 'succeeded',
    step: failed ? 'scheduler' : null,
    courses: i % 2 ? courses3 : [{ name: JAVA }, { name: MMT }],
    prompt: i % 2 ? 'Không học thứ 7, ưu tiên buổi sáng' : 'Học ít ngày nhất có thể, nghỉ trưa',
    preferences_given: i % 4 === 1,
    use_reviews: i % 3 !== 2,
    weights: i % 5 === 0 ? { teacher: 8, review: 8 } : null,
    created_at: ago(start), started_at: ago(start - 1), finished_at: ago(start - 9),
    elapsed_ms: 8000 + i * 37.5,
    schedule_count: failed ? null : 3,
    result: failed ? null : sampleResult,
    error: failed ? {
      status: 503, code: 'deadline_exceeded', message: 'Hết thời gian xử lý, vui lòng thử lại',
      body: { error: 'deadline_exceeded', message: 'Hết thời gian xử lý, vui lòng thử lại' }
    } : null
  }))
}

export const mockSucceededResult = sampleResult
