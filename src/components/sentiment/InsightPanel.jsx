import { useState, useEffect } from 'react'
import { Card, Button, Alert, Tag, Typography, Space, Spin } from 'antd'
import { BulbOutlined, WarningOutlined, GlobalOutlined, BookOutlined, UserOutlined } from '@ant-design/icons'
import { getInsights } from '../../services/reviewService'

const { Paragraph, Text } = Typography

/**
 * InsightPanel - Panel hiển thị AI insights và cảnh báo
 *
 * @param {string|null} subject - Tên môn học đang lọc (tùy chọn)
 * @param {string|null} lecture - Tên giảng viên đang lọc (tùy chọn)
 */
const InsightPanel = ({ subject = null, lecture = null }) => {
    const [loading, setLoading] = useState(false)
    const [insights, setInsights] = useState(null)
    const [warnings, setWarnings] = useState([])
    const [error, setError] = useState(null)

    // Reset insight khi filter thay đổi
    useEffect(() => {
        setInsights(null)
        setWarnings([])
        setError(null)
    }, [subject, lecture])

    // Xác định context hiện tại để hiển thị và hướng dẫn người dùng
    const isFiltered = subject || lecture
    const contextLabel = (() => {
        if (subject && lecture) return `${subject} — ${lecture}`
        if (subject) return subject
        if (lecture) return lecture
        return null
    })()

    const insightTitle = isFiltered ? 'Nhận xét chi tiết' : 'Nhận xét tổng quan'

    const placeholderText = isFiltered
        ? `Nhấn "Tạo Insight" để nhận phân tích chi tiết về ${contextLabel}.`
        : 'Nhấn "Tạo Insight" để nhận phân tích tổng quan toàn bộ dữ liệu đánh giá.'

    const handleGenerateInsight = async () => {
        setLoading(true)
        setError(null)
        setInsights(null)
        setWarnings([])

        try {
            const response = await getInsights(subject, lecture)
            setInsights(response.data.insights)
            setWarnings(response.data.warnings ?? [])
        } catch (err) {
            if (err.response?.status === 503) {
                setError('Dịch vụ phân tích hiện không khả dụng. Vui lòng thử lại sau.')
            } else {
                setError('Không thể tạo insight. Vui lòng thử lại.')
            }
        } finally {
            setLoading(false)
        }
    }

    return (
        <Card
            title={
                <Space>
                    <BulbOutlined style={{ color: '#faad14' }} />
                    <span>Phân Tích AI</span>
                    {isFiltered ? (
                        <Tag
                            icon={subject && lecture ? <BookOutlined /> : subject ? <BookOutlined /> : <UserOutlined />}
                            color="blue"
                            style={{ marginLeft: 4 }}
                        >
                            {contextLabel}
                        </Tag>
                    ) : (
                        <Tag icon={<GlobalOutlined />} color="default" style={{ marginLeft: 4 }}>
                            Tổng quan
                        </Tag>
                    )}
                </Space>
            }
            style={{ borderRadius: 8, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}
            extra={
                <Button
                    type="primary"
                    icon={<BulbOutlined />}
                    onClick={handleGenerateInsight}
                    loading={loading}
                >
                    Tạo Insight
                </Button>
            }
        >
            {loading && (
                <div style={{ textAlign: 'center', padding: '32px 0' }}>
                    <Spin tip="Đang phân tích dữ liệu..." />
                </div>
            )}

            {!loading && error && (
                <Alert
                    type="error"
                    message={error}
                    showIcon
                    style={{ marginBottom: 12 }}
                />
            )}

            {!loading && insights && (
                <Space direction="vertical" style={{ width: '100%' }} size={12}>
                    <div
                        style={{
                            background: isFiltered ? '#e6f4ff' : '#f6ffed',
                            border: `1px solid ${isFiltered ? '#91caff' : '#b7eb8f'}`,
                            borderRadius: 6,
                            padding: '12px 16px',
                        }}
                    >
                        <Text
                            strong
                            style={{
                                display: 'block',
                                marginBottom: 6,
                                color: isFiltered ? '#0958d9' : '#389e0d',
                            }}
                        >
                            {insightTitle}
                        </Text>
                        <Paragraph style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{insights}</Paragraph>
                    </div>

                    {warnings.length > 0 && (
                        <Space direction="vertical" style={{ width: '100%' }} size={8}>
                            <Text strong style={{ color: '#d46b08' }}>
                                <WarningOutlined style={{ marginRight: 6 }} />
                                Cảnh báo ({warnings.length})
                            </Text>
                            {warnings.map((warning, index) => (
                                <Alert
                                    key={index}
                                    type="warning"
                                    message={warning}
                                    showIcon
                                />
                            ))}
                        </Space>
                    )}
                </Space>
            )}

            {!loading && !insights && !error && (
                <div style={{ textAlign: 'center', padding: '24px 0', color: '#999' }}>
                    {placeholderText}
                </div>
            )}
        </Card>
    )
}

export default InsightPanel
