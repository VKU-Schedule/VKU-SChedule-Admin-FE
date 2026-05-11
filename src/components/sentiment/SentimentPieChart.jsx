import { Pie } from '@ant-design/charts'
import { Card, Empty } from 'antd'

const SENTIMENT_CONFIG = {
    positive: { label: 'Tích cực', color: '#52c41a' },
    negative: { label: 'Tiêu cực', color: '#ff4d4f' },
    neutral: { label: 'Trung lập', color: '#8c8c8c' },
}

/**
 * SentimentPieChart - Biểu đồ tròn phân bố sentiment
 *
 * @param {object} sentimentDistribution - Dữ liệu từ API: { positive: {count, percentage}, ... }
 */
const SentimentPieChart = ({ sentimentDistribution = {} }) => {
    const data = Object.entries(sentimentDistribution).map(([key, val]) => ({
        type: SENTIMENT_CONFIG[key]?.label ?? key,
        value: val?.count ?? 0,
        color: SENTIMENT_CONFIG[key]?.color ?? '#ccc',
    }))

    const hasData = data.some((d) => d.value > 0)

    const config = {
        data,
        angleField: 'value',
        colorField: 'type',
        color: data.map((d) => d.color),
        radius: 0.8,
        label: {
            type: 'outer',
            content: ({ type, value, percent }) =>
                `${type}\n${value} (${(percent * 100).toFixed(1)}%)`,
            style: { fontSize: 12 },
        },
        legend: {
            position: 'bottom',
        },
        tooltip: {
            formatter: (datum) => ({
                name: datum.type,
                value: `${datum.value} đánh giá`,
            }),
        },
        interactions: [{ type: 'element-active' }],
    }

    return (
        <Card
            title="Phân Bố Cảm Xúc"
            style={{ borderRadius: 8, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}
        >
            {hasData ? (
                <Pie {...config} height={300} />
            ) : (
                <Empty description="Chưa có dữ liệu" style={{ padding: '40px 0' }} />
            )}
        </Card>
    )
}

export default SentimentPieChart
