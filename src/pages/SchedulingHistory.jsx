import { useCallback, useEffect, useRef, useState } from 'react'
import { Alert, Button, Card, Input, Select, Space, Table, Tag, Tooltip, Typography } from 'antd'
import { ReloadOutlined, SyncOutlined } from '@ant-design/icons'
import { adminAPI } from '../services/api'
import { getErrorMessage } from '../services/httpClient'
import SchedulingJobDrawer from '../components/scheduling/SchedulingJobDrawer'
import {
    ACTIVE_STATUSES,
    JobStatus,
    STATUS_OPTIONS,
    TYPE_OPTIONS,
    TypeTag,
    courseLabel,
    formatTime,
    jobDuration
} from '../components/scheduling/jobFormat'

const { Text } = Typography

const REFRESH_MS = 5000
const MAX_COURSE_TAGS = 3

const columns = [
    {
        title: 'Thời gian',
        dataIndex: 'created_at',
        key: 'created_at',
        width: 165,
        render: formatTime
    },
    {
        title: 'Sinh viên',
        key: 'user',
        width: 220,
        render: (_, job) => (
            <Space direction="vertical" size={0}>
                <span>{job.user_email || '—'}</span>
                <Text type="secondary" style={{ fontSize: 12 }}>ID: {job.user_id ?? '—'}</Text>
            </Space>
        )
    },
    {
        title: 'Loại',
        dataIndex: 'type',
        key: 'type',
        width: 95,
        render: (type) => <TypeTag type={type} />
    },
    {
        title: 'Trạng thái',
        dataIndex: 'status',
        key: 'status',
        width: 175,
        render: (_, job) => (
            job.status === 'failed' && job.error?.message
                ? <Tooltip title={job.error.message}><span><JobStatus job={job} /></span></Tooltip>
                : <JobStatus job={job} />
        )
    },
    {
        title: 'Môn học',
        dataIndex: 'courses',
        key: 'courses',
        width: 230,
        render: (courses = []) => {
            const shown = courses.slice(0, MAX_COURSE_TAGS)
            const rest = courses.slice(MAX_COURSE_TAGS)
            return (
                <Space size={[4, 4]} wrap>
                    {shown.map((course, i) => <Tag key={i} style={{ marginInlineEnd: 0 }}>{courseLabel(course)}</Tag>)}
                    {rest.length > 0 && (
                        <Tooltip title={rest.map(courseLabel).join(', ')}>
                            <Tag style={{ marginInlineEnd: 0 }}>+{rest.length}</Tag>
                        </Tooltip>
                    )}
                </Space>
            )
        }
    },
    {
        title: 'Prompt',
        dataIndex: 'prompt',
        key: 'prompt',
        ellipsis: { showTitle: false },
        render: (prompt) => (
            prompt
                ? <Tooltip placement="topLeft" title={prompt}><span>{prompt}</span></Tooltip>
                : <Text type="secondary">—</Text>
        )
    },
    {
        title: 'Số lịch',
        dataIndex: 'schedule_count',
        key: 'schedule_count',
        width: 80,
        align: 'center',
        render: (count) => count ?? '—'
    },
    {
        title: 'Thời gian chạy',
        key: 'elapsed',
        width: 120,
        render: (_, job) => jobDuration(job)
    }
]

