import React, { useState } from 'react';
import { loginUser } from '../api/authApi';
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../store/authSlice';
import { useNavigate, Link } from 'react-router-dom';

const LoginPage = () => {
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [errorMsg, setErrorMsg] = useState('');
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg('');
        try {
            const response = await loginUser(formData);
            const { token, username, role } = response.data;
            dispatch(loginSuccess({ user: username, token, role }));
            localStorage.setItem('token', token);
            if (role === 'ADMIN') navigate('/admin');
            else navigate('/products');
        } catch (error) {
            setErrorMsg('Invalid username or password. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: 'calc(100vh - 64px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '24px',
            background: 'radial-gradient(ellipse at center, rgba(99,102,241,0.06) 0%, transparent 70%)'
        }}>
            <div className="animate-fade-in-up" style={{ width: '100%', maxWidth: '420px' }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{
                        width: '56px', height: '56px', margin: '0 auto 16px',
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.5rem', boxShadow: '0 8px 24px rgba(99,102,241,0.4)'
                    }}>🔐</div>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '8px' }}
                        className="gradient-text">Welcome Back</h1>
                    <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Sign in to continue to ShopEasy</p>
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
                        <div style={{ marginBottom: '18px' }}>
                            <label className="form-label">Username</label>
                            <input
                                type="text" name="username" value={formData.username}
                                onChange={handleChange} className="input-field" required
                                placeholder="Enter your username"
                            />
                        </div>

                        <div style={{ marginBottom: '24px' }}>
                            <label className="form-label">Password</label>
                            <input
                                type="password" name="password" value={formData.password}
                                onChange={handleChange} className="input-field" required
                                placeholder="Enter your password"
                            />
                        </div>

                        <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', padding: '13px', fontSize: '0.95rem' }}>
                            {loading ? (
                                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                    <span style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                                    Signing in...
                                </span>
                            ) : 'Sign In →'}
                        </button>
                    </form>

                    <hr className="divider" />

                    <p style={{ textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
                        Don't have an account?{' '}
                        <Link to="/register" style={{ color: '#818cf8', fontWeight: '600', textDecoration: 'none' }}>
                            Create one →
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

export default LoginPage;
