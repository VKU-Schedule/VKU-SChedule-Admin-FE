import { useState, useEffect } from 'react'
import { Card, Row, Col, Statistic, Spin } from 'antd'
import { BookOutlined, TableOutlined, UserOutlined } from '@ant-design/icons'
import { adminAPI } from '../services/api'

const Dashboard = () => {
    const [statistics, setStatistics] = useState({
        totalCourses: 0,
        totalSchedules: 0,
        totalStudents: 0
    })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchStatistics()
    }, [])

    const fetchStatistics = async () => {
        setLoading(true)
        try {
            const response = await adminAPI.getStatistics()
            setStatistics(response.data)
        } catch (error) {
            console.error('Error fetching statistics:', error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div>
            <h1>Dashboard</h1>
            <Spin spinning={loading}>
                <Row gutter={16} style={{ marginTop: 24 }}>
                    <Col span={8}>
                        <Card>
                            <Statistic
                                title="Tổng Môn Học"
                                value={statistics.totalCourses}
                                prefix={<BookOutlined />}
                            />
                        </Card>
                    </Col>
                    <Col span={8}>
                        <Card>
                            <Statistic
                                title="Tổng Lịch Học"
                                value={statistics.totalSchedules}
                                prefix={<TableOutlined />}
                            />
                        </Card>
                    </Col>
                    <Col span={8}>
                        <Card>
                            <Statistic
                                title="Sinh Viên"
                                value={statistics.totalStudents}
                                prefix={<UserOutlined />}
                            />
                        </Card>
                    </Col>
                </Row>
            </Spin>
        </div>
    )
}

export default Dashboard
