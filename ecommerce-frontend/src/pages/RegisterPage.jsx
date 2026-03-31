import React, { useState } from 'react';
import { registerUser } from '../api/authApi';
import { useNavigate } from 'react-router-dom';

const RegisterPage = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        role: 'CUSTOMER'
    });
    const [errorMsg, setErrorMsg] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({...formData, [e.target.name]: e.target.value});
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await registerUser(formData);
            alert('Registration successful! Please login.');
            navigate('/login');
        } catch (error) {
            setErrorMsg(error.response?.data || 'Failed to register');
        }
    };

    return (
        <div className="max-w-md mx-auto mt-16 bg-white rounded-lg shadow p-8">
            <h2 className="text-2xl font-bold mb-6 text-center">Register</h2>
            {errorMsg && <p className="text-red-500 mb-4">{errorMsg}</p>}
            <form onSubmit={handleSubmit}>
                <label className="block mb-2">Username</label>
                <input type="text" name="username" value={formData.username} onChange={handleChange} className="w-full border rounded px-3 py-2 mt-1 mb-4" required />
                
                <label className="block mb-2">Email</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full border rounded px-3 py-2 mt-1 mb-4" required />
                
                <label className="block mb-2">Password</label>
                <input type="password" name="password" value={formData.password} onChange={handleChange} className="w-full border rounded px-3 py-2 mt-1 mb-4" required />
                
                <label className="block mb-2">Role</label>
                <select name="role" value={formData.role} onChange={handleChange} className="w-full border rounded px-3 py-2 mt-1 mb-4">
                    <option value="CUSTOMER">Customer</option>
                    <option value="ADMIN">Admin</option>
                </select>

                <button type="submit" className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 mt-2">Register</button>
            </form>
        </div>
    );
};

export default RegisterPage;
