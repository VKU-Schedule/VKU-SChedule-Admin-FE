import { createClient } from './httpClient'

const reviewApi = createClient()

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

export default reviewApi
