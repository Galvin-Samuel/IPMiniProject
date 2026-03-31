import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getAllProducts, addProduct, deleteProduct } from '../api/productApi';

const AdminPage = () => {
    const { role, isLoggedIn } = useSelector(state => state.auth);
    const navigate = useNavigate();
    
    const [products, setProducts] = useState([]);
    const [formData, setFormData] = useState({
        name: '', description: '', price: '', stock: '', category: ''
    });
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!isLoggedIn || role !== 'ADMIN') {
            navigate('/products');
        } else {
            fetchProducts();
        }
    }, [isLoggedIn, role, navigate]);

    const fetchProducts = async () => {
        try {
            const { data } = await getAllProducts();
            setProducts(data);
        } catch (error) {
            console.error('Failed to fetch products', error);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAddProduct = async (e) => {
        e.preventDefault();
        try {
            await addProduct({
                ...formData,
                price: parseFloat(formData.price),
                stock: parseInt(formData.stock, 10)
            });
            setMessage('Product added successfully!');
            setFormData({ name: '', description: '', price: '', stock: '', category: '' });
            fetchProducts();
        } catch (error) {
            console.error('Failed to add product', error);
            setMessage('Failed to add product.');
        }
        setTimeout(() => setMessage(''), 3000);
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
        <div className="p-6 max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold mb-6">Admin Panel</h2>
            
            {message && <p className="mb-4 text-green-600 font-bold">{message}</p>}

            <div className="bg-white p-6 rounded shadow max-w-lg mb-8">
                <h3 className="text-xl font-bold mb-4">Add New Product</h3>
                <form onSubmit={handleAddProduct}>
                    <input type="text" name="name" placeholder="Name" value={formData.name} onChange={handleChange} className="w-full border rounded px-3 py-2 mb-3" required />
                    <input type="text" name="category" placeholder="Category" value={formData.category} onChange={handleChange} className="w-full border rounded px-3 py-2 mb-3" required />
                    <input type="number" name="price" placeholder="Price" value={formData.price} onChange={handleChange} className="w-full border rounded px-3 py-2 mb-3" required />
                    <input type="number" name="stock" placeholder="Stock" value={formData.stock} onChange={handleChange} className="w-full border rounded px-3 py-2 mb-3" required />
                    <textarea name="description" placeholder="Description" value={formData.description} onChange={handleChange} className="w-full border rounded px-3 py-2 mb-3" required />
                    <button type="submit" className="bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700">Add Product</button>
                </form>
            </div>

            <div className="bg-white rounded shadow overflow-hidden">
                <h3 className="text-xl font-bold p-4 bg-gray-50 border-b">Manage Products</h3>
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="bg-gray-100 p-2 border">
                            <th className="p-3 text-left">Name</th>
                            <th className="p-3 text-left">Category</th>
                            <th className="p-3 text-left">Price</th>
                            <th className="p-3 text-left">Stock</th>
                            <th className="p-3 text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.map(p => (
                            <tr key={p.id} className="border-b hover:bg-gray-50">
                                <td className="p-3">{p.name}</td>
                                <td className="p-3">{p.category}</td>
                                <td className="p-3">₹{p.price.toLocaleString()}</td>
                                <td className="p-3">{p.stock}</td>
                                <td className="p-3 text-center">
                                    <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:text-red-700">
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminPage;
