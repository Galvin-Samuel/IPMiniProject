import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getCart, removeFromCart, clearCart as clearCartApi } from '../api/cartApi';
import { setCart, clearCart as clearCartAction } from '../store/cartSlice';
import { Link } from 'react-router-dom';

const CartPage = () => {
    const { items, totalAmount } = useSelector(state => state.cart);
    const dispatch = useDispatch();

    const fetchCart = async () => {
        try {
            const { data } = await getCart();
            dispatch(setCart({ items: data.items }));
        } catch (error) {
            console.error('Failed to load cart', error);
        }
    };

    useEffect(() => { fetchCart(); }, []);

    const handleRemove = async (productId) => {
        try {
            await removeFromCart(productId);
            fetchCart();
        } catch (error) {
            console.error('Failed to remove item', error);
        }
    };

    const handleClearCart = async () => {
        try {
            await clearCartApi();
            dispatch(clearCartAction());
        } catch (error) {
            console.error('Failed to clear cart', error);
        }
    };

    if (items.length === 0) {
        return (
            <div className="page-wrapper" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
                <div className="animate-fade-in-up" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '5rem', marginBottom: '20px', opacity: '0.4' }}>🛒</div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#94a3b8', marginBottom: '10px' }}>Your cart is empty</h2>
                    <p style={{ color: '#475569', fontSize: '0.9rem', marginBottom: '28px' }}>
                        Looks like you haven't added anything yet.
                    </p>
                    <Link to="/products" className="btn-primary" style={{ textDecoration: 'none', padding: '12px 28px', fontSize: '0.92rem' }}>
                        Start Shopping →
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="page-wrapper" style={{ maxWidth: '900px' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '4px' }}>
                        <span className="gradient-text">Your Cart</span>
                    </h1>
                    <p style={{ color: '#64748b', fontSize: '0.9rem' }}>{items.length} item{items.length !== 1 ? 's' : ''} in your cart</p>
                </div>
                <Link to="/products" style={{
                    textDecoration: 'none', color: '#818cf8', fontSize: '0.85rem', fontWeight: '600',
                    padding: '8px 16px', border: '1px solid rgba(99,102,241,0.25)', borderRadius: '8px',
                    transition: 'all 0.2s'
                }}>
                    ← Continue Shopping
                </Link>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '20px', alignItems: 'start' }}>
                {/* Cart Items */}
                <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                    {items.map((item, idx) => (
                        <div key={item.productId} style={{
                            display: 'flex', alignItems: 'center', gap: '16px',
                            padding: '18px 20px',
                            borderBottom: idx < items.length - 1 ? '1px solid rgba(99,102,241,0.1)' : 'none',
                            transition: 'background 0.2s'
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(99,102,241,0.04)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                            {/* Item Icon */}
                            <div style={{
                                width: '48px', height: '48px', borderRadius: '12px', flexShrink: 0,
                                background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.15))',
                                border: '1px solid rgba(99,102,241,0.2)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem'
                            }}>📦</div>

                            {/* Item Details */}
                            <div style={{ flex: 1 }}>
                                <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#f1f5f9', marginBottom: '4px' }}>
                                    {item.productName}
                                </h4>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                                        ₹{item.price.toLocaleString('en-IN')} × {item.quantity}
                                    </span>
                                    <span className="badge badge-purple">Qty: {item.quantity}</span>
                                </div>
                            </div>

                            {/* Item Total */}
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '1.05rem', fontWeight: '800', color: '#a78bfa' }}>
                                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                                </div>
                                <button
                                    onClick={() => handleRemove(item.productId)}
                                    style={{
                                        background: 'transparent', border: 'none', color: '#64748b',
                                        fontSize: '0.75rem', cursor: 'pointer', marginTop: '4px',
                                        transition: 'color 0.2s', fontFamily: 'Inter, sans-serif', fontWeight: '500'
                                    }}
                                    onMouseEnter={e => e.target.style.color = '#f87171'}
                                    onMouseLeave={e => e.target.style.color = '#64748b'}
                                >
                                    🗑 Remove
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Order Summary */}
                <div className="glass-card" style={{ padding: '24px', position: 'sticky', top: '80px' }}>
                    <h3 style={{ fontSize: '0.78rem', fontWeight: '700', color: '#94a3b8', marginBottom: '20px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                        Order Summary
                    </h3>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                        {items.map(item => (
                            <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.85rem', color: '#64748b', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {item.productName} ×{item.quantity}
                                </span>
                                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#e2e8f0' }}>
                                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                                </span>
                            </div>
                        ))}
                    </div>

                    <hr className="divider" style={{ margin: '16px 0' }} />

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <span style={{ fontSize: '1rem', fontWeight: '700', color: '#f1f5f9' }}>Grand Total</span>
                        <span style={{ fontSize: '1.4rem', fontWeight: '900', color: '#a78bfa' }}>
                            ₹{totalAmount.toLocaleString('en-IN')}
                        </span>
                    </div>

                    <button
                        className="btn-primary"
                        style={{ width: '100%', padding: '13px', fontSize: '0.92rem', marginBottom: '10px' }}
                    >
                        Proceed to Checkout →
                    </button>

                    <button
                        onClick={handleClearCart}
                        className="btn-ghost"
                        style={{ width: '100%', padding: '10px', textAlign: 'center' }}
                    >
                        🗑 Clear Cart
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CartPage;
