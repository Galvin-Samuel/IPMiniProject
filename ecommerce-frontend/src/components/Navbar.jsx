import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { logout } from '../store/authSlice';
import { clearCart } from '../store/cartSlice';

const Navbar = () => {
    const { isLoggedIn, user, role } = useSelector(state => state.auth);
    const { items } = useSelector(state => state.cart);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();


    const handleLogout = () => {
        dispatch(logout());
        dispatch(clearCart());
        localStorage.removeItem('token');
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="navbar-glass sticky top-0 z-50">
            <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '64px' }}>
                {/* Logo */}
                <Link to="/products" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                        width: '36px', height: '36px',
                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                        borderRadius: '10px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '1.1rem', fontWeight: '800', color: 'white',
                        boxShadow: '0 4px 12px rgba(99,102,241,0.4)'
                    }}>S</div>
                    <span style={{ fontSize: '1.25rem', fontWeight: '800', background: 'linear-gradient(135deg, #6366f1, #a855f7, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                        ShopEasy
                    </span>
                </Link>

                {/* Desktop Nav */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {isLoggedIn ? (
                        <>
                            {role === 'ADMIN' && (
                                <Link to="/admin" style={{
                                    textDecoration: 'none', padding: '7px 14px', borderRadius: '8px',
                                    fontSize: '0.85rem', fontWeight: '600',
                                    color: isActive('/admin') ? '#a78bfa' : '#94a3b8',
                                    background: isActive('/admin') ? 'rgba(139,92,246,0.15)' : 'transparent',
                                    border: isActive('/admin') ? '1px solid rgba(139,92,246,0.3)' : '1px solid transparent',
                                    transition: 'all 0.2s'
                                }}>
                                    ⚙️ Admin
                                </Link>
                            )}

                            <Link to="/products" style={{
                                textDecoration: 'none', padding: '7px 14px', borderRadius: '8px',
                                fontSize: '0.85rem', fontWeight: '600',
                                color: isActive('/products') ? '#818cf8' : '#94a3b8',
                                background: isActive('/products') ? 'rgba(99,102,241,0.12)' : 'transparent',
                                border: isActive('/products') ? '1px solid rgba(99,102,241,0.25)' : '1px solid transparent',
                                transition: 'all 0.2s'
                            }}>
                                🛍️ Products
                            </Link>

                            <Link to="/cart" style={{
                                textDecoration: 'none', padding: '7px 14px', borderRadius: '8px',
                                fontSize: '0.85rem', fontWeight: '600',
                                color: isActive('/cart') ? '#818cf8' : '#94a3b8',
                                background: isActive('/cart') ? 'rgba(99,102,241,0.12)' : 'transparent',
                                border: isActive('/cart') ? '1px solid rgba(99,102,241,0.25)' : '1px solid transparent',
                                transition: 'all 0.2s', position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '6px'
                            }}>
                                🛒 Cart
                                {items.length > 0 && (
                                    <span style={{
                                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                        color: 'white', borderRadius: '999px',
                                        minWidth: '18px', height: '18px',
                                        fontSize: '0.68rem', fontWeight: '700',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        padding: '0 4px',
                                        boxShadow: '0 2px 8px rgba(99,102,241,0.5)'
                                    }}>{items.length}</span>
                                )}
                            </Link>

                            <div style={{ width: '1px', height: '24px', background: 'rgba(99,102,241,0.2)', margin: '0 4px' }} />

                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{
                                    display: 'flex', alignItems: 'center', gap: '8px',
                                    padding: '5px 12px', borderRadius: '8px',
                                    background: 'rgba(99,102,241,0.08)',
                                    border: '1px solid rgba(99,102,241,0.18)'
                                }}>
                                    <div style={{
                                        width: '26px', height: '26px', borderRadius: '50%',
                                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '0.7rem', fontWeight: '700', color: 'white'
                                    }}>
                                        {user?.[0]?.toUpperCase()}
                                    </div>
                                    <span style={{ fontSize: '0.82rem', fontWeight: '600', color: '#c4b5fd' }}>{user}</span>
                                </div>
                                <button onClick={handleLogout} style={{
                                    background: 'rgba(239,68,68,0.1)',
                                    color: '#f87171', border: '1px solid rgba(239,68,68,0.25)',
                                    borderRadius: '8px', padding: '7px 14px',
                                    font: '600 0.82rem Inter, sans-serif',
                                    cursor: 'pointer', transition: 'all 0.2s'
                                }}
                                onMouseEnter={e => { e.target.style.background = 'rgba(239,68,68,0.2)'; e.target.style.borderColor = 'rgba(239,68,68,0.4)'; }}
                                onMouseLeave={e => { e.target.style.background = 'rgba(239,68,68,0.1)'; e.target.style.borderColor = 'rgba(239,68,68,0.25)'; }}>
                                    Logout
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <Link to="/login" style={{
                                textDecoration: 'none', padding: '8px 18px', borderRadius: '8px',
                                fontSize: '0.85rem', fontWeight: '600', color: '#94a3b8',
                                border: '1px solid rgba(99,102,241,0.25)', transition: 'all 0.2s'
                            }}>
                                Login
                            </Link>
                            <Link to="/register" style={{
                                textDecoration: 'none', padding: '8px 18px', borderRadius: '8px',
                                fontSize: '0.85rem', fontWeight: '700', color: 'white',
                                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                boxShadow: '0 4px 12px rgba(99,102,241,0.35)', transition: 'all 0.2s'
                            }}>
                                Register
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
