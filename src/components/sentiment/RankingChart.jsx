import { Card, Typography } from 'antd'
import StackedSentimentBar from './StackedSentimentBar'
import { CARD_STYLE } from './constants'

/**
 * RankingChart - Top giảng viên (hoặc môn học khi đã lọc giảng viên) theo số đánh giá, chia theo cảm xúc.
 *
 * @param {object} ranking - Từ API: { by: 'lecture' | 'subject', items: [{lecture|subject, total, positive, ...}] }
 * @param {function} onSelect - Gọi với tên giảng viên / môn khi bấm một thanh
 */
const RankingChart = ({ ranking, onSelect }) => {
    if (!ranking) return null
    const by = ranking.by === 'subject' ? 'subject' : 'lecture'
    const rows = (ranking.items ?? []).map((item) => ({ ...item, label: item[by] }))
    const title = by === 'subject' ? 'Môn học có nhiều đánh giá nhất' : 'Giảng viên có nhiều đánh giá nhất'

    return (
        <Card
            title={title}
            extra={
                <Typography.Text type="secondary">
                    Top {rows.length} · bấm để lọc theo {by === 'subject' ? 'môn' : 'giảng viên'}
                </Typography.Text>
            }
            style={CARD_STYLE}
        >
            <StackedSentimentBar rows={rows} labelWidth={200} onSelect={(label) => onSelect?.(by, label)} />
        </Card>
    )
}

export default RankingChart
