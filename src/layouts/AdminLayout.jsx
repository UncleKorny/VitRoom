import { Routes, Route } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Users from '../pages/Users';
import Courses from '../pages/Courses';
import NotFound from '../components/NotFound';
import AdminRoute from '../routes/AdminRoute';
import Settings from '../pages/Settings';
import AdminFeedback from '../pages/AdminFeedback';
import BlockUsers from '../pages/BlockUsers';

function AdminLayout() {
    return (
        <>
            <Navbar />
            <div className="app-content">
                <Sidebar />
                <main className="main-content">
                    <Routes>
                        <Route path="/admin/users" element={<AdminRoute><Users /></AdminRoute>} />
                        <Route path="/admin/courses" element={<AdminRoute><Courses /></AdminRoute>} />
                        <Route path="/admin/feedback" element={<AdminRoute><AdminFeedback /></AdminRoute>} />
                        <Route path="/admin/blockusers" element={<AdminRoute><BlockUsers /></AdminRoute>} />
                        <Route path="/admin/settings" element={<AdminRoute><Settings /></AdminRoute>} />
                        <Route path="*" element={<NotFound />} />
                    </Routes>
                </main>
            </div>
        </>
    );
}

export default AdminLayout;
