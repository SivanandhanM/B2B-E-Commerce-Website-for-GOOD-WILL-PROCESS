import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../hooks/useSocket';
import axios from 'axios';
import { FileText, Package, Clock, TrendingUp, ArrowRight, Zap, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const DashboardHome = () => {
    const { user } = useAuth();
    const socket = useSocket();
    const navigate = useNavigate();

    const [stats, setStats] = useState({
        quoteManager: 0,
        ordersInProgress: 0,
        completedOrders: 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const token = localStorage.getItem('user_token');
                const userQuotesRes = await axios.get('http://localhost:5000/api/quotes/user/my-quotes', {
                    headers: { 'x-auth-token': token }
                });

                const pendingQuotes = userQuotesRes.data.filter((q: any) => q.status === 'PENDING').length;
                const acceptedQuotes = userQuotesRes.data.filter((q: any) => q.status === 'ACCEPTED').length;
                const rejectedQuotes = userQuotesRes.data.filter((q: any) => q.status === 'REJECTED').length;

                setStats({
                    quoteManager: pendingQuotes,
                    ordersInProgress: acceptedQuotes,
                    completedOrders: rejectedQuotes
                });
            } catch (e) {
                console.error("Failed to fetch stats", e);
            }
        };

        fetchStats();

        if (socket) {
            socket.on('quote_update', () => fetchStats());
        }
    }, [socket]);

    const statCards = [
        {
            title: 'Quote Manager',
            value: stats.quoteManager,
            sub: 'Pending review',
            icon: FileText,
            gradient: 'from-violet-500 to-purple-600',
            iconBg: 'bg-white/20',
            path: '/dashboard/my-quotes?status=PENDING',
            trend: '+2 this week'
        },
        {
            title: 'Accepted Quotes',
            value: stats.ordersInProgress,
            sub: 'Active orders',
            icon: Clock,
            gradient: 'from-sky-500 to-blue-600',
            iconBg: 'bg-white/20',
            path: '/dashboard/my-quotes?status=ACCEPTED',
            trend: 'In progress'
        },
        {
            title: 'Rejected Quotes',
            value: stats.completedOrders,
            sub: 'Needs follow-up',
            icon: Package,
            gradient: 'from-rose-400 to-rose-600',
            iconBg: 'bg-white/20',
            path: '/dashboard/my-quotes?status=REJECTED',
            trend: 'Review history'
        }
    ];

    return (
        <div className="space-y-8">
            {/* Welcome Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'},{' '}
                        <span className="text-indigo-600">{user?.name?.split(' ')[0]}</span> 👋
                    </h1>
                    <p className="text-slate-400 text-sm mt-1">
                        Here's what's happening with your dyeing projects today.
                    </p>
                </div>
                <button
                    onClick={() => navigate('/dashboard/catalog')}
                    className="self-start sm:self-auto inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-md shadow-indigo-200 transition-all duration-200 hover:-translate-y-0.5"
                >
                    <Zap className="h-4 w-4" />
                    New Quote Request
                </button>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {statCards.map((card, i) => (
                    <button
                        key={i}
                        onClick={() => navigate(card.path)}
                        className={`bg-gradient-to-br ${card.gradient} p-6 rounded-2xl text-white text-left w-full shadow-lg hover:shadow-xl transition-all duration-200 hover:-translate-y-1 group`}
                    >
                        <div className="flex items-start justify-between mb-5">
                            <div className={`w-11 h-11 rounded-xl ${card.iconBg} flex items-center justify-center`}>
                                <card.icon className="h-5 w-5 text-white" />
                            </div>
                            <ArrowRight className="h-4 w-4 text-white/40 group-hover:text-white group-hover:translate-x-1 transition-all" />
                        </div>
                        <p className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-1">{card.title}</p>
                        <p className="text-4xl font-bold mb-1">{card.value}</p>
                        <p className="text-white/60 text-xs">{card.sub}</p>
                        <div className="mt-4 pt-4 border-t border-white/10 flex items-center gap-1.5">
                            <TrendingUp className="h-3 w-3 text-white/50" />
                            <span className="text-white/50 text-xs">{card.trend}</span>
                        </div>
                    </button>
                ))}
            </div>

            {/* Bottom Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
                {/* System Status — spans 3 cols */}
                <div className="lg:col-span-3 bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                    <div className="flex items-center justify-between mb-5">
                        <h3 className="text-slate-800 font-bold text-base">System Status</h3>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-600 text-xs font-bold rounded-full">
                            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                            All Systems Operational
                        </span>
                    </div>

                    <div className="space-y-3">
                        {[
                            { name: 'Quote Processing', status: 'Operational', ok: true },
                            { name: 'Order Management', status: 'Operational', ok: true },
                            { name: 'Real-time Updates', status: 'Active', ok: true },
                            { name: 'Payment Processing', status: 'Operational', ok: true }
                        ].map((item, i) => (
                            <div key={i} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
                                <div className="flex items-center gap-3">
                                    <CheckCircle className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                                    <span className="text-slate-600 text-sm font-medium">{item.name}</span>
                                </div>
                                <span className={`text-xs font-semibold ${item.ok ? 'text-emerald-500' : 'text-rose-500'}`}>
                                    {item.status}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-5 p-4 bg-slate-50 rounded-xl">
                        <p className="text-slate-500 text-sm">
                            All systems running smoothly. Submit quote requests and track orders in real-time.
                        </p>
                    </div>
                </div>

                {/* Quick Actions — spans 2 cols */}
                <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                    <h3 className="text-slate-800 font-bold text-base mb-5">Quick Actions</h3>
                    <div className="space-y-3">
                        {[
                            {
                                label: 'Create Quote Request',
                                desc: 'Browse & select services',
                                path: '/dashboard/catalog',
                                icon: Zap,
                                primary: true
                            },
                            {
                                label: 'View Quote Manager',
                                desc: 'Manage your quotes',
                                path: '/dashboard/my-quotes',
                                icon: FileText,
                                primary: false
                            },
                            {
                                label: 'Track Your Orders',
                                desc: 'Order status & updates',
                                path: '/dashboard/orders',
                                icon: Package,
                                primary: false
                            }
                        ].map((action, i) => (
                            <button
                                key={i}
                                onClick={() => navigate(action.path)}
                                className={`w-full flex items-center gap-3 p-3.5 rounded-xl text-left transition-all duration-200 group ${action.primary
                                        ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-100'
                                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                                    }`}
                            >
                                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${action.primary ? 'bg-white/20' : 'bg-white'
                                    }`}>
                                    <action.icon className={`h-4 w-4 ${action.primary ? 'text-white' : 'text-indigo-600'}`} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className={`text-sm font-semibold ${action.primary ? 'text-white' : 'text-slate-800'}`}>
                                        {action.label}
                                    </p>
                                    <p className={`text-xs ${action.primary ? 'text-white/60' : 'text-slate-400'}`}>
                                        {action.desc}
                                    </p>
                                </div>
                                <ArrowRight className={`h-4 w-4 flex-shrink-0 group-hover:translate-x-1 transition-transform ${action.primary ? 'text-white/50' : 'text-slate-300'
                                    }`} />
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
