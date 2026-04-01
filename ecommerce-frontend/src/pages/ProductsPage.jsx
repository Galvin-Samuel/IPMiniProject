import React, { useState, useEffect } from 'react';
import { getAllProducts, getProductsByCategory } from '../api/productApi';
import { addToCart, getCart } from '../api/cartApi';
import { setCart } from '../store/cartSlice';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

const categoryIcons = {
    Electronics: '⚡', Clothing: '👗', Books: '📚', Food: '🍕',
    Sports: '🏋️', Beauty: '💄', Home: '🏠', Toys: '🧸',
    Default: '📦'
};

const getCategoryIcon = (cat) => categoryIcons[cat] || categoryIcons.Default;

const ProductsPage = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [activeCategory, setActiveCategory] = useState('All');
    const [addedId, setAddedId] = useState(null);
    const [loading, setLoading] = useState(true);

    const { isLoggedIn } = useSelector(state => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => { fetchAllProducts(); }, []);

    const fetchAllProducts = async () => {
        setLoading(true);
        try {
            const { data } = await getAllProducts();
            setProducts(data);
            const uniqueCategories = [...new Set(data.map(p => p.category))];
            setCategories(uniqueCategories);
        } catch (error) {
            console.error('Failed to fetch products', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCategoryClick = async (category) => {
        setActiveCategory(category);
        setLoading(true);
        try {
            if (category === 'All') {
                const { data } = await getAllProducts();
                setProducts(data);
            } else {
                const { data } = await getProductsByCategory(category);
                setProducts(data);
            }
        } catch (error) {
            console.error('Failed to fetch products', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = async (product) => {
        if (!isLoggedIn) { navigate('/login'); return; }
        try {
            await addToCart({ productId: product.id, productName: product.name, price: product.price, quantity: 1 });
            const { data } = await getCart();
            dispatch(setCart({ items: data.items }));
            setAddedId(product.id);
            setTimeout(() => setAddedId(null), 1500);
        } catch (error) {
            console.error('Failed to add to cart', error);
        }
    };

    return (
        <div className="page-wrapper">
            {/* Page Header */}
            <div style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '8px' }}>
                    <span className="gradient-text">Explore Products</span>
                </h1>
                <p style={{ color: '#64748b', fontSize: '0.92rem' }}>
                    {products.length} product{products.length !== 1 ? 's' : ''} available
                </p>
            </div>

            {/* Category Filter */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '28px' }}>
                {['All', ...categories].map(cat => (
                    <button
                        key={cat}
                        onClick={() => handleCategoryClick(cat)}
                        className={`cat-pill ${activeCategory === cat ? 'active' : ''}`}
                    >
                        {cat !== 'All' && <span style={{ marginRight: '4px' }}>{getCategoryIcon(cat)}</span>}
                        {cat}
                    </button>
                ))}
            </div>

            {/* Loading State */}
            {loading ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} style={{
                            background: 'rgba(15,23,48,0.6)', borderRadius: '16px',
                            border: '1px solid rgba(99,102,241,0.1)', padding: '24px', height: '220px',
                            animation: 'pulse 1.5s ease-in-out infinite'
                        }} />
                    ))}
                </div>
            ) : products.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">🔍</div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#94a3b8', marginBottom: '8px' }}>No products found</h3>
                    <p style={{ color: '#475569', fontSize: '0.9rem' }}>Try selecting a different category</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                    {products.map((product, idx) => (
                        <div key={product.id} className="glass-card animate-fade-in-up"
                            style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', animationDelay: `${idx * 0.05}s` }}>
                            {/* Product Icon & Category */}
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                                    <div style={{
                                        width: '48px', height: '48px', borderRadius: '12px',
                                        background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.15))',
                                        border: '1px solid rgba(99,102,241,0.2)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem'
                                    }}>{getCategoryIcon(product.category)}</div>
                                    <span className="badge badge-purple">{product.category}</span>
                                </div>

                                <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#f1f5f9', marginBottom: '8px', lineHeight: '1.3' }}>
                                    {product.name}
                                </h3>
                                <p style={{ fontSize: '0.83rem', color: '#64748b', lineHeight: '1.5', marginBottom: '16px', minHeight: '40px' }}>
                                    {product.description}
                                </p>
                            </div>

                            <div>
                                {/* Stock Indicator */}
                                {product.stock !== undefined && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
                                        <div style={{
                                            width: '6px', height: '6px', borderRadius: '50%',
                                            background: product.stock > 10 ? '#10b981' : product.stock > 0 ? '#f59e0b' : '#ef4444'
                                        }} />
                                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                            {product.stock > 10 ? 'In Stock' : product.stock > 0 ? `Only ${product.stock} left` : 'Out of Stock'}
                                        </span>
                                    </div>
                                )}

                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                                    <div>
                                        <span style={{ fontSize: '0.72rem', color: '#475569', fontWeight: '600' }}>PRICE</span>
                                        <div style={{ fontSize: '1.4rem', fontWeight: '800', color: '#a78bfa', letterSpacing: '-0.02em' }}>
                                            ₹{product.price.toLocaleString('en-IN')}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleAddToCart(product)}
                                        className="btn-primary"
                                        style={{ flex: '1', padding: '10px 16px', fontSize: '0.85rem' }}
                                    >
                                        {addedId === product.id ? '✓ Added!' : '+ Add to Cart'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <style>{`
                @keyframes pulse {
                    0%, 100% { opacity: 0.5; }
                    50% { opacity: 0.8; }
                }
            `}</style>
        </div>
    );
};

export default ProductsPage;
