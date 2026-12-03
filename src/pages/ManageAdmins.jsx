import { useState, useEffect } from 'react'
import { Card, Table, Button, Modal, Form, Input, Space, message, Tag, Popconfirm } from 'antd'
import { PlusOutlined, DeleteOutlined, StopOutlined, CheckOutlined } from '@ant-design/icons'
import { adminAPI } from '../services/api'
import { getErrorMessage } from '../services/httpClient'

const ManageAdmins = () => {
    const [admins, setAdmins] = useState([])
    const [loading, setLoading] = useState(false)
    const [modalVisible, setModalVisible] = useState(false)
    const [form] = Form.useForm()

    useEffect(() => {
        fetchAdmins()
    }, [])

    const fetchAdmins = async () => {
        setLoading(true)
        try {
            const response = await adminAPI.getAdmins()
            setAdmins(response.data)
        } catch (error) {
            message.error('Không thể tải danh sách admin')
        } finally {
            setLoading(false)
        }
    }

    const handleCreate = async (values) => {
        try {
            await adminAPI.createAdmin(values)
            message.success('Tạo admin thành công!')
            setModalVisible(false)
            form.resetFields()
            fetchAdmins()
        } catch (error) {
            message.error(getErrorMessage(error, 'Tạo admin thất bại!'))
        }
    }

    const handleToggleActive = async (id) => {
        try {
            await adminAPI.toggleActive(id)
            message.success('Cập nhật trạng thái thành công!')
            fetchAdmins()
        } catch (error) {
            message.error('Cập nhật thất bại!')
        }
    }

    const handleDelete = async (id) => {
        try {
            await adminAPI.deleteAdmin(id)
            message.success('Xóa admin thành công!')
            fetchAdmins()
        } catch (error) {
            message.error('Xóa thất bại!')
        }
    }

    const columns = [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
            width: 80
        },
        {
            title: 'Tên đăng nhập',
            dataIndex: 'username',
            key: 'username'
        },
        {
            title: 'Họ tên',
            dataIndex: 'fullName',
            key: 'fullName'
        },
        {
            title: 'Email',
            dataIndex: 'email',
            key: 'email'
        },
        {
            title: 'Trạng thái',
            dataIndex: 'isActive',
            key: 'isActive',
            render: (isActive) => (
                <Tag color={isActive ? 'green' : 'red'}>
                    {isActive ? 'Hoạt động' : 'Vô hiệu hóa'}
                </Tag>
            )
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <Space>
                    <Button
                        size="small"
                        icon={record.isActive ? <StopOutlined /> : <CheckOutlined />}
                        onClick={() => handleToggleActive(record.id)}
                    >
                        {record.isActive ? 'Vô hiệu hóa' : 'Kích hoạt'}
                    </Button>
                    <Popconfirm
                        title="Bạn có chắc muốn xóa admin này?"
                        onConfirm={() => handleDelete(record.id)}
                        okText="Có"
                        cancelText="Không"
                    >
                        <Button size="small" danger icon={<DeleteOutlined />}>
                            Xóa
                        </Button>
                    </Popconfirm>
                </Space>
            )
        }
    ]

    return (
        <div>
            <h1>Quản Lý Admin</h1>
            <Card style={{ marginTop: 24 }}>
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => setModalVisible(true)}
                    style={{ marginBottom: 16 }}
                >
                    Thêm Admin
                </Button>

                <Table
                    columns={columns}
                    dataSource={admins}
                    loading={loading}
                    rowKey="id"
                />
            </Card>

            <Modal
                title="Tạo Admin Mới"
                open={modalVisible}
                onCancel={() => {
                    setModalVisible(false)
                    form.resetFields()
                }}
                footer={null}
            >
                <Form form={form} onFinish={handleCreate} layout="vertical">
                    <Form.Item
                        name="username"
                        label="Tên đăng nhập"
                        rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập!' }]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item
                        name="password"
                        label="Mật khẩu"
                        rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
                    >
                        <Input.Password />
                    </Form.Item>
                    <Form.Item
                        name="fullName"
                        label="Họ tên"
                        rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item
                        name="email"
                        label="Email"
                        rules={[{ type: 'email', message: 'Email không hợp lệ!' }]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item>
                        <Space>
                            <Button type="primary" htmlType="submit">
                                Tạo
                            </Button>
                            <Button onClick={() => {
                                setModalVisible(false)
                                form.resetFields()
                            }}>
                                Hủy
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    )
}

export default ManageAdmins
