import { useRef } from 'react'
import { Pie } from '@ant-design/charts'
import { Card, Empty } from 'antd'
import { CARD_STYLE, SENTIMENTS, SENTIMENT_COLOR_SCALE, SENTIMENT_CONFIG, sentimentKeyFromLabel } from './constants'

/**
 * SentimentPieChart - Biểu đồ vành khuyên phân bố cảm xúc; tổng số đánh giá ở giữa.
 *
 * @param {object} sentimentDistribution - Từ API: { positive: {count, percentage}, ... }
 * @param {function} onSelect - Gọi với key cảm xúc khi bấm vào một phần
 */
const SentimentPieChart = ({ sentimentDistribution = {}, onSelect }) => {
    const onSelectRef = useRef(onSelect)
    onSelectRef.current = onSelect

    const data = SENTIMENTS.map((key) => ({
        type: SENTIMENT_CONFIG[key].label,
        value: sentimentDistribution[key]?.count ?? 0,
        percentage: sentimentDistribution[key]?.percentage ?? 0,
    }))
    const total = data.reduce((sum, d) => sum + d.value, 0)

    const config = {
        data: data.filter((d) => d.value > 0),
        angleField: 'value',
        colorField: 'type',
        innerRadius: 0.62,
        radius: 0.9,
        scale: { color: SENTIMENT_COLOR_SCALE },
        style: { stroke: '#fff', lineWidth: 2, cursor: 'pointer' },
        label: {
            text: (d) => `${d.percentage.toFixed(1)}%`,
            position: 'outside',
            connector: true,
            style: { fontSize: 13, fontWeight: 600 },
        },
        legend: {
            color: { position: 'bottom', layout: { justifyContent: 'center' }, itemMarker: 'circle' },
        },
        tooltip: {
            title: 'type',
            items: [{ channel: 'y', name: 'Số đánh giá' }],
        },
        annotations: [
            {
                type: 'text',
                style: {
                    text: `${total.toLocaleString('vi-VN')}\nđánh giá`,
                    x: '50%',
                    y: '46%',
                    textAlign: 'center',
                    fontSize: 22,
                    fontWeight: 700,
                    fill: '#262626',
                    lineHeight: 26,
                },
            },
        ],
        onReady: ({ chart }) => {
            chart.on('element:click', (event) => {
                const key = sentimentKeyFromLabel(event.data?.data?.type)
                if (key) onSelectRef.current?.(key)
            })
        },
    }

    return (
        <Card title="Phân bố cảm xúc" style={CARD_STYLE}>
            {total > 0 ? (
                <Pie {...config} height={320} />
            ) : (
                <Empty description="Chưa có dữ liệu" style={{ padding: '60px 0' }} />
            )}
        </Card>
    )
}

export default SentimentPieChart
