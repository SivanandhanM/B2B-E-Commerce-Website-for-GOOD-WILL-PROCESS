import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

interface AdminUser {
    id: string;
    name: string;
    email: string;
    role: string;
}

interface AdminAuthContextType {
    adminUser: AdminUser | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    error: string | null;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Check if admin is already logged in on mount
    useEffect(() => {
        verifyAdminToken();
    }, []);

    // Auto-logout on token expiry (8 hours)
    useEffect(() => {
        const token = localStorage.getItem('admin_token');
        if (token) {
            const tokenData = JSON.parse(atob(token.split('.')[1]));
            const expiryTime = tokenData.exp * 1000; // Convert to milliseconds
            const currentTime = Date.now();
            const timeUntilExpiry = expiryTime - currentTime;

            if (timeUntilExpiry > 0) {
                const timeout = setTimeout(() => {
                    logout();
                    alert('Your session has expired. Please login again.');
                }, timeUntilExpiry);

                return () => clearTimeout(timeout);
            } else {
                // Token already expired
                logout();
            }
        }
    }, [adminUser]);

    const verifyAdminToken = async () => {
        const token = localStorage.getItem('admin_token');

        if (!token) {
            setIsLoading(false);
            return;
        }

        try {
            const response = await axios.get(`${API_URL}/admin/auth/verify`, {
                headers: { 'x-auth-token': token }
            });

            setAdminUser(response.data.user);
        } catch (err: any) {
            console.error('Token verification failed:', err);
            localStorage.removeItem('admin_token');
            localStorage.removeItem('admin_user');
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (email: string, password: string) => {
        setError(null);
        setIsLoading(true);

        try {
            const response = await axios.post(`${API_URL}/admin/auth/login`, {
                email,
                password
            });

            const { token, user } = response.data;

            // Store token and user data
            localStorage.setItem('admin_token', token);
            localStorage.setItem('admin_user', JSON.stringify(user));

            setAdminUser(user);
        } catch (err: any) {
            const message = err.response?.data?.message || 'Login failed. Please try again.';
            setError(message);
            throw new Error(message);
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        const token = localStorage.getItem('admin_token');

        // Clear local storage and state IMMEDIATELY for snappy UI
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
        setAdminUser(null);
        setError(null);

        if (token) {
            try {
                // Log the logout action on server (non-blocking)
                axios.post(
                    `${API_URL}/admin/auth/logout`,
                    {},
                    {
                        headers: { 'x-auth-token': token }
                    }
                ).catch(err => console.error('Silent logout error:', err));
            } catch (err) {
                console.error('Logout request initiation error:', err);
            }
        }
    };

    return (
        <AdminAuthContext.Provider
            value={{
                adminUser,
                isAuthenticated: !!adminUser,
                isLoading,
                login,
                logout,
                error
            }}
        >
            {children}
        </AdminAuthContext.Provider>
    );
};

export const useAdminAuth = () => {
    const context = useContext(AdminAuthContext);
    if (context === undefined) {
        throw new Error('useAdminAuth must be used within an AdminAuthProvider');
    }
    return context;
};
