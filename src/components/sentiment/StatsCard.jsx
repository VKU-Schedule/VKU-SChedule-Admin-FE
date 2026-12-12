import { Card, Progress, Statistic } from 'antd'
import { CARD_STYLE } from './constants'

/**
 * StatsCard - Một số liệu: tiêu đề, giá trị, phần trăm (kèm thanh tỉ lệ) tùy chọn.
 *
 * @param {string} title - Tiêu đề thẻ
 * @param {number} value - Giá trị
 * @param {number|null} percentage - Phần trăm trên tổng (tùy chọn)
 * @param {string} color - Màu của giá trị và thanh tỉ lệ
 * @param {React.ReactNode} prefix - Icon trước giá trị (tùy chọn)
 * @param {function} onClick - Bấm thẻ (tùy chọn)
 * @param {boolean} active - Thẻ đang được chọn làm bộ lọc
 */
const StatsCard = ({ title, value, percentage = null, color = '#1677ff', prefix = null, onClick, active = false }) => (
    <Card
        hoverable={!!onClick}
        onClick={onClick}
        style={{ ...CARD_STYLE, borderTop: `3px solid ${color}`, outline: active ? `2px solid ${color}` : 'none' }}
        styles={{ body: { padding: '18px 22px' } }}
    >
        <Statistic
            title={<span style={{ fontSize: 14, color: '#595959' }}>{title}</span>}
            value={value ?? 0}
            prefix={prefix}
            groupSeparator="."
            valueStyle={{ fontSize: 28, fontWeight: 700, color }}
            suffix={
                percentage != null ? (
                    <span style={{ fontSize: 14, fontWeight: 500, color: '#8c8c8c', marginLeft: 4 }}>
                        {percentage.toFixed(1)}%
                    </span>
                ) : null
            }
        />
        <Progress
            percent={percentage ?? 100}
            showInfo={false}
            strokeColor={color}
            size="small"
            style={{ margin: '8px 0 0', visibility: percentage == null ? 'hidden' : 'visible' }}
        />
    </Card>
)

export default StatsCard
