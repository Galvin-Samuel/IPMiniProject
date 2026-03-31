import axiosInstance from './axiosInstance';

export const getCart = async () => {
    return await axiosInstance.get('/cart');
};

export const addToCart = async (item) => {
    return await axiosInstance.post('/cart/add', item);
};

export const removeFromCart = async (productId) => {
    return await axiosInstance.delete(`/cart/remove/${productId}`);
};

export const clearCart = async () => {
    return await axiosInstance.delete('/cart/clear');
};
