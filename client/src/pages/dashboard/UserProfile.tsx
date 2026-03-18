import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import {
    User, Mail, Shield, Lock, CheckCircle, Edit3, Save, X,
    Eye, EyeOff, Key, AlertCircle, Loader2
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const UserProfile = () => {
    const { user, updateUser } = useAuth();
    const token = localStorage.getItem('user_token');

    // ── Profile State ──
    const [editMode, setEditMode] = useState(false);
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [profileLoading, setProfileLoading] = useState(false);
    const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // ── Password State ──
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [pwLoading, setPwLoading] = useState(false);
    const [pwMsg, setPwMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // ── Fetch latest profile from backend on mount ──
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await axios.get(`${API_URL}/user/profile`, {
                    headers: { 'x-auth-token': token }
                });
                if (res.data.success) {
                    setName(res.data.user.name || '');
                    setPhone(res.data.user.phone || '');
                }
            } catch {
                // fallback to context
                setName(user?.name || '');
                setPhone('');
            }
        };
        fetchProfile();
    }, []);

    // ── Save Profile ──
    const handleSave = async () => {
        setProfileLoading(true);
        setProfileMsg(null);
        try {
            const res = await axios.put(
                `${API_URL}/user/profile`,
                { name, phone },
                { headers: { 'x-auth-token': token } }
            );
            if (res.data.success) {
                updateUser({ name: res.data.user.name, phone: res.data.user.phone });
                setProfileMsg({ type: 'success', text: 'Profile updated successfully!' });
                setEditMode(false);
            }
        } catch (err: any) {
            setProfileMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update profile.' });
        } finally {
            setProfileLoading(false);
        }
    };

    // ── Cancel Edit ──
    const handleCancel = () => {
        setName(user?.name || '');
        setEditMode(false);
        setProfileMsg(null);
    };

    // ── Change Password ──
    const handleChangePassword = async () => {
        setPwMsg(null);
        if (!currentPassword || !newPassword || !confirmPassword) {
            setPwMsg({ type: 'error', text: 'All password fields are required.' });
            return;
        }
        if (newPassword !== confirmPassword) {
            setPwMsg({ type: 'error', text: 'New passwords do not match.' });
            return;
        }
        setPwLoading(true);
        try {
            const res = await axios.put(
                `${API_URL}/user/change-password`,
                { currentPassword, newPassword, confirmPassword },
                { headers: { 'x-auth-token': token } }
            );
            if (res.data.success) {
                setPwMsg({ type: 'success', text: 'Password changed successfully!' });
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
                setShowPasswordForm(false);
            }
        } catch (err: any) {
            setPwMsg({ type: 'error', text: err.response?.data?.message || 'Failed to change password.' });
        } finally {
            setPwLoading(false);
        }
    };

    const MsgBanner = ({ msg }: { msg: { type: 'success' | 'error'; text: string } }) => (
        <div className={`flex items-center gap-2 text-sm px-4 py-2.5 rounded-xl mt-3 ${msg.type === 'success'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}>
            {msg.type === 'success'
                ? <CheckCircle className="h-4 w-4 flex-shrink-0" />
                : <AlertCircle className="h-4 w-4 flex-shrink-0" />}
            {msg.text}
        </div>
    );

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Account Settings</h1>
                <p className="text-slate-400 text-sm mt-1">Manage your profile and account preferences.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* ── Left: Profile Card ── */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col items-center text-center">
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-indigo-200 mb-4">
                        {(user?.name || name)?.charAt(0).toUpperCase()}
                    </div>
                    <h2 className="text-lg font-bold text-slate-800">{user?.name || name}</h2>
                    <p className="text-slate-400 text-sm mt-1">{user?.email}</p>

                    <div className="mt-4 inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1.5 rounded-full capitalize">
                        <Shield className="h-3 w-3" />
                        {user?.role || 'User'}
                    </div>

                    <div className="w-full border-t border-slate-100 mt-6 pt-5 space-y-3">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-400">Account Status</span>
                            <span className="flex items-center gap-1.5 text-emerald-600 font-semibold">
                                <CheckCircle className="h-3.5 w-3.5" /> Active
                            </span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-400">Member Since</span>
                            <span className="text-slate-700 font-medium">2024</span>
                        </div>
                    </div>
                </div>

                {/* ── Right: Settings Panels ── */}
                <div className="lg:col-span-2 space-y-5">

                    {/* Profile Information */}
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-5">
                            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                <User className="h-4 w-4 text-slate-400" />
                                Profile Information
                            </h3>
                            {!editMode ? (
                                <button
                                    onClick={() => setEditMode(true)}
                                    className="flex items-center gap-1.5 text-indigo-600 text-sm font-semibold hover:bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors"
                                >
                                    <Edit3 className="h-3.5 w-3.5" /> Edit
                                </button>
                            ) : (
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleCancel}
                                        className="flex items-center gap-1.5 text-slate-500 text-sm font-semibold hover:bg-slate-100 px-3 py-1.5 rounded-lg transition-colors"
                                    >
                                        <X className="h-3.5 w-3.5" /> Cancel
                                    </button>
                                    <button
                                        onClick={handleSave}
                                        disabled={profileLoading}
                                        className="flex items-center gap-1.5 text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-sm font-semibold px-3 py-1.5 rounded-lg transition-colors"
                                    >
                                        {profileLoading
                                            ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                            : <Save className="h-3.5 w-3.5" />}
                                        Save
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-semibold text-slate-600 block mb-1.5">Full Name</label>
                                {editMode ? (
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={e => setName(e.target.value)}
                                        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                                        placeholder="Enter your full name"
                                    />
                                ) : (
                                    <p className="text-slate-800 font-medium bg-slate-50 px-4 py-2.5 rounded-xl text-sm">{user?.name || name}</p>
                                )}
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-slate-600 block mb-1.5 flex items-center gap-1.5">
                                    <Mail className="h-3.5 w-3.5" /> Email Address
                                </label>
                                <p className="text-slate-500 bg-slate-50 px-4 py-2.5 rounded-xl text-sm">{user?.email}</p>
                                <p className="text-xs text-slate-400 mt-1.5 ml-1">Email cannot be changed. Contact support for help.</p>
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-slate-600 block mb-1.5">Role</label>
                                <p className="text-slate-500 bg-slate-50 px-4 py-2.5 rounded-xl text-sm capitalize">{user?.role}</p>
                            </div>
                        </div>

                        {profileMsg && <MsgBanner msg={profileMsg} />}
                    </div>

                    {/* Security */}
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-5">
                            <Lock className="h-4 w-4 text-slate-400" />
                            Security
                        </h3>

                        <div className="flex items-center justify-between py-3.5 border-b border-slate-50">
                            <div>
                                <p className="text-sm font-semibold text-slate-700">Password</p>
                                <p className="text-xs text-slate-400 mt-0.5">Keep your account secure with a strong password</p>
                            </div>
                            <button
                                onClick={() => { setShowPasswordForm(v => !v); setPwMsg(null); }}
                                className="text-indigo-600 text-sm font-semibold hover:bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors"
                            >
                                {showPasswordForm ? 'Cancel' : 'Change'}
                            </button>
                        </div>

                        {/* Password Change Form */}
                        {showPasswordForm && (
                            <div className="mt-5 space-y-4">
                                {/* Current Password */}
                                <div>
                                    <label className="text-sm font-semibold text-slate-600 block mb-1.5 flex items-center gap-1.5">
                                        <Key className="h-3.5 w-3.5" /> Current Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={showCurrent ? 'text' : 'password'}
                                            value={currentPassword}
                                            onChange={e => setCurrentPassword(e.target.value)}
                                            className="w-full border border-slate-200 rounded-xl px-4 py-2.5 pr-10 text-slate-800 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                                            placeholder="Enter current password"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowCurrent(v => !v)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                        >
                                            {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </button>
                                    </div>
                                </div>

                                {/* New Password */}
                                <div>
                                    <label className="text-sm font-semibold text-slate-600 block mb-1.5">New Password</label>
                                    <div className="relative">
                                        <input
                                            type={showNew ? 'text' : 'password'}
                                            value={newPassword}
                                            onChange={e => setNewPassword(e.target.value)}
                                            className="w-full border border-slate-200 rounded-xl px-4 py-2.5 pr-10 text-slate-800 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                                            placeholder="Min. 8 chars, uppercase, lowercase, number"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowNew(v => !v)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                        >
                                            {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </button>
                                    </div>
                                </div>

                                {/* Confirm Password */}
                                <div>
                                    <label className="text-sm font-semibold text-slate-600 block mb-1.5">Confirm New Password</label>
                                    <div className="relative">
                                        <input
                                            type={showConfirm ? 'text' : 'password'}
                                            value={confirmPassword}
                                            onChange={e => setConfirmPassword(e.target.value)}
                                            className="w-full border border-slate-200 rounded-xl px-4 py-2.5 pr-10 text-slate-800 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                                            placeholder="Re-enter new password"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirm(v => !v)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                        >
                                            {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                        </button>
                                    </div>
                                </div>

                                {pwMsg && <MsgBanner msg={pwMsg} />}

                                <button
                                    onClick={handleChangePassword}
                                    disabled={pwLoading}
                                    className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-sm rounded-xl transition-all"
                                >
                                    {pwLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
                                    Update Password
                                </button>
                            </div>
                        )}

                        {!showPasswordForm && pwMsg && <MsgBanner msg={pwMsg} />}

                        <div className="flex items-center justify-between py-3.5 mt-1">
                            <div>
                                <p className="text-sm font-semibold text-slate-700">Two-Factor Authentication</p>
                                <p className="text-xs text-slate-400 mt-0.5">Add an extra layer of security</p>
                            </div>
                            <span className="text-xs font-semibold bg-slate-100 text-slate-400 px-3 py-1 rounded-full">Not Available</span>
                        </div>
                    </div>

                    {/* Platform Info */}
                    <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-2xl p-6 text-white">
                        <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                            <Shield className="h-4 w-4 text-indigo-200" />
                            Platform Details
                        </h3>
                        <ul className="space-y-2.5">
                            {[
                                { label: 'Company', value: 'Good Will Process' },
                                { label: 'Platform', value: 'Dyeing Company Platform' },
                                { label: 'Support', value: 'info@goodwillprocess.com' },
                                { label: 'Phone', value: '+91 98765 43210' }
                            ].map((item, i) => (
                                <li key={i} className="flex justify-between text-xs">
                                    <span className="text-indigo-200">{item.label}</span>
                                    <span className="text-white font-medium">{item.value}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};
