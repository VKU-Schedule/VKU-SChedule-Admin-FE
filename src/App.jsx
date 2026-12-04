import { Routes, Route, Navigate } from 'react-router-dom'
import AdminLayout from './components/Layout/AdminLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ImportSchedule from './pages/ImportSchedule'
import ImportCourses from './pages/ImportCourses'
import ViewSchedules from './pages/ViewSchedules'
import ManageAdmins from './pages/ManageAdmins'
import SentimentDashboard from './pages/SentimentDashboard'
import SchedulingHistory from './pages/SchedulingHistory'
import { getStoredAccount } from './services/httpClient'

// Protected Route Component
const ProtectedRoute = ({ children }) => {
    // Cần token còn hạn (dữ liệu đăng nhập cũ không có token thì phải đăng nhập lại)
    if (!getStoredAccount()) {
        return <Navigate to="/login" replace />
    }
    return children
}

function App() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={
                <ProtectedRoute>
                    <AdminLayout />
                </ProtectedRoute>
            }>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="sentiment-dashboard" element={<SentimentDashboard />} />
                <Route path="import-schedule" element={<ImportSchedule />} />
                <Route path="import-courses" element={<ImportCourses />} />
                <Route path="view-schedules" element={<ViewSchedules />} />
                <Route path="scheduling-history" element={<SchedulingHistory />} />
                <Route path="manage-admins" element={<ManageAdmins />} />
            </Route>
        </Routes>
    )
}

export default App
