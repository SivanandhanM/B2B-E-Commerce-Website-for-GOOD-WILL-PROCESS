import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { AdminLayout } from '../../layout/AdminLayout';
import { StatCard } from '../../components/admin/StatCard';
import { Users, FileText, ShoppingCart, DollarSign, Clock, Activity, IndianRupee } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface DashboardStats {
    totalUsers: number;
    activeUsers: number;
    totalQuotes: number;
    pendingQuotes: number;
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    totalRevenue: number;
}

interface ActivityLog {
    _id: string;
    action: string;
    timestamp: string;
    admin: {
        name: string;
        email: string;
    };
    details: any;
}

export const AdminDashboard: React.FC = () => {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [recentActivity, setRecentActivity] = useState<ActivityLog[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('admin_token');
            if (!token) {
                console.warn('No admin token found');
                setIsLoading(false);
                return;
            }

            const response = await axios.get(`${API_URL}/admin/dashboard/stats`, {
                headers: { 'x-auth-token': token }
            });

            console.log('Dashboard stats loaded:', response.data);
            setStats(response.data.stats);
            setRecentActivity(response.data.recentActivity || []);
        } catch (error: any) {
            console.error('Error fetching dashboard data:', error);
            if (error.response?.status === 401 || error.response?.status === 403) {
                console.error('Authentication error. Token may be invalid.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getActionLabel = (action: string) => {
        return action.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
    };

    return (
        <AdminLayout>
            {isLoading ? (
                <div className="flex flex-col items-center justify-center min-h-screen">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4"></div>
                    <p className="text-gray-600">Loading dashboard...</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Page Header */}
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
                        <p className="text-gray-600 mt-1">Welcome back! Here's what's happening today.</p>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard
                            title="Total Users"
                            value={stats?.totalUsers || 0}
                            icon={Users}
                            color="purple"
                            isLoading={false}
                            linkTo="/admin/users"
                        />
                        <StatCard
                            title="Pending Quotes"
                            value={stats?.pendingQuotes || 0}
                            icon={FileText}
                            color="blue"
                            isLoading={false}
                            linkTo="/admin/quotes"
                        />
                        <StatCard
                            title="Active Orders"
                            value={stats?.pendingOrders || 0}
                            icon={ShoppingCart}
                            color="orange"
                            isLoading={false}
                            linkTo="/admin/orders"
                        />
                        <StatCard
                            title="Total Revenue"
                            value={`₹${stats?.totalRevenue?.toLocaleString() || 0}`}
                            icon={IndianRupee}
                            color="green"
                            isLoading={false}
                            linkTo="/admin/reports"
                        />
                    </div>

                    {/* Secondary Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-green-100 rounded-lg">
                                    <Users className="w-5 h-5 text-green-600" />
                                </div>
                                <h3 className="font-semibold text-gray-900">Active Users</h3>
                            </div>
                            <p className="text-2xl font-bold text-gray-900">{stats?.activeUsers || 0}</p>
                            <p className="text-sm text-gray-600 mt-1">Currently active accounts</p>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    <FileText className="w-5 h-5 text-blue-600" />
                                </div>
                                <h3 className="font-semibold text-gray-900">Total Quotes</h3>
                            </div>
                            <p className="text-2xl font-bold text-gray-900">{stats?.totalQuotes || 0}</p>
                            <p className="text-sm text-gray-600 mt-1">All time quote requests</p>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="p-2 bg-purple-100 rounded-lg">
                                    <ShoppingCart className="w-5 h-5 text-purple-600" />
                                </div>
                                <h3 className="font-semibold text-gray-900">Completed Orders</h3>
                            </div>
                            <p className="text-2xl font-bold text-gray-900">{stats?.completedOrders || 0}</p>
                            <p className="text-sm text-gray-600 mt-1">Successfully completed</p>
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                        <div className="p-6 border-b border-gray-200">
                            <div className="flex items-center gap-2">
                                <Activity className="w-5 h-5 text-purple-600" />
                                <h2 className="text-xl font-bold text-gray-900">Recent Activity</h2>
                            </div>
                        </div>
                        <div className="divide-y divide-gray-200">
                            {recentActivity.length === 0 ? (
                                <div className="p-6 text-center text-gray-500">No recent activity</div>
                            ) : (
                                recentActivity.slice(0, 10).map((activity) => (
                                    <div key={activity._id} className="p-4 hover:bg-gray-50 transition-colors">
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <Clock className="w-4 h-4 text-gray-400" />
                                                    <span className="text-sm font-medium text-gray-900">
                                                        {activity.admin?.name || 'Admin'}
                                                    </span>
                                                    <span className="text-sm text-gray-500">•</span>
                                                    <span className="text-sm text-gray-600">{getActionLabel(activity.action)}</span>
                                                </div>
                                                {activity.details && Object.keys(activity.details).length > 0 && (
                                                    <p className="text-xs text-gray-500 mt-1 ml-6">
                                                        {JSON.stringify(activity.details).substring(0, 100)}
                                                    </p>
                                                )}
                                            </div>
                                            <span className="text-xs text-gray-400 whitespace-nowrap ml-4">
                                                {formatDate(activity.timestamp)}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-xl shadow-lg p-6 text-white">
                        <h3 className="text-xl font-bold mb-4">Quick Actions</h3>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <a
                                href="/admin/users"
                                className="bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg p-4 transition-all text-center"
                            >
                                <Users className="w-8 h-8 mx-auto mb-2" />
                                <p className="font-medium">Manage Users</p>
                            </a>
                            <a
                                href="/admin/quotes"
                                className="bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg p-4 transition-all text-center"
                            >
                                <FileText className="w-8 h-8 mx-auto mb-2" />
                                <p className="font-medium">Review Quotes</p>
                            </a>
                            <a
                                href="/admin/orders"
                                className="bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg p-4 transition-all text-center"
                            >
                                <ShoppingCart className="w-8 h-8 mx-auto mb-2" />
                                <p className="font-medium">Track Orders</p>
                            </a>
                            <a
                                href="/admin/reports"
                                className="bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg p-4 transition-all text-center"
                            >
                                <DollarSign className="w-8 h-8 mx-auto mb-2" />
                                <p className="font-medium">View Reports</p>
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
};
