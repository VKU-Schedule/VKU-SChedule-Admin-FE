import axios from 'axios'

const REVIEW_BE_URL = import.meta.env.VITE_REVIEW_BE_URL || 'http://localhost:8083'

const reviewApi = axios.create({
  baseURL: REVIEW_BE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

/**
 * Lấy thống kê sentiment và aspect distribution
 * @param {string|null} subject - Tên môn học (tùy chọn)
 * @param {string|null} lecture - Tên giảng viên (tùy chọn)
 * @returns {Promise} Response chứa totalReviews, sentimentDistribution, aspectDistribution
 */
export const getStats = (subject = null, lecture = null) => {
  const params = {}
  if (subject) params.subject = subject
  if (lecture) params.lecture = lecture
  return reviewApi.get('/api/reviews/stats', { params })
}

/**
 * Lấy phân tích insight từ Groq API
 * @param {string|null} subject - Tên môn học (tùy chọn)
 * @param {string|null} lecture - Tên giảng viên (tùy chọn)
 * @returns {Promise} Response chứa insights và warnings
 */
export const getInsights = (subject = null, lecture = null) => {
  const params = {}
  if (subject) params.subject = subject
  if (lecture) params.lecture = lecture
  return reviewApi.get('/api/reviews/insights', { params })
}

/**
 * Lấy danh sách review theo môn học và giảng viên (có phân trang)
 * @param {string|null} subject - Tên môn học (tùy chọn)
 * @param {string|null} lecture - Tên giảng viên (tùy chọn)
 * @param {number} page - Trang hiện tại (bắt đầu từ 1)
 * @param {number} size - Số lượng mỗi trang
 * @returns {Promise} Response chứa { reviews, pagination }
 */
export const getReviews = (subject = null, lecture = null, page = 1, size = 20) => {
  const params = { page, size }
  if (subject) params.subject = subject
  if (lecture) params.lecture = lecture
  return reviewApi.get('/api/reviews', { params })
}

/**
 * Lấy danh sách tất cả môn học đang có review trong hệ thống
 * @returns {Promise} Response chứa mảng { subject, totalReviews }
 */
export const getAllSubjects = () => {
  return reviewApi.get('/api/subjects')
}

/**
 * Lấy danh sách giảng viên theo môn học cụ thể
 * @param {string} subject - Tên môn học
 * @returns {Promise} Response chứa mảng { lecture, totalReviews }
 */
export const getLecturesBySubject = (subject) => {
  return reviewApi.get('/api/subjects/lectures', { params: { subject } })
}

/**
 * Lấy danh sách tất cả giảng viên đang có review trong hệ thống
 * @returns {Promise} Response chứa mảng { lecture, totalReviews }
 */
export const getAllLectures = () => {
  return reviewApi.get('/api/lectures')
}

export default reviewApi
