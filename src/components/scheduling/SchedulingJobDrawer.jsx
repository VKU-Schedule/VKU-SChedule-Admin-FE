import { useCallback, useEffect, useRef, useState } from 'react'
import {
    Alert,
    Collapse,
    Descriptions,
    Divider,
    Drawer,
    Empty,
    List,
    Space,
    Spin,
    Table,
    Tag,
    Tooltip,
    Typography
} from 'antd'
import { adminAPI } from '../../services/api'
import { getErrorMessage } from '../../services/httpClient'
import {
    ACTIVE_STATUSES,
    JobStatus,
    TypeTag,
    courseLabel,
    formatDuration,
    formatPeriods,
    formatTime,
    jobDuration,
    prettyJson
} from './jobFormat'

const { Text, Paragraph } = Typography

const REFRESH_MS = 5000

const preStyle = {
    background: '#f6f8fa',
    border: '1px solid #eaecef',
    borderRadius: 6,
    padding: 12,
    margin: 0,
    fontSize: 12,
    maxHeight: 400,
    overflow: 'auto',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word'
}

const PIPELINE_LABELS = {
    guardrail: 'Guardrail',
    parser: 'Model phân tích prompt',
    sa: 'Phân tích cảm xúc (SA)',
    review_stats: 'Thống kê review',
    review: 'Lọc theo đánh giá',
    elapsed_ms: 'Tổng thời gian'
}

const VALUE_LABELS = {
    checked: 'đã kiểm tra',
    is_valid: 'hợp lệ',
    severity: 'mức độ',
    reason: 'lý do',
    error: 'lỗi',
    model: 'model',
    steps: 'số bước',
    seconds: 'giây',
    skipped: 'bỏ qua',
    filled: 'đã điền',
    rows: 'số dòng',
    enabled: 'bật'
}

const renderScalar = (value) => {
    if (value === true) return 'có'
    if (value === false) return 'không'
    if (value === null || value === undefined) return '—'
    if (typeof value === 'object') return JSON.stringify(value)
    return String(value)
}

// Một object nhỏ (vd. pipeline.guardrail) thành các cặp "khóa: giá trị"
const KeyValues = ({ value }) => {
    if (value === null || value === undefined || typeof value !== 'object') return renderScalar(value)
    const entries = Object.entries(value)
    if (entries.length === 0) return '—'
    return (
        <Space size={[4, 4]} wrap>
            {entries.map(([key, v]) => (
                <Tag key={key} color={key === 'error' ? 'red' : undefined} style={{ marginInlineEnd: 0 }}>
                    {VALUE_LABELS[key] || key}: {renderScalar(v)}
                </Tag>
            ))}
        </Space>
    )
}

const Section = ({ title, children }) => (
    <>
        <Divider orientation="left" orientationMargin={0} style={{ marginTop: 24 }}>{title}</Divider>
        {children}
    </>
)

const constraintText = (constraint) => {
    if (!constraint) return null
    return `#${constraint.id} ${constraint.kind || ''} (${constraint.level || '—'})`
}

const ConstraintRef = ({ id, constraints }) => {
    if (id === null || id === undefined) return '—'
    const constraint = constraints.get(id)
    if (!constraint) return `#${id}`
    return (
        <Tooltip title={<pre style={{ margin: 0, fontSize: 11 }}>{prettyJson(constraint.source)}</pre>}>
            <Text underline style={{ cursor: 'help' }}>{constraintText(constraint)}</Text>
        </Tooltip>
    )
}

const classColumns = [
    {
        title: 'Môn học',
        dataIndex: 'course_name',
        key: 'course_name',
        render: (name, record) => (
            <Space direction="vertical" size={0}>
                <span>{name}</span>
                {record.sub_topic && <Text type="secondary" style={{ fontSize: 12 }}>{record.sub_topic}</Text>}
            </Space>
        )
    },
    { title: 'Lớp', dataIndex: 'class_index', key: 'class_index', width: 60 },
    { title: 'Giảng viên', dataIndex: 'teacher', key: 'teacher' },
    { title: 'Thứ', dataIndex: 'day', key: 'day', width: 90 },
    { title: 'Tiết', dataIndex: 'periods', key: 'periods', width: 70, render: formatPeriods },
    {
        title: 'Phòng / Khu',
        key: 'room',
        width: 110,
        render: (_, record) => [record.room, record.area && `khu ${record.area}`].filter(Boolean).join(' · ') || '—'
    },
    { title: 'Sĩ số', dataIndex: 'class_size', key: 'class_size', width: 70, render: (v) => v ?? '—' }
]

