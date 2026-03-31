import React, { useState } from 'react';
import { loginUser } from '../api/authApi';
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../store/authSlice';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [errorMsg, setErrorMsg] = useState('');
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({...formData, [e.target.name]: e.target.value});
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await loginUser(formData);
            const { token, username, role } = response.data;
            
            dispatch(loginSuccess({ user: username, token, role }));
            localStorage.setItem('token', token);
            
            if (role === 'ADMIN') {
                navigate('/admin');
            } else {
                navigate('/products');
            }
        } catch (error) {
            setErrorMsg('Invalid credentials');
        }
    };

    return (
        <div className="max-w-md mx-auto mt-16 bg-white rounded-lg shadow p-8">
            <h2 className="text-2xl font-bold mb-6 text-center">Login</h2>
            {errorMsg && <p className="text-red-500 mb-4">{errorMsg}</p>}
            <form onSubmit={handleSubmit}>
                <label className="block mb-2">Username</label>
                <input type="text" name="username" value={formData.username} onChange={handleChange} className="w-full border rounded px-3 py-2 mt-1 mb-4" required />
                
                <label className="block mb-2">Password</label>
                <input type="password" name="password" value={formData.password} onChange={handleChange} className="w-full border rounded px-3 py-2 mt-1 mb-4" required />
                
                <button type="submit" className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 mt-2">Login</button>
            </form>
        </div>
    );
};

export default LoginPage;
