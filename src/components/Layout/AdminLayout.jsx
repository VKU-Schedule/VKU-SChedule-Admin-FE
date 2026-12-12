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
    HistoryOutlined
} from '@ant-design/icons'
import { clearStoredAccount, getStoredAccount } from '../../services/httpClient'

const { Header, Sider, Content } = Layout

const AdminLayout = () => {
    const [collapsed, setCollapsed] = useState(false)
    const navigate = useNavigate()
    const location = useLocation()

    const admin = getStoredAccount() || {}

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
            key: '/scheduling-history',
            icon: <HistoryOutlined />,
            label: 'Lịch sử xếp lịch'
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
        }
    ]

    const handleMenuClick = ({ key }) => {
        navigate(key)
    }

    const handleLogout = () => {
        clearStoredAccount()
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
            {/* Sidebar đứng yên khi cuộn trang: chỉ phần nội dung bên phải cuộn */}
            <Sider
                collapsible
                collapsed={collapsed}
                onCollapse={setCollapsed}
                style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'auto' }}
            >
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
                    position: 'sticky',
                    top: 0,
                    zIndex: 10,
                    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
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
