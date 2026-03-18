import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';

function AdminLogin() {
    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <div style={{ background: 'white', padding: '40px', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)', maxWidth: '400px', width: '100%' }}>
                <h1 style={{ color: '#667eea', marginBottom: '20px', textAlign: 'center' }}>Admin Login</h1>
                <form style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <input type="email" placeholder="Email" style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '6px' }} defaultValue="admin@goodwillprocess.com" />
                    <input type="password" placeholder="Password" style={{ padding: '12px', border: '1px solid #ddd', borderRadius: '6px' }} defaultValue="admin123" />
                    <Link to="/dashboard" style={{ padding: '12px', background: '#667eea', color: 'white', textAlign: 'center', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold' }}>
                        Login
                    </Link>
                </form>
            </div>
        </div>
    );
}

function AdminDashboard() {
    return (
        <div style={{ minHeight: '100vh', background: '#f5f5f5' }}>
            <nav style={{ background: '#1f2937', color: 'white', padding: '20px' }}>
                <h1 style={{ margin: 0 }}>Admin Dashboard</h1>
            </nav>
            <div style={{ padding: '40px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                    {['Users', 'Quotes', 'Orders', 'Services'].map(item => (
                        <div key={item} style={{ background: 'white', padding: '30px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                            <h3 style={{ color: '#667eea', marginBottom: '10px' }}>{item}</h3>
                            <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937' }}>0</p>
                        </div>
                    ))}
                </div>
                <div style={{ background: 'white', padding: '30px', borderRadius: '8px' }}>
                    <h2 style={{ marginBottom: '20px', color: '#1f2937' }}>Admin Portal Running Successfully!</h2>
                    <p style={{ color: '#6b7280', marginBottom: '15px' }}>The separate admin portal is now working on port 5174.</p>
                    <p style={{ color: '#6b7280' }}>To integrate full admin features, connect to your backend API at http://localhost:5000/api</p>
                    <Link to="/" style={{ display: 'inline-block', marginTop: '20px', color: '#667eea', textDecoration: 'none', fontWeight: 'bold' }}>← Back to Login</Link>
                </div>
            </div>
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<AdminLogin />} />
                <Route path="/login" element={<AdminLogin />} />
                <Route path="/dashboard" element={<AdminDashboard />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
