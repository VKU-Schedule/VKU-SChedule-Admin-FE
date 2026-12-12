// Nhãn + màu dùng chung cho biểu đồ, thẻ số liệu và bảng đánh giá ở Dashboard Phân tích cảm xúc.

export const SENTIMENTS = ['positive', 'neutral', 'negative']

export const SENTIMENT_CONFIG = {
    positive: { label: 'Tích cực', color: '#3f9c35', tag: 'success' },
    neutral: { label: 'Trung lập', color: '#a3a9b3', tag: 'default' },
    negative: { label: 'Tiêu cực', color: '#e5484d', tag: 'error' },
}

export const sentimentLabel = (key) => SENTIMENT_CONFIG[key]?.label ?? key ?? '—'

// Màu theo nhãn tiếng Việt, cho `scale.color` của biểu đồ (dữ liệu biểu đồ dùng nhãn làm giá trị).
export const SENTIMENT_COLOR_SCALE = {
    domain: SENTIMENTS.map((s) => SENTIMENT_CONFIG[s].label),
    range: SENTIMENTS.map((s) => SENTIMENT_CONFIG[s].color),
}

export const ASPECT_LABELS = {
    ky_nang_giang_day: 'Kỹ năng giảng dạy',
    kinh_nghiem: 'Kinh nghiệm',
    hanh_vi: 'Hành vi',
    bai_tap: 'Bài tập',
    cham_diem: 'Chấm điểm',
    cung_cap_tai_lieu: 'Cung cấp tài liệu',
    kien_thuc: 'Kiến thức',
    chuong_trinh_hoc: 'Chương trình học',
    thiet_bi_day_hoc: 'Thiết bị dạy học',
    de_xuat: 'Đề xuất',
    noi_chung: 'Nói chung',
}

export const aspectLabel = (key) => ASPECT_LABELS[key] ?? (key || '—')

export const aspectKeyFromLabel = (label) =>
    Object.keys(ASPECT_LABELS).find((key) => ASPECT_LABELS[key] === label) ?? null

export const sentimentKeyFromLabel = (label) =>
    SENTIMENTS.find((key) => SENTIMENT_CONFIG[key].label === label) ?? null

/** Bỏ dấu tiếng Việt + chữ thường, để tìm "lap trinh" ra "Lập trình". */
export const normalizeText = (text = '') =>
    text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()

export const CARD_STYLE = { borderRadius: 8, boxShadow: '0 1px 4px rgba(0,0,0,0.08)', height: '100%' }
