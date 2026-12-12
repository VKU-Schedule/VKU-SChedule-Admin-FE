import { useEffect, useState } from 'react'
import { Alert, Button, Card, Input, Select, Space, Table, Tag, Tooltip, Typography } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import { getReviews } from '../../services/reviewService'
import { getErrorMessage } from '../../services/httpClient'
import { ASPECT_LABELS, CARD_STYLE, SENTIMENTS, SENTIMENT_CONFIG, aspectLabel, sentimentLabel } from './constants'

dayjs.extend(utc)

const { Paragraph, Text } = Typography

const PAGE_SIZES = ['20', '50', '100']
const SEARCH_DEBOUNCE_MS = 400

const SENTIMENT_OPTIONS = SENTIMENTS.map((key) => ({ value: key, label: SENTIMENT_CONFIG[key].label }))
const ASPECT_OPTIONS = Object.entries(ASPECT_LABELS).map(([value, label]) => ({ value, label }))

// createdAt của Review Service là giờ UTC không kèm timezone
const formatTime = (value) => (value ? dayjs.utc(value).local().format('DD/MM/YYYY HH:mm') : '—')

const SentimentTag = ({ sentiment }) => (
    <Tag color={SENTIMENT_CONFIG[sentiment]?.tag} style={{ marginInlineEnd: 0 }}>
        {sentimentLabel(sentiment)}
    </Tag>
)

const AspectTags = ({ review }) => {
    const extra = (review.aspects ?? []).filter((a) => a?.aspect && a.aspect !== review.aspect)
    return (
        <Space size={[4, 4]} wrap>
            <Tag color="blue" style={{ marginInlineEnd: 0 }}>{aspectLabel(review.aspect)}</Tag>
            {extra.length > 0 && (
                <Tooltip
                    title={extra.map((a) => `${aspectLabel(a.aspect)}: ${sentimentLabel(a.polarity)}`).join(' · ')}
                >
                    <Tag style={{ marginInlineEnd: 0 }}>+{extra.length}</Tag>
                </Tooltip>
            )}
        </Space>
    )
}

const columns = [
    { title: 'Thời gian', dataIndex: 'createdAt', key: 'createdAt', width: 140, render: formatTime },
    {
        title: 'Môn học / Giảng viên',
        key: 'course',
        width: 260,
        render: (_, r) => (
            <Space direction="vertical" size={0}>
                <Text strong>{r.Subject || '—'}</Text>
                <Text type="secondary" style={{ fontSize: 12 }}>{r.Lecture || '—'}</Text>
            </Space>
        ),
    },
    {
        title: 'Nội dung',
        dataIndex: 'text',
        key: 'text',
        render: (text) => (
            <Paragraph style={{ margin: 0 }} ellipsis={{ rows: 2, expandable: true, symbol: 'Xem thêm' }}>
                {text}
            </Paragraph>
        ),
    },
    {
        title: 'Cảm xúc',
        dataIndex: 'sentiment',
        key: 'sentiment',
        width: 110,
        render: (sentiment) => <SentimentTag sentiment={sentiment} />,
    },
    { title: 'Khía cạnh', key: 'aspect', width: 190, render: (_, r) => <AspectTags review={r} /> },
]

/**
 * ReviewTable - Toàn bộ đánh giá theo bộ lọc môn/GV của trang, phân trang phía server.
 * `sentiment` / `aspect` do trang giữ (để bấm biểu đồ là lọc được bảng).
 */
const ReviewTable = ({ subject, lecture, sentiment, aspect, onSentimentChange, onAspectChange }) => {
    const [search, setSearch] = useState('')
    const [query, setQuery] = useState('')
    const [page, setPage] = useState(1)
    const [size, setSize] = useState(20)
    const [data, setData] = useState({ reviews: [], total: 0 })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        const timer = setTimeout(() => setQuery(search), SEARCH_DEBOUNCE_MS)
        return () => clearTimeout(timer)
    }, [search])

    // Bộ lọc đổi → về trang 1
    useEffect(() => {
        setPage(1)
    }, [subject, lecture, sentiment, aspect, query, size])

    useEffect(() => {
        let cancelled = false
        setLoading(true)
        setError(null)
        getReviews({ subject, lecture, sentiment, aspect, q: query, page, size })
            .then((response) => {
                if (cancelled) return
                setData({ reviews: response.data.reviews ?? [], total: response.data.pagination?.total ?? 0 })
            })
            .catch((err) => {
                if (!cancelled) setError(getErrorMessage(err, 'Không thể tải danh sách đánh giá'))
            })
            .finally(() => {
                if (!cancelled) setLoading(false)
            })
        return () => {
            cancelled = true
        }
    }, [subject, lecture, sentiment, aspect, query, page, size, reloadKey])

    const hasLocalFilter = sentiment || aspect || search
    // Review nhập sẵn (không qua form) không có createdAt: ẩn cột Thời gian nếu cả trang đều trống
    const shownColumns = data.reviews.some((r) => r.createdAt)
        ? columns
        : columns.filter((c) => c.key !== 'createdAt')

    return (
        <Card
            id="review-list"
            title={
                <Space>
                    <span>Danh sách đánh giá</span>
                    <Text type="secondary" style={{ fontWeight: 400 }}>
                        ({data.total.toLocaleString('vi-VN')})
                    </Text>
                </Space>
            }
            extra={
                <Button icon={<ReloadOutlined />} onClick={() => setReloadKey((k) => k + 1)} loading={loading}>
                    Tải lại
                </Button>
            }
            style={CARD_STYLE}
        >
            <Space wrap size={12} style={{ marginBottom: 16 }}>
                <Input.Search
                    placeholder="Tìm trong nội dung đánh giá"
                    allowClear
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onSearch={(value) => setQuery(value)}
                    style={{ width: 300 }}
                />
                <Select
                    placeholder="Tất cả cảm xúc"
                    allowClear
                    value={sentiment}
                    onChange={(value) => onSentimentChange(value ?? null)}
                    options={SENTIMENT_OPTIONS}
                    style={{ width: 160 }}
                />
                <Select
                    placeholder="Tất cả khía cạnh"
                    allowClear
                    value={aspect}
                    onChange={(value) => onAspectChange(value ?? null)}
                    options={ASPECT_OPTIONS}
                    style={{ width: 200 }}
                />
                {hasLocalFilter && (
                    <Button
                        type="link"
                        onClick={() => {
                            setSearch('')
                            setQuery('')
                            onSentimentChange(null)
                            onAspectChange(null)
                        }}
                    >
                        Bỏ lọc bảng
                    </Button>
                )}
            </Space>

            {error && <Alert type="error" message={error} showIcon style={{ marginBottom: 16 }} />}

            <Table
                rowKey="id"
                size="middle"
                columns={shownColumns}
                dataSource={data.reviews}
                loading={loading}
                locale={{ emptyText: 'Không có đánh giá nào khớp bộ lọc' }}
                pagination={{
                    current: page,
                    pageSize: size,
                    total: data.total,
                    showSizeChanger: true,
                    pageSizeOptions: PAGE_SIZES,
                    showTotal: (total, [from, to]) => `${from}–${to} / ${total} đánh giá`,
                    onChange: (nextPage, nextSize) => {
                        if (nextSize !== size) setSize(nextSize)
                        else setPage(nextPage)
                    },
                }}
                scroll={{ x: 900 }}
            />
        </Card>
    )
}

export default ReviewTable
