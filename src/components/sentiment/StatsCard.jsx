import { Card, Statistic } from 'antd'

/**
 * StatsCard - Hiển thị một thống kê đơn lẻ với tiêu đề, giá trị và phần trăm tùy chọn
 *
 * @param {string} title - Tiêu đề thẻ thống kê
 * @param {number} value - Giá trị thống kê
 * @param {number|null} percentage - Phần trăm (tùy chọn)
 * @param {string} valueStyle - Style cho giá trị (tùy chọn)
 * @param {React.ReactNode} prefix - Icon hoặc nội dung trước giá trị (tùy chọn)
 */
const StatsCard = ({ title, value, percentage = null, valueStyle = {}, prefix = null }) => {
    return (
        <Card
            style={{ borderRadius: 8, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}
            styles={{ body: { padding: '20px 24px' } }}
        >
            <Statistic
                title={<span style={{ fontSize: 14, color: '#666' }}>{title}</span>}
                value={value ?? 0}
                prefix={prefix}
                valueStyle={{ fontSize: 28, fontWeight: 700, ...valueStyle }}
                suffix={
                    percentage != null ? (
                        <span style={{ fontSize: 14, fontWeight: 400, color: '#888', marginLeft: 4 }}>
                            ({percentage.toFixed(1)}%)
                        </span>
                    ) : null
                }
            />
        </Card>
    )
}

export default StatsCard