// Dòng của classes / violations không có id riêng: gắn khoá theo vị trí cho Table
const withKeys = (rows) => (rows || []).map((row, index) => ({ ...row, _key: index }))

const ScheduleOption = ({ schedule, constraints }) => {
    const violationColumns = [
        {
            title: 'Ràng buộc',
            dataIndex: 'constraint_id',
            key: 'constraint_id',
            render: (id) => <ConstraintRef id={id} constraints={constraints} />
        },
        { title: 'Mức vi phạm', dataIndex: 'amount', key: 'amount', width: 110 },
        { title: 'Điểm phạt', dataIndex: 'penalty', key: 'penalty', width: 100 },
        {
            title: 'Loại',
            dataIndex: 'hard',
            key: 'hard',
            width: 90,
            render: (hard) => (hard ? <Tag color="red">Cứng</Tag> : <Tag>Mềm</Tag>)
        }
    ]
    return (
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
            {schedule.objectives && (
                <Space size={[4, 4]} wrap>
                    <Text type="secondary">Mục tiêu:</Text>
                    {Object.entries(schedule.objectives).map(([key, value]) => (
                        <Tag key={key}>{key}: {value}</Tag>
                    ))}
                </Space>
            )}
            <Table
                size="small"
                columns={classColumns}
                dataSource={withKeys(schedule.classes)}
                rowKey="_key"
                pagination={false}
            />
            {schedule.violations?.length > 0 ? (
                <Table
                    size="small"
                    title={() => <Text strong>Vi phạm ràng buộc</Text>}
                    columns={violationColumns}
                    dataSource={withKeys(schedule.violations)}
                    rowKey="_key"
                    pagination={false}
                />
            ) : (
                <Text type="success">Không vi phạm ràng buộc nào</Text>
            )}
        </Space>
    )
}

const IssueList = ({ title, items, type, render }) => {
    if (!items?.length) return null
    return (
        <Alert
            type={type}
            showIcon
            style={{ marginBottom: 12 }}
            message={`${title} (${items.length})`}
            description={
                <List
                    size="small"
                    dataSource={items}
                    renderItem={(item) => <List.Item style={{ padding: '4px 0' }}>{render(item)}</List.Item>}
                />
            }
        />
    )
}

