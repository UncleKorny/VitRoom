import React, { useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import ClassesNavbar from '../components/ClassesNavbar';
import ClassesSidebar from '../components/ClassesSidebar';
import NotFound from '../components/NotFound';
import ClassesPage from '../pages/ClassesPage';
import ClassesDetail from '../pages/ClassesDetail';
import PrivateRoute from '../routes/PrivateRoute';
import ClassesSettings from '../pages/ClassesSettings';
import ClassesAssignmentDetail from '../pages/ClassesAssignmentDetail';
import ClassesArchived from '../pages/ClassesArchived';
import ClassesTestCreate from '../pages/ClassesTestCreate';
import ClassesTestDetail from '../pages/ClassesTestDetail';
import ClassesTestSubmissionDetail from '../pages/ClassesTestSubmissionDetail';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

function ClassesLayout() {
  const { user } = useAuth();
  const location = useLocation();
  const isCourseDetailPage = location.pathname.startsWith('/classes/') && location.pathname !== '/classes' && location.pathname !== '/classes/archived';
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [classes, setClasses] = useState([]);
  const [isGroup, setIsGroup] = useState(false);
  const activeClasses = isGroup ? classes ? classes.filter(cls => !cls.course.isArchived) : [] : classes ? classes.filter(cls => !cls.isArchived) : [];
  const refreshCourses = async () => {
    if (user && user.role === 'TEACHER') {
      await fetchClasses();
      setIsGroup(false);
    } else {
      await fetchGroups();
      setIsGroup(true);
    }
  };

  const fetchClasses = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/courses', {
        withCredentials: true,
      });
      setClasses(res.data);
    } catch (err) {
      console.error('Ошибка загрузки курсов:', err);
    }
  };

  const fetchGroups = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/courses/groups/by-student', {
        withCredentials: true,
      });
      setClasses(res.data);
    } catch (err) {
      console.error('Ошибка загрузки групп:', err);
    }
  }

  const toggleSidebar = () => setIsSidebarOpen(prev => !prev);

  useEffect(() => {
    refreshCourses();
  }, [user]);

  return (
    <>
      <ClassesNavbar toggleSidebar={toggleSidebar} />
      <div className={`classes-app-content ${isSidebarOpen ? 'with-sidebar' : 'no-sidebar'}`}>
        <ClassesSidebar courses={classes} isOpen={isSidebarOpen} isGroup={isGroup}/>
        <main className={`classes-main-content ${isCourseDetailPage ? 'no-style' : ''}`} style={Array.isArray(activeClasses) && activeClasses.length > 0 ? {} : { backgroundColor: 'transparent', boxShadow: 'none' }}>
          <Routes>
            <Route path="/classes" element={<PrivateRoute><ClassesPage classes={classes} refreshCourses={refreshCourses} isGroup={isGroup} /></PrivateRoute>} />
            <Route path="/classes/:slug" element={<PrivateRoute><ClassesDetail refreshCourses={refreshCourses} /></PrivateRoute>} />
            <Route path="/classes/:courseSlug/:assignmentSlug/detail" element={<PrivateRoute><ClassesAssignmentDetail /></PrivateRoute>} />
            <Route path='/classes/archived' element={<PrivateRoute><ClassesArchived classes={classes} refreshCourses={refreshCourses} /></PrivateRoute>} />
            <Route path='/classes/:courseSlug/tests/create' element={<PrivateRoute><ClassesTestCreate /></PrivateRoute>} />
            <Route path='/classes/:courseSlug/tests/:testSlug/detail' element={<PrivateRoute><ClassesTestDetail /></PrivateRoute>} />
            <Route path='/classes/:courseSlug/tests/:testSlug/detail/:submissionId' element={<PrivateRoute><ClassesTestSubmissionDetail /></PrivateRoute>} />
            <Route path="/classes/settings" element={<PrivateRoute><ClassesSettings /></PrivateRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </>
  );
}

export default ClassesLayout;
