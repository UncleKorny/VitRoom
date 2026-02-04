import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import './app.css';
import { AuthProvider } from './context/AuthContext';
import AdminLayout from './layouts/AdminLayout';
import ClassesLayout from './layouts/ClassesLayout';
import MainLayout from './layouts/MainLayout';
import { CourseProvider } from './context/CourseContext';

function App() {
    const location = useLocation();
    const pathname = location.pathname;
    const isAdminRoute = pathname.startsWith('/admin');
    const isClassesRoute = pathname.startsWith('/classes');
    return (
        <AuthProvider>
            <div className="app" id='app'>
                {isAdminRoute ? (
                    <AdminLayout />
                ) : isClassesRoute ? (
                    <CourseProvider>
                        <ClassesLayout />
                    </CourseProvider>
                ) : (
                    <MainLayout />
                )}
            </div>
        </AuthProvider>
    );
}

export default App;
