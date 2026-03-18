import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { orderService, productService } from '../../services/api';
import { LogOut, Package, ShoppingCart, Users, TrendingUp } from 'lucide-react';

interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
}

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const { adminUser, logout } = useAdminAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      // Fetch products
      const productsRes = await productService.getAll();
      // Fetch orders
      const ordersRes = await orderService.getAll();

      const orders = ordersRes.data.orders;
      const pendingOrders = orders.filter((o: any) => o.orderStatus === 'pending').length;
      const totalRevenue = orders.reduce((sum: number, o: any) => sum + o.totalAmount, 0);

      setStats({
        totalProducts: productsRes.data.products.length,
        totalOrders: orders.length,
        pendingOrders,
        totalRevenue
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const StatCard = ({ icon: Icon, label, value, color }: any) => (
    <div className={`bg-${color}-50 rounded-lg p-6 border border-${color}-200`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium">{label}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
        </div>
        <Icon className={`w-12 h-12 text-${color}-600 opacity-20`} />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-700">Welcome, {adminUser?.name}!</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                icon={Package}
                label="Total Products"
                value={stats.totalProducts}
                color="blue"
              />
              <StatCard
                icon={ShoppingCart}
                label="Total Orders"
                value={stats.totalOrders}
                color="green"
              />
              <StatCard
                icon={TrendingUp}
                label="Pending Orders"
                value={stats.pendingOrders}
                color="yellow"
              />
              <StatCard
                icon={Users}
                label="Total Revenue"
                value={`$${stats.totalRevenue.toFixed(2)}`}
                color="purple"
              />
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <button className="p-4 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors text-left">
                  <Package className="w-6 h-6 text-blue-600 mb-2" />
                  <p className="font-medium text-gray-900">Manage Products</p>
                  <p className="text-sm text-gray-600">Add, edit, or delete products</p>
                </button>
                <button className="p-4 border border-green-200 rounded-lg hover:bg-green-50 transition-colors text-left">
                  <ShoppingCart className="w-6 h-6 text-green-600 mb-2" />
                  <p className="font-medium text-gray-900">View Orders</p>
                  <p className="text-sm text-gray-600">Manage customer orders</p>
                </button>
                <button className="p-4 border border-purple-200 rounded-lg hover:bg-purple-50 transition-colors text-left">
                  <Users className="w-6 h-6 text-purple-600 mb-2" />
                  <p className="font-medium text-gray-900">Manage Users</p>
                  <p className="text-sm text-gray-600">View user accounts</p>
                </button>
                <button className="p-4 border border-orange-200 rounded-lg hover:bg-orange-50 transition-colors text-left">
                  <TrendingUp className="w-6 h-6 text-orange-600 mb-2" />
                  <p className="font-medium text-gray-900">View Reports</p>
                  <p className="text-sm text-gray-600">Analytics and insights</p>
                </button>
              </div>
            </div>

            {/* Info Section */}
            <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Getting Started</h3>
              <p className="text-blue-800 text-sm">
                This admin dashboard provides access to manage products, orders, and users. Use the quick actions above to get started.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
