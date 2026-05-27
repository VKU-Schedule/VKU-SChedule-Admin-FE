import { useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Button, Dropdown, Avatar } from 'antd'
import {
    DashboardOutlined,
    UploadOutlined,
    BookOutlined,
    TableOutlined,
    UserOutlined,
    LogoutOutlined,
    TeamOutlined,
    BarChartOutlined,
    CommentOutlined,
} from '@ant-design/icons'

const { Header, Sider, Content } = Layout

const AdminLayout = () => {
    const [collapsed, setCollapsed] = useState(false)
    const navigate = useNavigate()
    const location = useLocation()

    const admin = JSON.parse(localStorage.getItem('admin') || '{}')

    const menuItems = [
        {
            key: '/dashboard',
            icon: <DashboardOutlined />,
            label: 'Dashboard'
        },
        {
            key: '/import-schedule',
            icon: <UploadOutlined />,
            label: 'Import Lịch Học'
        },
        {
            key: '/import-courses',
            icon: <BookOutlined />,
            label: 'Import Môn Học'
        },
        {
            key: '/view-schedules',
            icon: <TableOutlined />,
            label: 'Xem Lịch Học'
        },
        {
            key: '/manage-admins',
            icon: <TeamOutlined />,
            label: 'Quản Lý Admin'
        },
        {
            key: '/sentiment-dashboard',
            icon: <BarChartOutlined />,
            label: 'Phân Tích Cảm Xúc'
        },
        {
            key: '/reviews',
            icon: <CommentOutlined />,
            label: 'Danh Sách Đánh Giá'
        }
    ]

    const handleMenuClick = ({ key }) => {
        navigate(key)
    }

    const handleLogout = () => {
        localStorage.removeItem('admin')
        navigate('/login')
    }

    const userMenuItems = [
        {
            key: 'logout',
            icon: <LogoutOutlined />,
            label: 'Đăng xuất',
            onClick: handleLogout
        }
    ]

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed}>
                <div style={{
                    height: 64,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: collapsed ? 16 : 20,
                    fontWeight: 'bold'
                }}>
                    {collapsed ? 'VKU' : 'VKU Admin'}
                </div>
                <Menu
                    theme="dark"
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    items={menuItems}
                    onClick={handleMenuClick}
                />
            </Sider>
            <Layout>
                <Header style={{
                    padding: '0 24px',
                    background: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}>
                    <h2 style={{ margin: 0 }}>Hệ Thống Quản Trị Lịch Học VKU</h2>
                    <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
                        <Button type="text" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Avatar icon={<UserOutlined />} />
                            <span>{admin.fullName || admin.username}</span>
                        </Button>
                    </Dropdown>
                </Header>
                <Content style={{ margin: '24px 16px', padding: 24, background: '#fff' }}>
                    <Outlet />
                </Content>
            </Layout>
        </Layout>
    )
}

export default AdminLayout
