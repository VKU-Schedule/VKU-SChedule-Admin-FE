import { useRef } from 'react'
import { Bar } from '@ant-design/charts'
import { Empty } from 'antd'
import { SENTIMENTS, SENTIMENT_COLOR_SCALE, SENTIMENT_CONFIG } from './constants'

/**
 * Thanh ngang xếp chồng theo cảm xúc (tích cực / trung lập / tiêu cực) cho từng hạng mục.
 *
 * @param {Array} rows - [{ label, positive, neutral, negative }], đã sắp xếp theo thứ tự muốn hiện (trên → dưới)
 * @param {function} onSelect - Gọi với (label, sentimentLabel) khi bấm một đoạn
 */
const StackedSentimentBar = ({ rows, onSelect, rowHeight = 34, labelWidth = 150 }) => {
    const onSelectRef = useRef(onSelect)
    onSelectRef.current = onSelect

    const data = rows.flatMap((row) =>
        SENTIMENTS.map((key) => ({
            label: row.label,
            sentiment: SENTIMENT_CONFIG[key].label,
            count: row[key] ?? 0,
            total: SENTIMENTS.reduce((sum, s) => sum + (row[s] ?? 0), 0),
        }))
    )

    if (!rows.some((row) => SENTIMENTS.some((s) => row[s] > 0))) {
        return <Empty description="Chưa có dữ liệu" style={{ padding: '60px 0' }} />
    }

    const config = {
        data,
        xField: 'label',
        yField: 'count',
        colorField: 'sentiment',
        stack: true,
        scale: {
            x: { domain: rows.map((row) => row.label), paddingInner: 0.3 },
            color: SENTIMENT_COLOR_SCALE,
        },
        style: { cursor: onSelect ? 'pointer' : 'default', maxWidth: 22 },
        axis: {
            x: { title: false, size: labelWidth, labelFontSize: 13, labelFill: '#262626', tick: false },
            y: { title: 'Số đánh giá', grid: true, gridLineDash: [3, 3], labelFormatter: (v) => (Number.isInteger(v) ? v : '') },
        },
        label: {
            text: (d) => (d.count > 0 && d.count / d.total >= 0.12 ? d.count : ''),
            position: 'inside',
            style: { fill: '#fff', fontSize: 11, fontWeight: 600 },
        },
        legend: {
            color: { position: 'top', layout: { justifyContent: 'flex-end' }, itemMarker: 'circle' },
        },
        tooltip: {
            title: (d) => `${d.label} — ${d.total} đánh giá`,
            items: [{ channel: 'y', name: 'Số đánh giá' }],
        },
        onReady: ({ chart }) => {
            chart.on('element:click', (event) => {
                const datum = event.data?.data
                if (datum) onSelectRef.current?.(datum.label, datum.sentiment)
            })
        },
    }

    return <Bar {...config} height={Math.max(220, rows.length * rowHeight + 80)} />
}

export default StackedSentimentBar
