# E-Commerce Backend (Spring Boot)

This is the backend service for the E-Commerce Full Stack Application.

## Technologies
- **Java 17**
- **Spring Boot 3.2.4**
- **MongoDB** (Database)
- **Spring Security** (Authentication & Authorization)
- **JWT** (JSON Web Tokens)
- **Maven** (Build Tool)

## Prerequisites
- **Java 17** installed.
- **MongoDB** running on `localhost:27017`.
- **Maven** installed.

## Setup & Run
1. Navigate to the `ecommerce-backend` directory.
2. Build the project:
   ```bash
   ./mvnw clean install
   ```
3. Run the application:
   ```bash
   ./mvnw spring-boot:run
   ```

## API Endpoints
- **Public:**
  - `POST /api/auth/register`: Register user.
  - `POST /api/auth/login`: Login user.
  - `GET /api/products`: View all products.
  - `GET /api/products/category/{category}`: View products by category.
- **Protected (Customer/Admin):**
  - `GET /api/cart`: View cart.
  - `POST /api/cart/add`: Add item to cart.
  - `DELETE /api/cart/remove/{productId}`: Remove item from cart.
  - `DELETE /api/cart/clear`: Clear cart.
- **Admin Only:**
  - `POST /api/products`: Add new product.
  - `DELETE /api/products/{id}`: Delete product.
