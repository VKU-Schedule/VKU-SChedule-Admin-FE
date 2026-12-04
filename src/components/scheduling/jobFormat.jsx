import { Tag, Space, Typography } from 'antd'
import {
    ClockCircleOutlined,
    SyncOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'

const { Text } = Typography

// Job còn đang chờ / chạy: trang tự làm mới khi có job ở trạng thái này
export const ACTIVE_STATUSES = new Set(['queued', 'running'])

export const STATUS_OPTIONS = [
    { value: 'queued', label: 'Đang chờ' },
    { value: 'running', label: 'Đang chạy' },
    { value: 'succeeded', label: 'Thành công' },
    { value: 'failed', label: 'Lỗi' }
]

export const TYPE_OPTIONS = [
    { value: 'schedule', label: 'Xếp lịch' },
    { value: 'reschedule', label: 'Xếp lại' }
]

const STATUS_TAGS = {
    queued: { color: 'default', icon: <ClockCircleOutlined />, label: 'Đang chờ' },
    running: { color: 'processing', icon: <SyncOutlined spin />, label: 'Đang chạy' },
    succeeded: { color: 'success', icon: <CheckCircleOutlined />, label: 'Thành công' },
    failed: { color: 'error', icon: <CloseCircleOutlined />, label: 'Lỗi' }
}

// Các bước của pipeline (Scheduling Service, app/text/pipeline.py)
export const STEP_LABELS = {
    guardrail: 'Kiểm tra nội dung',
    parse: 'Phân tích yêu cầu',
    sa: 'Phân tích cảm xúc review',
    review_stats: 'Thống kê review',
    scheduler: 'Chạy thuật toán xếp lịch'
}

export const formatTime = (iso) => (iso ? dayjs(iso).format('DD/MM/YYYY HH:mm:ss') : '—')

export const formatDuration = (ms) => {
    if (ms === null || ms === undefined || Number.isNaN(Number(ms))) return '—'
    const value = Number(ms)
    if (value < 1000) return `${Math.round(value)} ms`
    if (value < 60000) return `${(value / 1000).toFixed(1)} s`
    const minutes = Math.floor(value / 60000)
    const seconds = Math.round((value % 60000) / 1000)
    return `${minutes} phút ${seconds} s`
}

// Thời gian chạy: job đã xong dùng elapsed_ms; job đang chạy tính từ started_at đến bây giờ
export const jobDuration = (job) => {
    if (job.elapsed_ms !== null && job.elapsed_ms !== undefined) return formatDuration(job.elapsed_ms)
    if (job.status === 'running' && job.started_at) {
        return `${formatDuration(Date.now() - new Date(job.started_at).getTime())}…`
    }
    return '—'
}

export const TypeTag = ({ type }) => (
    type === 'reschedule'
        ? <Tag color="purple">Xếp lại</Tag>
        : <Tag color="blue">Xếp lịch</Tag>
)

export const StatusTag = ({ status }) => {
    const tag = STATUS_TAGS[status] || { color: 'default', label: status || '—' }
    return <Tag color={tag.color} icon={tag.icon}>{tag.label}</Tag>
}

// Trạng thái kèm bước đang chạy / vị trí trong hàng đợi / mã lỗi
export const JobStatus = ({ job }) => (
    <Space direction="vertical" size={0}>
        <StatusTag status={job.status} />
        {job.status === 'running' && job.step && (
            <Text type="secondary" style={{ fontSize: 12 }}>{STEP_LABELS[job.step] || job.step}</Text>
        )}
        {job.status === 'queued' && job.position !== null && job.position !== undefined && (
            <Text type="secondary" style={{ fontSize: 12 }}>
                {job.position === 0 ? 'Chạy kế tiếp' : `Còn ${job.position} job phía trước`}
            </Text>
        )}
        {job.status === 'failed' && job.error?.code && (
            <Text type="danger" style={{ fontSize: 12 }}>{job.error.code}</Text>
        )}
    </Space>
)

export const courseLabel = (course) => (
    course?.sub_topic ? `${course.name} (${course.sub_topic})` : course?.name
)

// "1-3" khi các tiết liền nhau, nếu không thì "1, 3, 5"
export const formatPeriods = (periods) => {
    if (!Array.isArray(periods) || periods.length === 0) return '—'
    const sorted = [...periods].map(Number).sort((a, b) => a - b)
    const contiguous = sorted.every((p, i) => i === 0 || p === sorted[i - 1] + 1)
    if (contiguous && sorted.length > 1) return `${sorted[0]}-${sorted[sorted.length - 1]}`
    return sorted.join(', ')
}

export const prettyJson = (value) => {
    try {
        return JSON.stringify(value, null, 2)
    } catch {
        return String(value)
    }
}
