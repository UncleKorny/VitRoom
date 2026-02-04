import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
const PrivateRoute = ({ children }) => {
    const { user } = useAuth();
    if (user === undefined) {
        return <div className='class-detail'>
            <Loader />
        </div>
    }
    if (!user) {
        return <Navigate to="/" />;
    }

    return children;
};

export default PrivateRoute;