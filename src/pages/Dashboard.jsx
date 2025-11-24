import { Card, Row, Col, Statistic } from 'antd'
import { BookOutlined, TableOutlined, UserOutlined } from '@ant-design/icons'

const Dashboard = () => {
    return (
        <div>
            <h1>Dashboard</h1>
            <Row gutter={16} style={{ marginTop: 24 }}>
                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Tổng Môn Học"
                            value={0}
                            prefix={<BookOutlined />}
                        />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Tổng Lịch Học"
                            value={0}
                            prefix={<TableOutlined />}
                        />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card>
                        <Statistic
                            title="Sinh Viên"
                            value={0}
                            prefix={<UserOutlined />}
                        />
                    </Card>
                </Col>
            </Row>
        </div>
    )
}

export default Dashboard
