import { useState, useEffect } from 'react'
import { Row, Col, Select, Space, Typography, Skeleton, Alert, Button } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import StatsCard from '../components/sentiment/StatsCard'
import SentimentPieChart from '../components/sentiment/SentimentPieChart'
import AspectBarChart from '../components/sentiment/AspectBarChart'
import InsightPanel from '../components/sentiment/InsightPanel'
import { getStats, getAllSubjects, getLecturesBySubject, getAllLectures } from '../services/reviewService'

const { Title } = Typography
const { Option } = Select

const SentimentDashboard = () => {
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [stats, setStats] = useState(null)

    // Filters
    const [subject, setSubject] = useState(null)
    const [lecture, setLecture] = useState(null)

    // Filter options from API
    const [subjects, setSubjects] = useState([])
    const [lectures, setLectures] = useState([])
    const [filtersLoading, setFiltersLoading] = useState(true)

    // Fetch danh sách môn học khi mount
    useEffect(() => {
        const fetchSubjects = async () => {
            try {
                const res = await getAllSubjects()
                setSubjects(res.data)
            } catch {
                // Không block UI nếu lỗi, giữ danh sách rỗng
            }
        }
        fetchSubjects()
    }, [])

    // Fetch giảng viên: nếu đã chọn môn → lấy theo môn, ngược lại lấy tất cả
    useEffect(() => {
        const fetchLectures = async () => {
            setFiltersLoading(true)
            try {
                const res = subject
                    ? await getLecturesBySubject(subject)
                    : await getAllLectures()
                setLectures(res.data)
            } catch {
                setLectures([])
            } finally {
                setFiltersLoading(false)
            }
        }
        fetchLectures()
    }, [subject])

    // Khi đổi môn học, reset giảng viên đang chọn nếu không còn trong danh sách mới
    const handleSubjectChange = (value) => {
        setSubject(value ?? null)
        setLecture(null)
    }

    // Fetch stats from API
    const fetchStats = async () => {
        setLoading(true)
        setError(null)

        try {
            const response = await getStats(subject, lecture)
            setStats(response.data)
        } catch (err) {
            if (err.response?.status === 503) {
                setError('Dịch vụ thống kê hiện không khả dụng. Vui lòng thử lại sau.')
            } else {
                setError('Không thể tải dữ liệu thống kê. Vui lòng kiểm tra kết nối và thử lại.')
            }
        } finally {
            setLoading(false)
        }
    }

    // Load stats on mount and when filters change
    useEffect(() => {
        fetchStats()
    }, [subject, lecture])

    // Calculate stats for cards
    const totalReviews = stats?.totalReviews ?? 0
    const positiveCount = stats?.sentimentDistribution?.positive?.count ?? 0
    const negativeCount = stats?.sentimentDistribution?.negative?.count ?? 0
    const positivePercentage = stats?.sentimentDistribution?.positive?.percentage ?? 0
    const negativePercentage = stats?.sentimentDistribution?.negative?.percentage ?? 0

    return (
        <div>
            <Space direction="vertical" size={24} style={{ width: '100%' }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Title level={2} style={{ margin: 0 }}>
                        Dashboard Phân Tích Cảm Xúc
                    </Title>
                    <Button
                        icon={<ReloadOutlined />}
                        onClick={fetchStats}
                        loading={loading}
                    >
                        Làm mới
                    </Button>
                </div>

                {/* Filter Bar */}
                <div
                    style={{
                        background: '#fafafa',
                        padding: '16px 20px',
                        borderRadius: 8,
                        border: '1px solid #e8e8e8',
                    }}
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
                                loading={subjects.length === 0 && filtersLoading}
                            >
                                {subjects.map((s) => (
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
                                loading={filtersLoading}
                            >
                                {lectures.map((l) => (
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
                </div>

                {/* Error Alert */}
                {error && (
                    <Alert
                        type="error"
                        message={error}
                        showIcon
                        action={
                            <Button size="small" type="primary" onClick={fetchStats}>
                                Thử lại
                            </Button>
                        }
                    />
                )}

                {/* Loading Skeleton */}
                {loading && (
                    <>
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={8}>
                                <Skeleton.Button active block style={{ height: 120 }} />
                            </Col>
                            <Col xs={24} sm={8}>
                                <Skeleton.Button active block style={{ height: 120 }} />
                            </Col>
                            <Col xs={24} sm={8}>
                                <Skeleton.Button active block style={{ height: 120 }} />
                            </Col>
                        </Row>
                        <Row gutter={[16, 16]}>
                            <Col xs={24} lg={12}>
                                <Skeleton.Button active block style={{ height: 360 }} />
                            </Col>
                            <Col xs={24} lg={12}>
                                <Skeleton.Button active block style={{ height: 360 }} />
                            </Col>
                        </Row>
                    </>
                )}

                {/* Stats Cards */}
                {!loading && stats && (
                    <>
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={8}>
                                <StatsCard
                                    title="Tổng Số Feedback"
                                    value={totalReviews}
                                    valueStyle={{ color: '#1677ff' }}
                                />
                            </Col>
                            <Col xs={24} sm={8}>
                                <StatsCard
                                    title="Feedback Tích Cực"
                                    value={positiveCount}
                                    percentage={positivePercentage}
                                    valueStyle={{ color: '#52c41a' }}
                                />
                            </Col>
                            <Col xs={24} sm={8}>
                                <StatsCard
                                    title="Feedback Tiêu Cực"
                                    value={negativeCount}
                                    percentage={negativePercentage}
                                    valueStyle={{ color: '#ff4d4f' }}
                                />
                            </Col>
                        </Row>

                        {/* Charts */}
                        <Row gutter={[16, 16]}>
                            <Col xs={24} lg={12}>
                                <SentimentPieChart sentimentDistribution={stats.sentimentDistribution} />
                            </Col>
                            <Col xs={24} lg={12}>
                                <AspectBarChart aspectDistribution={stats.aspectDistribution} />
                            </Col>
                        </Row>

                        {/* Insight Panel */}
                        <InsightPanel subject={subject} lecture={lecture} />
                    </>
                )}
            </Space>
        </div>
    )
}

export default SentimentDashboard
