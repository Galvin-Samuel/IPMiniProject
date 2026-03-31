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

    useEffect(() => {
        fetchCart();
    }, []);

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
            <div className="p-6 max-w-3xl mx-auto text-center mt-10">
                <h2 className="text-2xl font-bold mb-4">Your Cart</h2>
                <p className="mb-4">Your cart is empty. Browse products.</p>
                <Link to="/products" className="text-blue-600 hover:underline">Continue Shopping</Link>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-3xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Your Cart</h2>
                <Link to="/products" className="text-blue-600 hover:underline">Continue Shopping</Link>
            </div>
            
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-100">
                        <tr>
                            <th className="p-3 border-b">Product</th>
                            <th className="p-3 border-b">Price</th>
                            <th className="p-3 border-b">Qty</th>
                            <th className="p-3 border-b">Total</th>
                            <th className="p-3 border-b text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map(item => (
                            <tr key={item.productId} className="border-b">
                                <td className="p-3">{item.productName}</td>
                                <td className="p-3">₹{item.price.toLocaleString()}</td>
                                <td className="p-3">{item.quantity}</td>
                                <td className="p-3">₹{(item.price * item.quantity).toLocaleString()}</td>
                                <td className="p-3 text-center">
                                    <button 
                                        onClick={() => handleRemove(item.productId)}
                                        className="text-red-500 hover:text-red-700">
                                        Remove
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="mt-4 flex justify-between items-center">
                <button 
                    onClick={handleClearCart} 
                    className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-700">
                    Clear Cart
                </button>
                <div className="text-xl font-bold text-right mt-4">
                    Grand Total: ₹{totalAmount.toLocaleString()}
                </div>
            </div>
        </div>
    );
};

export default CartPage;
