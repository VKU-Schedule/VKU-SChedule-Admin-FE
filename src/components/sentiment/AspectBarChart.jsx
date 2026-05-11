import { Column } from '@ant-design/charts'
import { Card, Empty } from 'antd'

const ASPECT_LABELS = {
    ky_nang_giang_day: 'Kỹ năng giảng dạy',
    kinh_nghiem: 'Kinh nghiệm',
    hanh_vi: 'Hành vi',
    bai_tap: 'Bài tập',
    cham_diem: 'Chấm điểm',
    cung_cap_tai_lieu: 'Cung cấp tài liệu',
    kien_thuc: 'Kiến thức',
    chuong_trinh_hoc: 'Chương trình học',
    thiet_bi_day_hoc: 'Thiết bị dạy học',
    de_xuat: 'Đề xuất',
    noi_chung: 'Nói chung',
}

/**
 * AspectBarChart - Biểu đồ cột thống kê số lượng review theo 11 aspect
 *
 * @param {object} aspectDistribution - Dữ liệu từ API: { ky_nang_giang_day: 45, ... }
 */
const AspectBarChart = ({ aspectDistribution = {} }) => {
    const data = Object.entries(aspectDistribution)
        .map(([key, count]) => ({
            aspect: ASPECT_LABELS[key] ?? key,
            count: count ?? 0,
        }))
        .sort((a, b) => b.count - a.count) // Sắp xếp giảm dần

    const hasData = data.some((d) => d.count > 0)

    const config = {
        data,
        xField: 'aspect',
        yField: 'count',
        color: '#1677ff',
        label: {
            position: 'top',
            style: { fontSize: 11, fill: '#555' },
        },
        xAxis: {
            label: {
                autoRotate: true,
                style: { fontSize: 11 },
            },
        },
        yAxis: {
            title: { text: 'Số lượng đánh giá' },
        },
        tooltip: {
            formatter: (datum) => ({
                name: datum.aspect,
                value: `${datum.count} đánh giá`,
            }),
        },
        interactions: [{ type: 'element-active' }],
    }

    return (
        <Card
            title="Phân Bố Theo Khía Cạnh"
            style={{ borderRadius: 8, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}
        >
            {hasData ? (
                <Column {...config} height={320} />
            ) : (
                <Empty description="Chưa có dữ liệu" style={{ padding: '40px 0' }} />
            )}
        </Card>
    )
}

export default AspectBarChart
