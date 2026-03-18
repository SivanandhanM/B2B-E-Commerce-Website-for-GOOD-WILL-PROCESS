import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { CartProvider } from './context/CartContext';
import { DashboardLayout } from './layout/DashboardLayout';
import { AdminProtectedRoute } from './components/AdminProtectedRoute';
import { Chatbot } from './components/Chatbot';

// Lazy Loaded Components
const Home = lazy(() => import('./pages/Home').then(module => ({ default: module.Home })));
const Login = lazy(() => import('./pages/Login').then(module => ({ default: module.Login })));
const Register = lazy(() => import('./pages/Register').then(module => ({ default: module.Register })));

const DashboardHome = lazy(() => import('./pages/dashboard/DashboardHome').then(module => ({ default: module.DashboardHome })));
const ServiceCatalog = lazy(() => import('./pages/dashboard/ServiceCatalog').then(module => ({ default: module.ServiceCatalog })));
const QuoteCart = lazy(() => import('./pages/dashboard/QuoteCart').then(module => ({ default: module.QuoteCart })));
const MyQuotes = lazy(() => import('./pages/dashboard/MyQuotes').then(module => ({ default: module.MyQuotes })));
const MyOrders = lazy(() => import('./pages/dashboard/MyOrders').then(module => ({ default: module.MyOrders })));
const QuoteRequest = lazy(() => import('./pages/dashboard/QuoteRequest').then(module => ({ default: module.QuoteRequest })));
const UserProfile = lazy(() => import('./pages/dashboard/UserProfile').then(module => ({ default: module.UserProfile })));
const PaymentPage = lazy(() => import('./pages/dashboard/PaymentPage').then(module => ({ default: module.PaymentPage })));
const OrderTracking = lazy(() => import('./pages/dashboard/OrderTracking').then(module => ({ default: module.OrderTracking })));

const QuoteManager = lazy(() => import('./pages/dashboard/admin/QuoteManager').then(module => ({ default: module.QuoteManager })));
const OrderOps = lazy(() => import('./pages/dashboard/admin/OrderOps').then(module => ({ default: module.OrderOps })));
const ServiceManager = lazy(() => import('./pages/dashboard/admin/ServiceManager').then(module => ({ default: module.ServiceManager })));

const ServicesPage = lazy(() => import('./pages/public/ServicesPage').then(module => ({ default: module.ServicesPage })));
const ProcessPage = lazy(() => import('./pages/public/ProcessPage').then(module => ({ default: module.ProcessPage })));
const CompliancePage = lazy(() => import('./pages/public/CompliancePage').then(module => ({ default: module.CompliancePage })));
const ContactPage = lazy(() => import('./pages/public/ContactPage').then(module => ({ default: module.ContactPage })));

// Admin Components
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin').then(module => ({ default: module.AdminLogin })));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard').then(module => ({ default: module.AdminDashboard })));
const UserManagement = lazy(() => import('./pages/admin/UserManagement').then(module => ({ default: module.UserManagement })));
const QuoteManagementAdmin = lazy(() => import('./pages/admin/QuoteManagementAdmin').then(module => ({ default: module.QuoteManagementAdmin })));
const OrderManagementAdmin = lazy(() => import('./pages/admin/OrderManagementAdmin').then(module => ({ default: module.OrderManagementAdmin })));
const ServiceManagementAdmin = lazy(() => import('./pages/admin/ServiceManagementAdmin').then(module => ({ default: module.ServiceManagementAdmin })));
const PaymentManagement = lazy(() => import('./pages/admin/PaymentManagement').then(module => ({ default: module.PaymentManagement })));
const Reports = lazy(() => import('./pages/admin/Reports').then(module => ({ default: module.Reports })));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings').then(module => ({ default: module.AdminSettings })));

// Loading Component
const PageLoader = () => (
  <div className="flex justify-center items-center h-screen">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
  </div>
);

// Protected Route Component
const ProtectedRoute = ({ children, requiredRole }: { children: React.ReactElement, requiredRole?: 'admin' | 'buyer' }) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) return <div>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (requiredRole && user?.role !== requiredRole) return <Navigate to="/dashboard" />;

  return <DashboardLayout>{children}</DashboardLayout>;
};

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/process" element={<ProcessPage />} />
        <Route path="/compliance" element={<CompliancePage />} />
        <Route path="/contact" element={<ContactPage />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Dashboard Routes (Common) */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <DashboardHome />
          </ProtectedRoute>
        } />

        {/* Buyer Routes */}
        <Route path="/dashboard/catalog" element={
          <ProtectedRoute>
            <ServiceCatalog />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/cart" element={
          <ProtectedRoute>
            <QuoteCart />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/quotes" element={
          <ProtectedRoute>
            <MyQuotes />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/my-quotes" element={
          <ProtectedRoute>
            <MyQuotes />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/orders" element={
          <ProtectedRoute>
            <MyOrders />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/request-quote" element={
          <ProtectedRoute>
            <QuoteRequest />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/profile" element={
          <ProtectedRoute>
            <UserProfile />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/payment/:quoteId" element={
          <ProtectedRoute>
            <PaymentPage />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/order-tracking/:id" element={
          <ProtectedRoute>
            <OrderTracking />
          </ProtectedRoute>
        } />

        {/* Old Admin Routes (Keep for backward compatibility) */}
        <Route path="/dashboard/admin/quotes" element={
          <ProtectedRoute requiredRole="admin">
            <QuoteManager />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/admin/orders" element={
          <ProtectedRoute requiredRole="admin">
            <OrderOps />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/admin/services" element={
          <ProtectedRoute requiredRole="admin">
            <ServiceManager />
          </ProtectedRoute>
        } />

        {/* NEW Admin Panel Routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<Navigate to="/admin/login" replace />} />

        <Route path="/admin/dashboard" element={
          <AdminProtectedRoute>
            <AdminDashboard />
          </AdminProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <AdminProtectedRoute>
            <UserManagement />
          </AdminProtectedRoute>
        } />
        <Route path="/admin/quotes" element={
          <AdminProtectedRoute>
            <QuoteManagementAdmin />
          </AdminProtectedRoute>
        } />
        <Route path="/admin/orders" element={
          <AdminProtectedRoute>
            <OrderManagementAdmin />
          </AdminProtectedRoute>
        } />
        <Route path="/admin/services" element={
          <AdminProtectedRoute>
            <ServiceManagementAdmin />
          </AdminProtectedRoute>
        } />
        <Route path="/admin/payments" element={
          <AdminProtectedRoute>
            <PaymentManagement />
          </AdminProtectedRoute>
        } />
        <Route path="/admin/reports" element={
          <AdminProtectedRoute>
            <Reports />
          </AdminProtectedRoute>
        } />
        <Route path="/admin/settings" element={
          <AdminProtectedRoute>
            <AdminSettings />
          </AdminProtectedRoute>
        } />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Suspense>
  );
}

function App() {
  return (
    <AuthProvider>
      <AdminAuthProvider>
        <CartProvider>
          <Router>
            <AppRoutes />
            <Chatbot />
          </Router>
        </CartProvider>
      </AdminAuthProvider>
    </AuthProvider>
  );
}

export default App;
