# E-Commerce Frontend (React + Redux)

This is the frontend client for the E-Commerce Full Stack Application.

## Technologies
- **React 19**
- **Redux Toolkit** (State Management)
- **Tailwind CSS** (Styling)
- **React Router 7** (Navigation)
- **Axios** (API Client)
- **JWT Decode** (Token Parsing)

## Prerequisites
- **Node.js** and **npm** installed.
- **E-Commerce Backend** running on `http://localhost:8080`.

## Setup & Run
1. Navigate to the `ecommerce-frontend` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the application:
   ```bash
   npm start
   ```

## Key Features
- **User Authentication:** Login and Registration (Customer/Admin).
- **Product Browsing:** View catalogs with category filtering.
- **Shopping Cart:** Add, remove, and clear items with real-time total calculation.
- **Admin Panel:** Secured panel to add and delete products for authorized administrators.
- **Responsive UI:** Built with Tailwind CSS for a clean, modern experience.
- **State Management:** Uses Redux to track auth state and cart items across pages.
