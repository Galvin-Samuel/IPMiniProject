import React, { useState, useEffect } from 'react';
import { getAllProducts, getProductsByCategory } from '../api/productApi';
import { addToCart, getCart } from '../api/cartApi';
import { setCart } from '../store/cartSlice';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

const ProductsPage = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [addedId, setAddedId] = useState(null);
    
    const { isLoggedIn } = useSelector(state => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        fetchAllProducts();
    }, []);

    const fetchAllProducts = async () => {
        try {
            const { data } = await getAllProducts();
            setProducts(data);
            
            // Extract unique categories
            const uniqueCategories = [...new Set(data.map(p => p.category))];
            setCategories(uniqueCategories);
        } catch (error) {
            console.error('Failed to fetch products', error);
        }
    };

    const handleCategoryClick = async (category) => {
        if (category === 'All') {
            fetchAllProducts();
        } else {
            try {
                const { data } = await getProductsByCategory(category);
                setProducts(data);
            } catch (error) {
                console.error('Failed to fetch category products', error);
            }
        }
    };

    const handleAddToCart = async (product) => {
        if (!isLoggedIn) {
            navigate('/login');
            return;
        }

        try {
            await addToCart({ 
                productId: product.id, 
                productName: product.name, 
                price: product.price, 
                quantity: 1 
            });
            
            const { data } = await getCart();
            dispatch(setCart({ items: data.items }));
            
            setAddedId(product.id);
            setTimeout(() => setAddedId(null), 1000);
        } catch (error) {
            console.error('Failed to add to cart', error);
        }
    };

    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold mb-4">Products</h2>
            
            {/* Category Filter */}
            <div className="mb-6 flex gap-2 flex-wrap">
                <button 
                    onClick={() => handleCategoryClick('All')} 
                    className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300">
                    All
                </button>
                {categories.map(cat => (
                    <button 
                        key={cat} 
                        onClick={() => handleCategoryClick(cat)} 
                        className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300">
                        {cat}
                    </button>
                ))}
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6">
                {products.length === 0 ? <p>No products found.</p> : products.map(product => (
                    <div key={product.id} className="bg-white rounded-lg shadow p-4 flex flex-col justify-between">
                        <div>
                            <h3 className="font-bold text-lg">{product.name}</h3>
                            <p className="text-sm text-gray-500 mb-2">{product.category}</p>
                            <p className="text-sm mb-4">{product.description}</p>
                        </div>
                        <div>
                            <p className="font-bold text-xl mb-2">₹{product.price.toLocaleString()}</p>
                            <button 
                                onClick={() => handleAddToCart(product)} 
                                className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 mt-3 transition duration-200">
                                {addedId === product.id ? 'Added!' : 'Add to Cart'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProductsPage;
