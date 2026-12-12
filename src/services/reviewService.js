import { createClient } from './httpClient'

const reviewApi = createClient()

const filterParams = (subject, lecture) => {
  const params = {}
  if (subject) params.subject = subject
  if (lecture) params.lecture = lecture
  return params
}

/**
 * Lấy thống kê sentiment và aspect distribution
 * @param {string|null} subject - Tên môn học (tùy chọn)
 * @param {string|null} lecture - Tên giảng viên (tùy chọn)
 * @returns {Promise} Response chứa totalReviews, sentimentDistribution, aspectDistribution,
 *   aspectSentiment (khía cạnh × cảm xúc), ranking ({by: 'lecture'|'subject', items})
 */
export const getStats = (subject = null, lecture = null) =>
  reviewApi.get('/api/reviews/stats', { params: filterParams(subject, lecture) })

/**
 * Lấy phân tích insight từ Groq API
 * @param {string|null} subject - Tên môn học (tùy chọn)
 * @param {string|null} lecture - Tên giảng viên (tùy chọn)
 * @returns {Promise} Response chứa insights và warnings
 */
export const getInsights = (subject = null, lecture = null) =>
  reviewApi.get('/api/reviews/insights', { params: filterParams(subject, lecture) })

/**
 * Danh sách đánh giá, mới nhất trước.
 * @param {object} filters - { subject, lecture, sentiment, aspect, q, page (từ 1), size (≤ 100) }
 * @returns {Promise} Response { reviews: [...], pagination: {page, size, total, totalPages} }
 */
export const getReviews = ({ subject, lecture, sentiment, aspect, q, page = 1, size = 20 } = {}) => {
  const params = { ...filterParams(subject, lecture), page, size }
  if (sentiment) params.sentiment = sentiment
  if (aspect) params.aspect = aspect
  if (q && q.trim()) params.q = q.trim()
  return reviewApi.get('/api/reviews', { params })
}

/** Các môn có đánh giá ([{subject, totalReviews}]); chỉ môn của giảng viên `lecture` nếu có. */
export const getSubjects = (lecture = null) =>
  lecture
    ? reviewApi.get('/api/lectures/subjects', { params: { lecture } })
    : reviewApi.get('/api/subjects')

/** Các giảng viên có đánh giá ([{lecture, totalReviews}]); chỉ giảng viên dạy môn `subject` nếu có. */
export const getLectures = (subject = null) =>
  subject
    ? reviewApi.get('/api/subjects/lectures', { params: { subject } })
    : reviewApi.get('/api/lectures')

export default reviewApi
