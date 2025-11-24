import { Routes, Route, Navigate } from 'react-router-dom'
import AdminLayout from './components/Layout/AdminLayout'
import Dashboard from './pages/Dashboard'
import ImportSchedule from './pages/ImportSchedule'
import ImportCourses from './pages/ImportCourses'
import ViewSchedules from './pages/ViewSchedules'

function App() {
    return (
        <Routes>
            <Route path="/" element={<AdminLayout />}>
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="import-schedule" element={<ImportSchedule />} />
                <Route path="import-courses" element={<ImportCourses />} />
                <Route path="view-schedules" element={<ViewSchedules />} />
            </Route>
        </Routes>
    )
}

export default App
