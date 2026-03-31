import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    items: [],
    totalAmount: 0
};

const calculateTotal = (items) => {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0);
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        setCart(state, action) {
            state.items = action.payload.items || [];
            state.totalAmount = calculateTotal(state.items);
        },
        clearCart(state) {
            state.items = [];
            state.totalAmount = 0;
        }
    }
});

export const { setCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
