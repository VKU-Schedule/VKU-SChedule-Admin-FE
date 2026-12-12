import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Row, Col, Select, Space, Typography, Skeleton, Alert, Button } from 'antd'
import {
    ClearOutlined,
    FrownOutlined,
    MehOutlined,
    MessageOutlined,
    ReloadOutlined,
    SmileOutlined,
} from '@ant-design/icons'
import StatsCard from '../components/sentiment/StatsCard'
import SentimentPieChart from '../components/sentiment/SentimentPieChart'
import AspectBarChart from '../components/sentiment/AspectBarChart'
import RankingChart from '../components/sentiment/RankingChart'
import ReviewTable from '../components/sentiment/ReviewTable'
import InsightPanel from '../components/sentiment/InsightPanel'
import { SENTIMENT_CONFIG, normalizeText } from '../components/sentiment/constants'
import { getLectures, getStats, getSubjects } from '../services/reviewService'

const { Title, Text } = Typography

const SENTIMENT_ICONS = { positive: <SmileOutlined />, neutral: <MehOutlined />, negative: <FrownOutlined /> }

// Bộ lọc nằm trên URL (?subject=&lecture=&sentiment=&aspect=) để F5 / chia sẻ link không mất
const FILTER_KEYS = ['subject', 'lecture', 'sentiment', 'aspect']

const toOptions = (rows, key) =>
    (rows ?? [])
        .filter((row) => row[key])
        .map((row) => ({ value: row[key], label: row[key], count: row.totalReviews }))

const renderOption = (option) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{option.data.label}</span>
        <Text type="secondary">{option.data.count}</Text>
    </div>
)

const filterOption = (input, option) => normalizeText(option?.label).includes(normalizeText(input))

const scrollToList = () =>
    document.getElementById('review-list')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