// Lịch sử xếp lịch của mọi sinh viên (Scheduling Service, Mongo scheduling_jobs) để theo dõi / debug
const SchedulingHistory = () => {
    const [query, setQuery] = useState({ page: 0, size: 20, status: undefined, type: undefined, user: '' })
    const [userInput, setUserInput] = useState('')
    const [data, setData] = useState({ items: [], total: 0 })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [refreshedAt, setRefreshedAt] = useState(null)
    const [selectedId, setSelectedId] = useState(null)
    const requestRef = useRef(0)

    const fetchJobs = useCallback(async (silent = false) => {
        // Bỏ kết quả của request cũ khi bộ lọc / trang đã đổi
        const request = ++requestRef.current
        if (!silent) setLoading(true)
        try {
            const response = await adminAPI.getSchedulingJobs(query)
            if (request !== requestRef.current) return
            const body = response.data || {}
            setData({ items: body.items || [], total: body.total || 0 })
            setError(null)
            setRefreshedAt(new Date())
        } catch (err) {
            if (request !== requestRef.current) return
            setError(getErrorMessage(err, 'Không tải được lịch sử xếp lịch'))
        } finally {
            if (request === requestRef.current) setLoading(false)
        }
    }, [query])

    useEffect(() => {
        fetchJobs()
    }, [fetchJobs])

    // Tự làm mới khi trang đang xem còn job chờ / đang chạy
    const hasActive = data.items.some((job) => ACTIVE_STATUSES.has(job.status))
    useEffect(() => {
        if (!hasActive) return undefined
        const timer = setInterval(() => fetchJobs(true), REFRESH_MS)
        return () => clearInterval(timer)
    }, [hasActive, fetchJobs])

    const updateFilter = (changes) => setQuery((prev) => ({ ...prev, ...changes, page: 0 }))

    return (
        <div>
            <h1>Lịch Sử Xếp Lịch</h1>
            <Text type="secondary">
                Các lượt xếp lịch của sinh viên: prompt, môn đã chọn, kết quả và lỗi. Bấm vào một dòng để xem chi tiết.
            </Text>

            <Card style={{ marginTop: 24 }}>
                <Space wrap style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
                    <Space wrap>
                        <Input.Search
                            placeholder="Tìm sinh viên theo email hoặc ID"
                            allowClear
                            value={userInput}
                            onChange={(e) => {
                                setUserInput(e.target.value)
                                if (!e.target.value && query.user) updateFilter({ user: '' })
                            }}
                            onSearch={(value) => updateFilter({ user: value.trim() })}
                            style={{ width: 300 }}
                        />
                        <Select
                            placeholder="Trạng thái"
                            allowClear
                            options={STATUS_OPTIONS}
                            value={query.status}
                            onChange={(status) => updateFilter({ status })}
                            style={{ width: 150 }}
                        />
                        <Select
                            placeholder="Loại"
                            allowClear
                            options={TYPE_OPTIONS}
                            value={query.type}
                            onChange={(type) => updateFilter({ type })}
                            style={{ width: 130 }}
                        />
                    </Space>
                    <Space wrap>
                        {hasActive && (
                            <Tag icon={<SyncOutlined spin />} color="processing">Tự làm mới mỗi 5 giây</Tag>
                        )}
                        {refreshedAt && (
                            <Text type="secondary" style={{ fontSize: 12 }}>
                                Cập nhật lúc {refreshedAt.toLocaleTimeString('vi-VN')}
                            </Text>
                        )}
                        <Button icon={<ReloadOutlined />} onClick={() => fetchJobs()}>Làm mới</Button>
                    </Space>
                </Space>

                {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}

                <Table
                    columns={columns}
                    dataSource={data.items}
                    loading={loading}
                    rowKey="id"
                    scroll={{ x: 1300 }}
                    onRow={(job) => ({
                        onClick: () => setSelectedId(job.id),
                        style: { cursor: 'pointer' }
                    })}
                    pagination={{
                        current: query.page + 1,
                        pageSize: query.size,
                        total: data.total,
                        showSizeChanger: true,
                        pageSizeOptions: [10, 20, 50, 100],
                        showTotal: (total) => `Tổng ${total} lượt xếp lịch`,
                        onChange: (page, size) => setQuery((prev) => ({
                            ...prev,
                            page: size !== prev.size ? 0 : page - 1,
                            size
                        }))
                    }}
                />
            </Card>

            <SchedulingJobDrawer jobId={selectedId} onClose={() => setSelectedId(null)} />
        </div>
    )
}

export default SchedulingHistory
