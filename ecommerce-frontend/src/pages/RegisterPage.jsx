import React, { useState } from 'react';
import { registerUser } from '../api/authApi';
import { useNavigate, Link } from 'react-router-dom';

const RegisterPage = () => {
    const [formData, setFormData] = useState({ username: '', email: '', password: '', role: 'CUSTOMER' });
    const [errorMsg, setErrorMsg] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg('');
        try {
            await registerUser(formData);
            navigate('/login', { state: { registered: true } });
        } catch (error) {
            setErrorMsg(error.response?.data || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: 'calc(100vh - 64px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '24px',
            background: 'radial-gradient(ellipse at center, rgba(139,92,246,0.06) 0%, transparent 70%)'
        }}>
            <div className="animate-fade-in-up" style={{ width: '100%', maxWidth: '440px' }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{
                        width: '56px', height: '56px', margin: '0 auto 16px',
                        background: 'linear-gradient(135deg, #a855f7, #ec4899)',
                        borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.5rem', boxShadow: '0 8px 24px rgba(168,85,247,0.4)'
                    }}>✨</div>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '8px' }}
                        className="gradient-text">Create Account</h1>
                    <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Join ShopEasy — it's free!</p>
                </div>

                {/* Card */}
                <div className="glass-card" style={{ padding: '32px' }}>
                    {errorMsg && (
                        <div style={{
                            background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                            borderRadius: '10px', padding: '12px 16px', marginBottom: '20px',
                            display: 'flex', alignItems: 'center', gap: '10px'
                        }}>
                            <span>⚠️</span>
                            <p style={{ color: '#fca5a5', fontSize: '0.85rem', fontWeight: '500' }}>{errorMsg}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '16px' }}>
                            <label className="form-label">Username</label>
                            <input type="text" name="username" value={formData.username}
                                onChange={handleChange} className="input-field" required
                                placeholder="Choose a username" />
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <label className="form-label">Email Address</label>
                            <input type="email" name="email" value={formData.email}
                                onChange={handleChange} className="input-field" required
                                placeholder="your@email.com" />
                        </div>

                        <div style={{ marginBottom: '16px' }}>
                            <label className="form-label">Password</label>
                            <input type="password" name="password" value={formData.password}
                                onChange={handleChange} className="input-field" required
                                placeholder="Create a strong password" />
                        </div>

                        <div style={{ marginBottom: '24px' }}>
                            <label className="form-label">Account Type</label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '4px' }}>
                                {['CUSTOMER', 'ADMIN'].map(r => (
                                    <label key={r} style={{
                                        display: 'flex', alignItems: 'center', gap: '10px',
                                        padding: '12px 14px', borderRadius: '10px', cursor: 'pointer',
                                        border: formData.role === r ? '1px solid #6366f1' : '1px solid rgba(99,102,241,0.2)',
                                        background: formData.role === r ? 'rgba(99,102,241,0.12)' : 'rgba(255,255,255,0.02)',
                                        transition: 'all 0.2s'
                                    }}>
                                        <input type="radio" name="role" value={r}
                                            checked={formData.role === r}
                                            onChange={handleChange}
                                            style={{ accentColor: '#6366f1' }} />
                                        <div>
                                            <div style={{ fontSize: '0.85rem', fontWeight: '600', color: formData.role === r ? '#a78bfa' : '#94a3b8' }}>
                                                {r === 'CUSTOMER' ? '🛍️ Customer' : '⚙️ Admin'}
                                            </div>
                                            <div style={{ fontSize: '0.72rem', color: '#475569', marginTop: '2px' }}>
                                                {r === 'CUSTOMER' ? 'Shop products' : 'Manage store'}
                                            </div>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', padding: '13px', fontSize: '0.95rem' }}>
                            {loading ? (
                                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                    <span style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                                    Creating account...
                                </span>
                            ) : 'Create Account →'}
                        </button>
                    </form>

                    <hr className="divider" />

                    <p style={{ textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
                        Already have an account?{' '}
                        <Link to="/login" style={{ color: '#818cf8', fontWeight: '600', textDecoration: 'none' }}>
                            Sign in →
                        </Link>
                    </p>
                </div>
            </div>

            <style>{`
                @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

export default RegisterPage;
