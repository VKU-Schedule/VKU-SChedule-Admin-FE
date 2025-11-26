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