const JobDetail = ({ job }) => {
    const result = job.result || null
    const constraints = new Map((result?.constraints || []).map((c) => [c.id, c]))
    const schedules = result?.schedules || []

    return (
        <>
            <Descriptions size="small" bordered column={2}>
                <Descriptions.Item label="Mã job" span={2}><Text copyable code>{job.id}</Text></Descriptions.Item>
                <Descriptions.Item label="Sinh viên">{job.user_email || '—'}</Descriptions.Item>
                <Descriptions.Item label="User ID">{job.user_id ?? '—'}</Descriptions.Item>
                <Descriptions.Item label="Loại"><TypeTag type={job.type} /></Descriptions.Item>
                <Descriptions.Item label="Trạng thái"><JobStatus job={job} /></Descriptions.Item>
                <Descriptions.Item label="Tạo lúc">{formatTime(job.created_at)}</Descriptions.Item>
                <Descriptions.Item label="Bắt đầu">{formatTime(job.started_at)}</Descriptions.Item>
                <Descriptions.Item label="Kết thúc">{formatTime(job.finished_at)}</Descriptions.Item>
                <Descriptions.Item label="Thời gian chạy">{jobDuration(job)}</Descriptions.Item>
                <Descriptions.Item label="Số phương án">{job.schedule_count ?? '—'}</Descriptions.Item>
                <Descriptions.Item label="Dùng preferences đã lưu">
                    {job.preferences_given ? 'Có (bỏ qua Guardrail và model)' : 'Không'}
                </Descriptions.Item>
                <Descriptions.Item label="Lọc theo đánh giá">
                    {job.use_reviews === false ? 'Tắt (không gọi Review Service)' : 'Bật'}
                </Descriptions.Item>
                <Descriptions.Item label="Trọng số CP-SAT" span={2}>
                    {job.weights && Object.keys(job.weights).length
                        ? Object.entries(job.weights).map(([key, value]) => (
                            <Tag key={key} color="orange" style={{ marginBottom: 4 }}>{key}: {value}</Tag>
                        ))
                        : 'Mặc định'}
                </Descriptions.Item>
            </Descriptions>

            <Section title="Prompt">
                {job.prompt
                    ? <Paragraph copyable style={{ whiteSpace: 'pre-wrap', marginBottom: 0 }}>{job.prompt}</Paragraph>
                    : <Text type="secondary">(không có prompt)</Text>}
            </Section>

            <Section title={`Môn học (${job.courses?.length || 0})`}>
                <Space size={[4, 8]} wrap>
                    {(job.courses || []).map((course, i) => <Tag key={i} color="geekblue">{courseLabel(course)}</Tag>)}
                </Space>
            </Section>

            {job.pinned?.length > 0 && (
                <Section title="Lớp giữ nguyên (pinned)">
                    <Space size={[4, 8]} wrap>
                        {job.pinned.map((pin, i) => (
                            <Tag key={i} color="purple">{pin.course} — lớp {pin.class_index}</Tag>
                        ))}
                    </Space>
                </Section>
            )}

            {job.error && (
                <Section title="Lỗi">
                    <Alert
                        type="error"
                        showIcon
                        message={`${job.error.code || 'error'}${job.error.status ? ` (HTTP ${job.error.status})` : ''}`}
                        description={job.error.message}
                        style={{ marginBottom: 12 }}
                    />
                    {job.error.body !== undefined && job.error.body !== null && (
                        <>
                            <Text type="secondary">Body lỗi gốc:</Text>
                            <pre style={preStyle}>{prettyJson(job.error.body)}</pre>
                        </>
                    )}
                </Section>
            )}

            {ACTIVE_STATUSES.has(job.status) && (
                <Alert
                    type="info"
                    showIcon
                    style={{ marginTop: 24 }}
                    message="Job chưa xong, chi tiết tự làm mới mỗi 5 giây"
                />
            )}

            {result && (
                <>
                    {result.pipeline && (
                        <Section title="Pipeline">
                            <Descriptions size="small" bordered column={1}>
                                {Object.entries(result.pipeline).map(([key, value]) => (
                                    <Descriptions.Item key={key} label={PIPELINE_LABELS[key] || key}>
                                        {key === 'elapsed_ms' ? formatDuration(value) : <KeyValues value={value} />}
                                    </Descriptions.Item>
                                ))}
                            </Descriptions>
                        </Section>
                    )}

                    {result.meta && (
                        <Section title="Thuật toán">
                            <Descriptions size="small" bordered column={3}>
                                <Descriptions.Item label="Thuật toán">{result.meta.algorithm || '—'}</Descriptions.Item>
                                <Descriptions.Item label="Thời gian giải">{formatDuration(result.meta.elapsed_ms)}</Descriptions.Item>
                                <Descriptions.Item label="Tối ưu">{renderScalar(result.meta.optimal)}</Descriptions.Item>
                                <Descriptions.Item label="Số lần đánh giá">{result.meta.evaluations ?? '—'}</Descriptions.Item>
                                <Descriptions.Item label="Không gian tìm kiếm" span={2}>
                                    {result.meta.search_space?.toLocaleString?.('vi-VN') ?? '—'}
                                </Descriptions.Item>
                            </Descriptions>
                        </Section>
                    )}

                    {(result.warnings?.length > 0 || result.unsupported?.length > 0 || result.infeasible?.length > 0) && (
                        <Section title="Cảnh báo">
                            <IssueList
                                title="Không thoả được"
                                type="error"
                                items={result.infeasible}
                                render={(item) => (
                                    <span>
                                        {item.constraint_id !== null && item.constraint_id !== undefined && (
                                            <><ConstraintRef id={item.constraint_id} constraints={constraints} />: </>
                                        )}
                                        {item.reason}
                                        {item.amount !== null && item.amount !== undefined && ` (mức ${item.amount})`}
                                    </span>
                                )}
                            />
                            <IssueList
                                title="Ràng buộc không hỗ trợ"
                                type="warning"
                                items={result.unsupported}
                                render={(item) => (
                                    <Space direction="vertical" size={0}>
                                        <span>
                                            {item.index !== null && item.index !== undefined && <Tag>#{item.index}</Tag>}
                                            {item.reason}
                                        </span>
                                        {item.source !== undefined && (
                                            <Text type="secondary" code style={{ fontSize: 12 }}>
                                                {typeof item.source === 'string' ? item.source : JSON.stringify(item.source)}
                                            </Text>
                                        )}
                                    </Space>
                                )}
                            />
                            <IssueList
                                title="Cảnh báo"
                                type="warning"
                                items={result.warnings}
                                render={(item) => (typeof item === 'string' ? item : JSON.stringify(item))}
                            />
                        </Section>
                    )}

                    <Section title={`Phương án xếp lịch (${schedules.length})`}>
                        {schedules.length > 0 ? (
                            <Collapse
                                defaultActiveKey={[String(schedules[0].rank)]}
                                items={schedules.map((schedule) => ({
                                    key: String(schedule.rank),
                                    label: <Text strong>Phương án #{schedule.rank}</Text>,
                                    extra: (
                                        <Space size={4}>
                                            <Tag color={schedule.hard_violations ? 'red' : 'green'}>
                                                Vi phạm cứng: {schedule.hard_violations ?? 0}
                                            </Tag>
                                            <Tag color={schedule.penalty ? 'orange' : 'green'}>
                                                Điểm phạt: {schedule.penalty ?? 0}
                                            </Tag>
                                        </Space>
                                    ),
                                    children: <ScheduleOption schedule={schedule} constraints={constraints} />
                                }))}
                            />
                        ) : (
                            <Empty description="Không có phương án nào" />
                        )}
                    </Section>

                    {result.constraints?.length > 0 && (
                        <Section title={`Ràng buộc đã chuẩn hoá (${result.constraints.length})`}>
                            <Table
                                size="small"
                                pagination={false}
                                dataSource={result.constraints}
                                rowKey="id"
                                columns={[
                                    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
                                    { title: 'Loại', dataIndex: 'kind', key: 'kind', width: 90 },
                                    { title: 'Mức', dataIndex: 'level', key: 'level', width: 90 },
                                    { title: 'Trọng số', dataIndex: 'weight', key: 'weight', width: 90, render: (v) => v ?? '—' },
                                    {
                                        title: 'Nguồn',
                                        dataIndex: 'source',
                                        key: 'source',
                                        render: (source) => (
                                            <Text code style={{ fontSize: 12 }}>
                                                {typeof source === 'string' ? source : JSON.stringify(source)}
                                            </Text>
                                        )
                                    }
                                ]}
                            />
                        </Section>
                    )}

                    <Section title="Prompt đã phân tích (parsed_prompt)">
                        {result.parsed_prompt
                            ? <pre style={preStyle}>{prettyJson(result.parsed_prompt)}</pre>
                            : <Text type="secondary">(không có)</Text>}
                    </Section>
                </>
            )}
        </>
    )
}

// Chi tiết một lượt xếp lịch (GET /api/admin/scheduling/jobs/{id}); tự làm mới khi job chưa xong
const SchedulingJobDrawer = ({ jobId, onClose }) => {
    const [job, setJob] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const requestRef = useRef(0)

    const fetchJob = useCallback(async (silent = false) => {
        if (!jobId) return
        const request = ++requestRef.current
        if (!silent) setLoading(true)
        try {
            const response = await adminAPI.getSchedulingJob(jobId)
            if (request !== requestRef.current) return
            setJob(response.data)
            setError(null)
        } catch (err) {
            if (request !== requestRef.current) return
            setError(getErrorMessage(err, 'Không tải được chi tiết lượt xếp lịch'))
        } finally {
            if (request === requestRef.current) setLoading(false)
        }
    }, [jobId])

    useEffect(() => {
        setJob(null)
        setError(null)
        fetchJob()
    }, [fetchJob])

    const active = job && ACTIVE_STATUSES.has(job.status)
    useEffect(() => {
        if (!active) return undefined
        const timer = setInterval(() => fetchJob(true), REFRESH_MS)
        return () => clearInterval(timer)
    }, [active, fetchJob])

    return (
        <Drawer
            title="Chi tiết lượt xếp lịch"
            open={Boolean(jobId)}
            onClose={onClose}
            width={960}
            destroyOnClose
        >
            {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
            {loading && !job ? (
                <div style={{ textAlign: 'center', padding: 48 }}><Spin /></div>
            ) : (
                job && <JobDetail job={job} />
            )}
        </Drawer>
    )
}

export default SchedulingJobDrawer
