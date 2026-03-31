import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRole }) => {
    const { isLoggedIn, role } = useSelector(state => state.auth);

    if (!isLoggedIn) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRole && role !== allowedRole) {
        return <Navigate to="/products" replace />;
    }

    return children;
};

export default ProtectedRoute;
