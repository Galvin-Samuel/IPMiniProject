import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logout } from '../store/authSlice';
import { clearCart } from '../store/cartSlice';

const Navbar = () => {
    const { isLoggedIn, user, role } = useSelector(state => state.auth);
    const { items } = useSelector(state => state.cart);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogout = () => {
        dispatch(logout());
        dispatch(clearCart());
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <nav className="bg-gray-800 text-white px-6 py-3 flex justify-between items-center">
            <div className="font-bold text-xl">
                <Link to="/products" className="text-white hover:text-yellow-300 mx-3">ShopEasy</Link>
            </div>
            
            <div className="flex items-center">
                {isLoggedIn ? (
                    <>
                        {role === 'ADMIN' && (
                            <Link to="/admin" className="text-white hover:text-yellow-300 mx-3">Admin Panel</Link>
                        )}
                        <span className="mx-3">Hello, {user}</span>
                        <Link to="/cart" className="text-white hover:text-yellow-300 mx-3">
                            Cart ({items.length})
                        </Link>
                        <button onClick={handleLogout} className="text-white hover:text-yellow-300 mx-3">
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="text-white hover:text-yellow-300 mx-3">Login</Link>
                        <Link to="/register" className="text-white hover:text-yellow-300 mx-3">Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
