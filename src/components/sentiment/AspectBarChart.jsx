import { Card, Typography } from 'antd'
import StackedSentimentBar from './StackedSentimentBar'
import { ASPECT_LABELS, CARD_STYLE, aspectKeyFromLabel, sentimentKeyFromLabel } from './constants'

/**
 * AspectBarChart - Số đánh giá theo 11 khía cạnh, mỗi thanh chia theo cảm xúc; nhiều nhất ở trên.
 *
 * @param {object} aspectSentiment - Từ API: { ky_nang_giang_day: {positive, negative, neutral}, ... }
 * @param {object} aspectDistribution - Từ API: { ky_nang_giang_day: 45, ... } (dùng khi thiếu aspectSentiment)
 * @param {function} onSelect - Gọi với (aspectKey, sentimentKey) khi bấm một đoạn
 */
const AspectBarChart = ({ aspectSentiment, aspectDistribution = {}, onSelect }) => {
    const rows = Object.keys(ASPECT_LABELS)
        .map((key) => {
            const counts = aspectSentiment?.[key] ?? { neutral: aspectDistribution[key] ?? 0 }
            return { label: ASPECT_LABELS[key], positive: 0, neutral: 0, negative: 0, ...counts }
        })
        .map((row) => ({ ...row, total: row.positive + row.neutral + row.negative }))
        .filter((row) => row.total > 0)
        .sort((a, b) => b.total - a.total)

    return (
        <Card
            title="Cảm xúc theo khía cạnh"
            extra={<Typography.Text type="secondary">Bấm vào thanh để lọc danh sách</Typography.Text>}
            style={CARD_STYLE}
        >
            <StackedSentimentBar
                rows={rows}
                onSelect={(label, sentimentLabel) =>
                    onSelect?.(aspectKeyFromLabel(label), sentimentKeyFromLabel(sentimentLabel))
                }
            />
        </Card>
    )
}

export default AspectBarChart
