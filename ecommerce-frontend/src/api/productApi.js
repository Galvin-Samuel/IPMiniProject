import axiosInstance from './axiosInstance';

export const getAllProducts = async () => {
    return await axiosInstance.get('/products');
};

export const getProductsByCategory = async (category) => {
    return await axiosInstance.get(`/products/category/${category}`);
};

export const addProduct = async (data) => {
    return await axiosInstance.post('/products', data);
};

export const deleteProduct = async (id) => {
    return await axiosInstance.delete(`/products/${id}`);
};
