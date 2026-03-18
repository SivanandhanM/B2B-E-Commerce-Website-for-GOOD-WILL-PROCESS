import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';

interface AdminProtectedRouteProps {
    children: React.ReactElement;
}

export const AdminProtectedRoute: React.FC<AdminProtectedRouteProps> = ({ children }) => {
    const { isAuthenticated, isLoading, adminUser } = useAdminAuth();

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen bg-slate-900">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                    <p className="text-purple-300">Verifying admin access...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated || !adminUser) {
        return <Navigate to="/admin/login" replace />;
    }

    if (adminUser.role !== 'admin') {
        return <Navigate to="/" replace />;
    }

    return children;
};
