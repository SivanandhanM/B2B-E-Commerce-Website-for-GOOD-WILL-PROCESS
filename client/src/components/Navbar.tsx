import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, Menu, X } from 'lucide-react';
import { useState } from 'react';

export const Navbar = () => {
    const { isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navLinks = [
        { to: '/services', label: 'Services' },
        { to: '/process', label: 'Process' },
        { to: '/compliance', label: 'Compliance' },
        { to: '/contact', label: 'Contact' },
    ];

    return (
        <nav className="bg-white/90 backdrop-blur-md border-b border-slate-100 sticky top-0 z-50 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center flex-shrink-0">
                        <img
                            src="/logo.png"
                            alt="Good Will Process Logo"
                            className="h-12 w-auto object-contain"
                        />
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden sm:flex items-center gap-1">
                        {navLinks.map(link => (
                            <Link
                                key={link.to}
                                to={link.to}
                                className="text-slate-600 hover:text-indigo-600 px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-indigo-50"
                            >
                                {link.label}
                            </Link>
                        ))}

                        <div className="ml-3 flex items-center gap-2">
                            {isAuthenticated ? (
                                <>
                                    <Link
                                        to="/dashboard"
                                        className="text-slate-700 font-semibold text-sm px-4 py-2 rounded-xl hover:bg-slate-100 transition-colors"
                                    >
                                        Dashboard
                                    </Link>
                                    <button
                                        onClick={handleLogout}
                                        className="text-slate-500 hover:text-red-600 text-sm font-medium px-3 py-2 rounded-xl hover:bg-red-50 transition-colors"
                                    >
                                        Logout
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link
                                        to="/login"
                                        className="text-slate-600 text-sm font-medium px-3 py-2 rounded-xl hover:bg-slate-100 transition-colors"
                                    >
                                        Login
                                    </Link>
                                    <Link
                                        to="/register"
                                        className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200 flex items-center gap-1.5"
                                    >
                                        Get Quote <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Mobile menu toggle */}
                    <button
                        className="sm:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-600"
                        onClick={() => setMobileOpen(!mobileOpen)}
                    >
                        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>
                </div>

                {/* Mobile Menu */}
                {mobileOpen && (
                    <div className="sm:hidden py-3 pb-4 border-t border-slate-100 space-y-1">
                        {navLinks.map(link => (
                            <Link
                                key={link.to}
                                to={link.to}
                                onClick={() => setMobileOpen(false)}
                                className="block text-slate-600 hover:text-indigo-600 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-50"
                            >
                                {link.label}
                            </Link>
                        ))}
                        <div className="pt-2 border-t border-slate-100 space-y-1">
                            {isAuthenticated ? (
                                <>
                                    <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-lg">Dashboard</Link>
                                    <button onClick={() => { setMobileOpen(false); handleLogout(); }} className="block w-full text-left px-3 py-2.5 text-sm text-red-500 hover:bg-red-50 rounded-lg font-medium">Logout</button>
                                </>
                            ) : (
                                <>
                                    <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Login</Link>
                                    <Link to="/register" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-xl text-center">Get Quote</Link>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};
