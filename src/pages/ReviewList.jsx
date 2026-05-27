import { useState, useEffect, useCallback } from 'react'
import {
    Table,
    Select,
    Space,
    Typography,
    Tag,
    Badge,
    Button,
    Alert,
    Tooltip,
    Card,
} from 'antd'
import { ReloadOutlined, CommentOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import {
    getReviews,
    getAllSubjects,
    getLecturesBySubject,
    getAllLectures,
} from '../services/reviewService'

const { Title, Text, Paragraph } = Typography
const { Option } = Select

// ─── Label mappings ───────────────────────────────────────────────────────────

const ASPECT_LABELS = {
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

const SENTIMENT_CONFIG = {
    positive: { label: 'Tích cực', color: 'success', hex: '#52c41a' },
    negative: { label: 'Tiêu cực', color: 'error', hex: '#ff4d4f' },
    neutral: { label: 'Trung lập', color: 'default', hex: '#8c8c8c' },
}

const PAGE_SIZE = 20

// ─── Component ────────────────────────────────────────────────────────────────

const ReviewList = () => {
    // Filters
    const [subject, setSubject] = useState(null)
    const [lecture, setLecture] = useState(null)

    // Filter options
    const [subjectOptions, setSubjectOptions] = useState([])
    const [lectureOptions, setLectureOptions] = useState([])
    const [loadingSubjects, setLoadingSubjects] = useState(false)
    const [loadingLectures, setLoadingLectures] = useState(false)

    // Table data
    const [reviews, setReviews] = useState([])
    const [pagination, setPagination] = useState({ current: 1, pageSize: PAGE_SIZE, total: 0 })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    // ─── Load subjects on mount ───────────────────────────────────────────────
    useEffect(() => {
        setLoadingSubjects(true)
        getAllSubjects()
            .then((res) => setSubjectOptions(res.data || []))
            .catch(() => setSubjectOptions([]))
            .finally(() => setLoadingSubjects(false))
    }, [])

    // ─── Load lectures (cascading) ────────────────────────────────────────────
    useEffect(() => {
        setLoadingLectures(true)
        const req = subject ? getLecturesBySubject(subject) : getAllLectures()
        req
            .then((res) => setLectureOptions(res.data || []))
            .catch(() => setLectureOptions([]))
            .finally(() => setLoadingLectures(false))
    }, [subject])

    // ─── Fetch reviews ────────────────────────────────────────────────────────
    const fetchReviews = useCallback(async (page = 1) => {
        setLoading(true)
        setError(null)
        try {
            const res = await getReviews(subject, lecture, page, PAGE_SIZE)
            const { reviews: list = [], pagination: pag = {} } = res.data
            setReviews(list)
            setPagination({
                current: pag.page || page,
                pageSize: pag.size || PAGE_SIZE,
                total: pag.total || 0,
            })
        } catch (err) {
            setError(
                err.response?.status === 503
                    ? 'Dịch vụ đánh giá hiện không khả dụng. Vui lòng thử lại sau.'
                    : 'Không thể tải danh sách đánh giá. Vui lòng thử lại.'
            )
        } finally {
            setLoading(false)
        }
    }, [subject, lecture])

    // Reload khi filter thay đổi
    useEffect(() => {
        fetchReviews(1)
    }, [fetchReviews])

    // ─── Handlers ─────────────────────────────────────────────────────────────
    const handleSubjectChange = (value) => {
        setSubject(value ?? null)
        setLecture(null)
    }

    const handleTableChange = (pag) => {
        fetchReviews(pag.current)
    }

    // ─── Table columns ────────────────────────────────────────────────────────
    const columns = [
        {
            title: 'Nội dung đánh giá',
            dataIndex: 'text',
            key: 'text',
            width: '40%',
            render: (text) => (
                <Paragraph
                    ellipsis={{ rows: 3, expandable: true, symbol: 'Xem thêm' }}
                    style={{ margin: 0, fontSize: 13 }}
                >
                    {text}
                </Paragraph>
            ),
        },
        {
            title: 'Môn học',
            dataIndex: 'Subject',
            key: 'Subject',
            width: '15%',
            render: (val) => <Text style={{ fontSize: 13 }}>{val}</Text>,
            filters: subjectOptions.map((s) => ({ text: s.subject, value: s.subject })),
            onFilter: (value, record) => record.Subject === value,
        },
        {
            title: 'Giảng viên',
            dataIndex: 'Lecture',
            key: 'Lecture',
            width: '13%',
            render: (val) => <Text style={{ fontSize: 13 }}>{val}</Text>,
        },
        {
            title: 'Cảm xúc',
            dataIndex: 'sentiment',
            key: 'sentiment',
            width: '10%',
            align: 'center',
            filters: [
                { text: 'Tích cực', value: 'positive' },
                { text: 'Tiêu cực', value: 'negative' },
                { text: 'Trung lập', value: 'neutral' },
            ],
            onFilter: (value, record) => record.sentiment === value,
            render: (sentiment) => {
                const cfg = SENTIMENT_CONFIG[sentiment] || { label: sentiment, color: 'default', hex: '#8c8c8c' }
                return (
                    <Badge
                        status={cfg.color}
                        text={
                            <Text style={{ color: cfg.hex, fontWeight: 600, fontSize: 12 }}>
                                {cfg.label}
                            </Text>
                        }
                    />
                )
            },
        },
        {
            title: 'Khía cạnh',
            dataIndex: 'aspect',
            key: 'aspect',
            width: '12%',
            align: 'center',
            filters: Object.entries(ASPECT_LABELS).map(([value, text]) => ({ text, value })),
            onFilter: (value, record) => record.aspect === value,
            render: (aspect) => (
                <Tag color="blue" style={{ fontSize: 12 }}>
                    {ASPECT_LABELS[aspect] || aspect}
                </Tag>
            ),
        },
        {
            title: 'Thời gian',
            dataIndex: 'createdAt',
            key: 'createdAt',
            width: '10%',
            align: 'center',
            sorter: (a, b) => dayjs(a.createdAt).unix() - dayjs(b.createdAt).unix(),
            defaultSortOrder: 'descend',
            render: (date) =>
                date ? (
                    <Tooltip title={dayjs(date).format('DD/MM/YYYY HH:mm:ss')}>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                            {dayjs(date).format('DD/MM/YYYY')}
                        </Text>
                    </Tooltip>
                ) : '—',
        },
    ]

    return (
        <Space direction="vertical" size={24} style={{ width: '100%' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Space align="center" size={10}>
                    <CommentOutlined style={{ fontSize: 22, color: '#1677ff' }} />
                    <Title level={2} style={{ margin: 0 }}>
                        Danh Sách Đánh Giá
                    </Title>
                    {pagination.total > 0 && (
                        <Text type="secondary" style={{ fontSize: 14 }}>
                            ({pagination.total.toLocaleString()} đánh giá)
                        </Text>
                    )}
                </Space>
                <Button
                    icon={<ReloadOutlined />}
                    onClick={() => fetchReviews(pagination.current)}
                    loading={loading}
                >
                    Làm mới
                </Button>
            </div>

            {/* Filter bar */}
            <Card
                size="small"
                style={{ borderRadius: 8, background: '#fafafa', border: '1px solid #e8e8e8' }}
                bodyStyle={{ padding: '16px 20px' }}
            >
                <Space size={16} wrap>
                    <div>
                        <label style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>
                            Môn học
                        </label>
                        <Select
                            placeholder="Tất cả môn học"
                            style={{ width: 240 }}
                            allowClear
                            showSearch
                            optionFilterProp="children"
                            value={subject}
                            onChange={handleSubjectChange}
                            loading={loadingSubjects}
                        >
                            {subjectOptions.map((s) => (
                                <Option key={s.subject} value={s.subject}>
                                    {s.subject}
                                    <span style={{ color: '#999', fontSize: 12, marginLeft: 6 }}>
                                        ({s.totalReviews})
                                    </span>
                                </Option>
                            ))}
                        </Select>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>
                            Giảng viên
                        </label>
                        <Select
                            placeholder={subject ? `Giảng viên dạy ${subject}` : 'Tất cả giảng viên'}
                            style={{ width: 240 }}
                            allowClear
                            showSearch
                            optionFilterProp="children"
                            value={lecture}
                            onChange={(val) => setLecture(val ?? null)}
                            loading={loadingLectures}
                        >
                            {lectureOptions.map((l) => (
                                <Option key={l.lecture} value={l.lecture}>
                                    {l.lecture}
                                    <span style={{ color: '#999', fontSize: 12, marginLeft: 6 }}>
                                        ({l.totalReviews})
                                    </span>
                                </Option>
                            ))}
                        </Select>
                    </div>
                </Space>
            </Card>

            {/* Error */}
            {error && (
                <Alert
                    type="error"
                    message={error}
                    showIcon
                    action={
                        <Button size="small" type="primary" onClick={() => fetchReviews(1)}>
                            Thử lại
                        </Button>
                    }
                />
            )}

            {/* Table */}
            <Table
                rowKey="id"
                columns={columns}
                dataSource={reviews}
                loading={loading}
                onChange={handleTableChange}
                pagination={{
                    current: pagination.current,
                    pageSize: pagination.pageSize,
                    total: pagination.total,
                    showSizeChanger: false,
                    showTotal: (total) => `Tổng ${total.toLocaleString()} đánh giá`,
                }}
                scroll={{ x: 900 }}
                style={{ borderRadius: 8 }}
                rowStyle={(_, index) => ({
                    background: index % 2 === 0 ? '#fff' : '#fafafa',
                })}
                locale={{
                    emptyText: (
                        <Space direction="vertical" style={{ padding: '32px 0' }}>
                            <CommentOutlined style={{ fontSize: 40, color: '#d9d9d9' }} />
                            <Text type="secondary">Chưa có đánh giá nào</Text>
                        </Space>
                    ),
                }}
            />
        </Space>
    )
}

export default ReviewList