const SentimentDashboard = () => {
    const [searchParams, setSearchParams] = useSearchParams()
    const filters = Object.fromEntries(FILTER_KEYS.map((key) => [key, searchParams.get(key) || null]))
    const { subject, lecture, sentiment, aspect } = filters

    const setFilters = useCallback(
        (changes) => {
            setSearchParams(
                (prev) => {
                    const next = new URLSearchParams(prev)
                    Object.entries(changes).forEach(([key, value]) => {
                        if (value) next.set(key, value)
                        else next.delete(key)
                    })
                    return next
                },
                { replace: true }
            )
        },
        [setSearchParams]
    )

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [stats, setStats] = useState(null)
    const [reloadKey, setReloadKey] = useState(0)
    const [subjectOptions, setSubjectOptions] = useState([])
    const [lectureOptions, setLectureOptions] = useState([])
    const [optionsLoading, setOptionsLoading] = useState({ subject: false, lecture: false })

    // Danh sách môn thu hẹp theo GV đang chọn, và ngược lại
    useEffect(() => {
        let cancelled = false
        setOptionsLoading((s) => ({ ...s, subject: true }))
        getSubjects(lecture)
            .then((res) => !cancelled && setSubjectOptions(toOptions(res.data, 'subject')))
            .catch(() => !cancelled && setSubjectOptions([]))
            .finally(() => !cancelled && setOptionsLoading((s) => ({ ...s, subject: false })))
        return () => {
            cancelled = true
        }
    }, [lecture, reloadKey])

    useEffect(() => {
        let cancelled = false
        setOptionsLoading((s) => ({ ...s, lecture: true }))
        getLectures(subject)
            .then((res) => !cancelled && setLectureOptions(toOptions(res.data, 'lecture')))
            .catch(() => !cancelled && setLectureOptions([]))
            .finally(() => !cancelled && setOptionsLoading((s) => ({ ...s, lecture: false })))
        return () => {
            cancelled = true
        }
    }, [subject, reloadKey])

    useEffect(() => {
        let cancelled = false
        setLoading(true)
        setError(null)
        getStats(subject, lecture)
            .then((res) => !cancelled && setStats(res.data))
            .catch((err) => {
                if (cancelled) return
                setError(
                    err.response?.status === 503
                        ? 'Dịch vụ thống kê hiện không khả dụng. Vui lòng thử lại sau.'
                        : 'Không thể tải dữ liệu thống kê. Vui lòng kiểm tra kết nối và thử lại.'
                )
            })
            .finally(() => !cancelled && setLoading(false))
        return () => {
            cancelled = true
        }
    }, [subject, lecture, reloadKey])

    const reload = () => setReloadKey((k) => k + 1)

    const selectSentiment = (key) => {
        setFilters({ sentiment: sentiment === key ? null : key })
        scrollToList()
    }

    const totalReviews = stats?.totalReviews ?? 0
    const distribution = stats?.sentimentDistribution ?? {}
    const hasFilter = FILTER_KEYS.some((key) => filters[key])

    return (
        <Space direction="vertical" size={20} style={{ width: '100%' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                <div>
                    <Title level={2} style={{ margin: 0 }}>
                        Dashboard Phân Tích Cảm Xúc
                    </Title>
                    <Text type="secondary">Phản hồi của sinh viên về môn học và giảng viên</Text>
                </div>
                <Button icon={<ReloadOutlined />} onClick={reload} loading={loading}>
                    Làm mới
                </Button>
            </div>

            {/* Filter Bar */}
            <div
                style={{
                    background: '#fff',
                    padding: '16px 20px',
                    borderRadius: 8,
                    border: '1px solid #f0f0f0',
                }}
            >
                <Space size={16} wrap align="end">
                    <div>
                        <label style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Môn học</label>
                        <Select
                            placeholder={`Tất cả môn học (${subjectOptions.length})`}
                            style={{ width: 320 }}
                            allowClear
                            showSearch
                            loading={optionsLoading.subject}
                            value={subject}
                            onChange={(value) => setFilters({ subject: value ?? null })}
                            options={subjectOptions}
                            optionRender={renderOption}
                            filterOption={filterOption}
                            notFoundContent="Không có môn học nào"
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Giảng viên</label>
                        <Select
                            placeholder={`Tất cả giảng viên (${lectureOptions.length})`}
                            style={{ width: 280 }}
                            allowClear
                            showSearch
                            loading={optionsLoading.lecture}
                            value={lecture}
                            onChange={(value) => setFilters({ lecture: value ?? null })}
                            options={lectureOptions}
                            optionRender={renderOption}
                            filterOption={filterOption}
                            notFoundContent="Không có giảng viên nào"
                        />
                    </div>
                    {hasFilter && (
                        <Button
                            icon={<ClearOutlined />}
                            onClick={() => setFilters(Object.fromEntries(FILTER_KEYS.map((k) => [k, null])))}
                        >
                            Xoá bộ lọc
                        </Button>
                    )}
                </Space>
            </div>

            {error && (
                <Alert
                    type="error"
                    message={error}
                    showIcon
                    action={
                        <Button size="small" type="primary" onClick={reload}>
                            Thử lại
                        </Button>
                    }
                />
            )}

            {loading && !stats && (
                <>
                    <Row gutter={[16, 16]}>
                        {[0, 1, 2, 3].map((i) => (
                            <Col key={i} xs={24} sm={12} xl={6}>
                                <Skeleton.Button active block style={{ height: 120 }} />
                            </Col>
                        ))}
                    </Row>
                    <Row gutter={[16, 16]}>
                        <Col xs={24} lg={10}>
                            <Skeleton.Button active block style={{ height: 400 }} />
                        </Col>
                        <Col xs={24} lg={14}>
                            <Skeleton.Button active block style={{ height: 400 }} />
                        </Col>
                    </Row>
                </>
            )}

            {stats && (
                <div style={{ opacity: loading ? 0.6 : 1, transition: 'opacity .2s' }}>
                    <Space direction="vertical" size={16} style={{ width: '100%' }}>
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12} xl={6}>
                                <StatsCard
                                    title="Tổng số đánh giá"
                                    value={totalReviews}
                                    color="#1677ff"
                                    prefix={<MessageOutlined />}
                                />
                            </Col>
                            {['positive', 'neutral', 'negative'].map((key) => (
                                <Col key={key} xs={24} sm={12} xl={6}>
                                    <StatsCard
                                        title={`Đánh giá ${SENTIMENT_CONFIG[key].label.toLowerCase()}`}
                                        value={distribution[key]?.count ?? 0}
                                        percentage={distribution[key]?.percentage ?? 0}
                                        color={SENTIMENT_CONFIG[key].color}
                                        prefix={SENTIMENT_ICONS[key]}
                                        active={sentiment === key}
                                        onClick={() => selectSentiment(key)}
                                    />
                                </Col>
                            ))}
                        </Row>

                        <Row gutter={[16, 16]}>
                            <Col xs={24} lg={10}>
                                <SentimentPieChart sentimentDistribution={distribution} onSelect={selectSentiment} />
                            </Col>
                            <Col xs={24} lg={14}>
                                <AspectBarChart
                                    aspectSentiment={stats.aspectSentiment}
                                    aspectDistribution={stats.aspectDistribution}
                                    onSelect={(aspectKey, sentimentKey) => {
                                        setFilters({ aspect: aspectKey, sentiment: sentimentKey })
                                        scrollToList()
                                    }}
                                />
                            </Col>
                        </Row>

                        {stats.ranking?.items?.length > 0 && (
                            <RankingChart
                                ranking={stats.ranking}
                                onSelect={(by, name) => setFilters({ [by]: name })}
                            />
                        )}
                    </Space>
                </div>
            )}

            <ReviewTable
                subject={subject}
                lecture={lecture}
                sentiment={sentiment}
                aspect={aspect}
                onSentimentChange={(value) => setFilters({ sentiment: value })}
                onAspectChange={(value) => setFilters({ aspect: value })}
            />

            <InsightPanel subject={subject} lecture={lecture} />
        </Space>
    )
}

export default SentimentDashboard
