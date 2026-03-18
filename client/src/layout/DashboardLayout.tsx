import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    ShoppingBag,
    FileText,
    Settings,
    LogOut,
    Package,
    Droplets,
    Home,
    ChevronRight,
    Bell,
    Menu
} from 'lucide-react';
import clsx from 'clsx';
import { useCart } from '../context/CartContext';
import { useState } from 'react';

export const DashboardLayout = ({ children }: { children: ReactNode }) => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const { items } = useCart();
    const cartCount = items.length;
    const isAdmin = user?.role === 'admin';
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const NavItem = ({
        to,
        icon: Icon,
        label,
        badgeCount,
        external
    }: {
        to: string;
        icon: any;
        label: string;
        badgeCount?: number;
        external?: boolean;
    }) => {
        const isActive = !external && location.pathname === to;
        return (
            <Link
                to={to}
                onClick={() => setSidebarOpen(false)}
                className={clsx(
                    'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group',
                    isActive
                        ? 'bg-white/15 text-white shadow-sm'
                        : 'text-white/60 hover:bg-white/10 hover:text-white'
                )}
            >
                <div className={clsx(
                    'flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-all',
                    isActive ? 'bg-white/20' : 'bg-white/5 group-hover:bg-white/15'
                )}>
                    <Icon className="h-4 w-4" />
                </div>
                <span className="flex-1">{label}</span>
                {badgeCount !== undefined && badgeCount > 0 && (
                    <span className="bg-red-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                        {badgeCount}
                    </span>
                )}
                {isActive && <ChevronRight className="w-4 h-4 text-white/40" />}
            </Link>
        );
    };

    const SidebarContent = () => (
        <div className="flex flex-col h-full">
            {/* Brand */}
            <div className="px-4 py-4 border-b border-white/10">
                <Link to="/" className="flex items-center justify-center">
                    <img src="/logo.png" alt="Good Will Process" className="h-11 w-auto object-contain" />
                </Link>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-5 space-y-1 overflow-y-auto">
                <p className="text-white/30 text-[10px] font-bold uppercase tracking-widest px-4 mb-3">Main</p>
                <NavItem to="/" icon={Home} label="Home" external />
                <NavItem to="/dashboard" icon={LayoutDashboard} label="Overview" />

                <p className="text-white/30 text-[10px] font-bold uppercase tracking-widest px-4 mt-5 mb-3">
                    {isAdmin ? 'Administration' : 'Procurement'}
                </p>

                {isAdmin ? (
                    <>
                        <NavItem to="/dashboard/quotes" icon={FileText} label="Quote Requests" />
                        <NavItem to="/dashboard/orders" icon={Package} label="Order Management" />
                        <NavItem to="/dashboard/services" icon={Droplets} label="Service Catalog" />
                    </>
                ) : (
                    <>
                        <NavItem to="/dashboard/catalog" icon={ShoppingBag} label="Browse Services" />
                        <NavItem to="/dashboard/cart" icon={FileText} label="Quote Cart" badgeCount={cartCount} />
                        <NavItem to="/dashboard/orders" icon={Package} label="My Orders" />
                    </>
                )}

                <p className="text-white/30 text-[10px] font-bold uppercase tracking-widest px-4 mt-5 mb-3">Account</p>
                <NavItem to="/dashboard/profile" icon={Settings} label="Settings" />
            </nav>

            {/* User + Logout */}
            <div className="px-4 py-4 border-t border-white/10">
                <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 mb-2">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                        <p className="text-white text-sm font-semibold truncate">{user?.name}</p>
                        <p className="text-white/40 text-[10px] capitalize">{user?.role}</p>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 w-full px-4 py-3 text-sm text-white/60 hover:text-red-400 hover:bg-white/5 rounded-xl transition-all duration-200 group"
                >
                    <div className="w-9 h-9 rounded-lg bg-white/5 group-hover:bg-red-500/10 flex items-center justify-center transition-all">
                        <LogOut className="h-4 w-4" />
                    </div>
                    <span>Sign Out</span>
                </button>
            </div>
        </div>
    );

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden">
            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-20 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={clsx(
                'fixed md:relative z-30 inset-y-0 left-0 w-64 flex-shrink-0 transition-transform duration-300 ease-in-out',
                'bg-gradient-to-b from-[#0f172a] via-[#1e1b4b] to-[#1e1b4b]',
                'md:flex md:flex-col md:translate-x-0',
                sidebarOpen ? 'translate-x-0 flex flex-col' : '-translate-x-full'
            )}>
                <SidebarContent />
            </aside>

            {/* Main content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Top Header */}
                <header className="flex-shrink-0 h-16 bg-white border-b border-slate-100 flex items-center justify-between px-4 sm:px-6 shadow-sm z-10">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="md:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-500"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <div>
                            <h2 className="text-slate-800 font-bold text-base">
                                {location.pathname === '/dashboard' ? 'Overview' :
                                    location.pathname === '/dashboard/catalog' ? 'Browse Services' :
                                        location.pathname === '/dashboard/cart' ? 'Quote Cart' :
                                            location.pathname === '/dashboard/orders' ? 'My Orders' :
                                                location.pathname === '/dashboard/quotes' ? 'Quote Requests' :
                                                    'Dashboard'}
                            </h2>
                            <p className="text-slate-400 text-xs font-medium hidden sm:block">
                                Good Will Process Dyeing Company Platform
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="relative p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors">
                            <Bell className="h-5 w-5" />
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
                        </button>
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto">
                    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};
