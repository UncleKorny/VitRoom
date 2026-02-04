import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
const AdminRoute = ({ children }) => {
    const { user } = useAuth();
    if (user === undefined) {
        return <div className='class-detail'>
            <Loader />
        </div>;
    }
    if (!user || !user.isAdmin) {
        return <Navigate to="/404" />;
    }

    return children;
};

export default AdminRoute;