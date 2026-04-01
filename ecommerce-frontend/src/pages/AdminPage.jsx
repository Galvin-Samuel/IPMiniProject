import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getAllProducts, addProduct, deleteProduct } from '../api/productApi';

const AdminPage = () => {
    const { role, isLoggedIn } = useSelector(state => state.auth);
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [formData, setFormData] = useState({ name: '', description: '', price: '', stock: '', category: '' });
    const [message, setMessage] = useState({ text: '', type: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!isLoggedIn || role !== 'ADMIN') navigate('/products');
        else fetchProducts();
    }, [isLoggedIn, role, navigate]);

    const fetchProducts = async () => {
        try {
            const { data } = await getAllProducts();
            setProducts(data);
        } catch (error) {
            console.error('Failed to fetch products', error);
        }
    };

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleAddProduct = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await addProduct({ ...formData, price: parseFloat(formData.price), stock: parseInt(formData.stock, 10) });
            setMessage({ text: '✓ Product added successfully!', type: 'success' });
            setFormData({ name: '', description: '', price: '', stock: '', category: '' });
            fetchProducts();
        } catch (error) {
            setMessage({ text: '✗ Failed to add product. Check permissions.', type: 'error' });
        } finally {
            setLoading(false);
            setTimeout(() => setMessage({ text: '', type: '' }), 3000);
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteProduct(id);
            fetchProducts();
        } catch (error) {
            console.error('Failed to delete product', error);
        }
    };

    if (role !== 'ADMIN') return null;

    return (
        <div className="page-wrapper">
            {/* Header */}
            <div style={{ marginBottom: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <div style={{
                        width: '40px', height: '40px', borderRadius: '10px',
                        background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem',
                        boxShadow: '0 4px 12px rgba(245,158,11,0.35)'
                    }}>⚙️</div>
                    <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>
                        <span className="gradient-text">Admin Panel</span>
                    </h1>
                </div>
                <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Manage your product catalog</p>
            </div>

            {/* Stats Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '32px' }}>
                {[
                    { label: 'Total Products', value: products.length, icon: '📦', color: '#6366f1' },
                    { label: 'Categories', value: [...new Set(products.map(p => p.category))].length, icon: '🏷️', color: '#8b5cf6' },
                    { label: 'Total Stock', value: products.reduce((a, p) => a + (p.stock || 0), 0), icon: '📊', color: '#10b981' },
                ].map(stat => (
                    <div key={stat.label} className="stat-card">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                            <span style={{ fontSize: '1.2rem' }}>{stat.icon}</span>
                            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                {stat.label}
                            </span>
                        </div>
                        <div style={{ fontSize: '1.8rem', fontWeight: '900', color: stat.color }}>{stat.value}</div>
                    </div>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: '24px', alignItems: 'start' }}>
                {/* Add Product Form */}
                <div className="glass-card" style={{ padding: '28px', position: 'sticky', top: '80px' }}>
                    <h2 style={{ fontSize: '1rem', fontWeight: '800', color: '#f1f5f9', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>➕</span> Add New Product
                    </h2>

                    {message.text && (
                        <div style={{
                            background: message.type === 'success' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                            border: `1px solid ${message.type === 'success' ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
                            borderRadius: '10px', padding: '12px 14px', marginBottom: '18px',
                            fontSize: '0.85rem', fontWeight: '600',
                            color: message.type === 'success' ? '#6ee7b7' : '#fca5a5'
                        }}>
                            {message.text}
                        </div>
                    )}

                    <form onSubmit={handleAddProduct}>
                        {[
                            { name: 'name', label: 'Product Name', type: 'text', placeholder: 'e.g. Gaming Laptop' },
                            { name: 'category', label: 'Category', type: 'text', placeholder: 'e.g. Electronics' },
                            { name: 'price', label: 'Price (₹)', type: 'number', placeholder: 'e.g. 45000' },
                            { name: 'stock', label: 'Stock Quantity', type: 'number', placeholder: 'e.g. 50' },
                        ].map(field => (
                            <div key={field.name} style={{ marginBottom: '14px' }}>
                                <label className="form-label">{field.label}</label>
                                <input
                                    type={field.type} name={field.name}
                                    value={formData[field.name]} onChange={handleChange}
                                    className="input-field" required placeholder={field.placeholder}
                                />
                            </div>
                        ))}

                        <div style={{ marginBottom: '20px' }}>
                            <label className="form-label">Description</label>
                            <textarea
                                name="description" value={formData.description} onChange={handleChange}
                                className="input-field" required placeholder="Describe the product..."
                                style={{ resize: 'vertical', minHeight: '80px', fontFamily: 'Inter, sans-serif' }}
                            />
                        </div>

                        <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', padding: '12px', fontSize: '0.9rem' }}>
                            {loading ? (
                                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                    <span style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                                    Adding...
                                </span>
                            ) : '+ Add Product'}
                        </button>
                    </form>
                </div>

                {/* Products Table */}
                <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                    <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(99,102,241,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <h2 style={{ fontSize: '1rem', fontWeight: '800', color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span>📋</span> Product Catalog
                        </h2>
                        <span className="badge badge-blue">{products.length} products</span>
                    </div>

                    {products.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">📦</div>
                            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>No products yet. Add one!</p>
                        </div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table className="premium-table">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Category</th>
                                        <th>Price</th>
                                        <th>Stock</th>
                                        <th style={{ textAlign: 'center' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map(p => (
                                        <tr key={p.id}>
                                            <td>
                                                <div style={{ fontWeight: '600', color: '#f1f5f9' }}>{p.name}</div>
                                                <div style={{ fontSize: '0.75rem', color: '#475569', marginTop: '2px', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {p.description}
                                                </div>
                                            </td>
                                            <td><span className="badge badge-purple">{p.category}</span></td>
                                            <td style={{ fontWeight: '700', color: '#a78bfa' }}>₹{p.price.toLocaleString('en-IN')}</td>
                                            <td>
                                                <span style={{
                                                    fontWeight: '600', fontSize: '0.85rem',
                                                    color: p.stock > 10 ? '#6ee7b7' : p.stock > 0 ? '#fbbf24' : '#f87171'
                                                }}>
                                                    {p.stock}
                                                </span>
                                            </td>
                                            <td style={{ textAlign: 'center' }}>
                                                <button onClick={() => handleDelete(p.id)} className="btn-danger" style={{ fontSize: '0.78rem', padding: '5px 12px' }}>
                                                    🗑 Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

export default AdminPage;
