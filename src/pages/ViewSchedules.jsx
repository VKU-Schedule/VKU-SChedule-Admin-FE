import { useState, useEffect } from 'react'
import { Card, Table, Input, Button, Space, Tag } from 'antd'
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons'
import { adminAPI } from '../services/api'

const { Search } = Input

const ViewSchedules = () => {
    const [schedules, setSchedules] = useState([])
    const [loading, setLoading] = useState(false)
    const [searchText, setSearchText] = useState('')

    const fetchSchedules = async (courseName = '') => {
        setLoading(true)
        try {
            const response = await adminAPI.getSchedules(courseName)
            setSchedules(response.data)
        } catch (error) {
            console.error('Error fetching schedules:', error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchSchedules()
    }, [])

    const handleSearch = (value) => {
        setSearchText(value)
        fetchSchedules(value)
    }

    const columns = [
        {
            title: 'Tên Môn Học',
            dataIndex: 'courseName',
            key: 'courseName',
            width: 200,
            fixed: 'left'
        },
        {
            title: 'Lớp',
            dataIndex: 'classNumber',
            key: 'classNumber',
            width: 80
        },
        {
            title: 'Ngôn Ngữ',
            dataIndex: 'language',
            key: 'language',
            width: 100,
            render: (text) => <Tag color={text === 'Tiếng Anh' ? 'blue' : 'green'}>{text}</Tag>
        },
        {
            title: 'Chuyên Ngành',
            dataIndex: 'major',
            key: 'major',
            width: 100
        },
        {
            title: 'Lớp Theo Học',
            dataIndex: 'classGroup',
            key: 'classGroup',
            width: 150
        },
        {
            title: 'Chủ Đề Phụ',
            dataIndex: 'subtopic',
            key: 'subtopic',
            width: 150
        },
        {
            title: 'Giảng Viên',
            dataIndex: 'instructor',
            key: 'instructor',
            width: 150
        },
        {
            title: 'Thứ',
            dataIndex: 'dayOfWeek',
            key: 'dayOfWeek',
            width: 100
        },
        {
            title: 'Tiết',
            dataIndex: 'periods',
            key: 'periods',
            width: 100
        },
        {
            title: 'Phòng',
            dataIndex: 'roomNumber',
            key: 'roomNumber',
            width: 100,
            render: (text, record) => `${record.location}.${text}`
        },
        {
            title: 'Tuần Học',
            dataIndex: 'weeks',
            key: 'weeks',
            width: 100
        },
        {
            title: 'Sỉ Số',
            dataIndex: 'capacity',
            key: 'capacity',
            width: 80
        }
    ]

    return (
        <div>
            <h1>Xem Lịch Thời Khóa Biểu</h1>

            <Card style={{ marginTop: 24 }}>
                <Space style={{ marginBottom: 16 }}>
                    <Search
                        placeholder="Tìm kiếm theo tên môn học"
                        allowClear
                        enterButton={<SearchOutlined />}
                        size="large"
                        onSearch={handleSearch}
                        style={{ width: 400 }}
                    />
                    <Button
                        icon={<ReloadOutlined />}
                        onClick={() => {
                            setSearchText('')
                            fetchSchedules()
                        }}
                        size="large"
                    >
                        Làm mới
                    </Button>
                </Space>

                <Table
                    columns={columns}
                    dataSource={schedules}
                    loading={loading}
                    rowKey="id"
                    scroll={{ x: 1500 }}
                    pagination={{
                        pageSize: 20,
                        showSizeChanger: true,
                        showTotal: (total) => `Tổng ${total} lịch học`
                    }}
                />
            </Card>
        </div>
    )
}

export default ViewSchedules
