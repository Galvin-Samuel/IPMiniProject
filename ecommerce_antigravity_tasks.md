# E-Commerce Full Stack Web Application — Anti-Gravity Task File
### Subject: Internet Programming (UCS3462) | Exercise 10 | Batch 2024-2028
### Stack: React + Redux (Frontend) | Spring Boot (Backend) | MongoDB (Database)

---

## Project Overview

Build a simple E-Commerce web application where:
- **Customers** can register, log in, browse products, add to cart, and view their cart.
- **Admins** can add and delete products.
- **Redux** manages cart state on the frontend.
- **JWT** secures the backend APIs.
- **MongoDB** stores users, products, and carts.

Keep all code simple, readable, and directly mapped to syllabus topics. No over-engineering.

---

## PHASE 1 — Backend: Spring Boot Setup

### Task 1.1 — Create the Spring Boot Project

Create a new Spring Boot Maven project with the following configuration:
- **Project name:** `ecommerce-backend`
- **Java version:** 17
- **Dependencies to add in `pom.xml`:**
  - `spring-boot-starter-web` — for REST Controllers
  - `spring-boot-starter-data-mongodb` — for MongoDB access
  - `spring-boot-starter-security` — for authentication
  - `io.jsonwebtoken:jjwt-api:0.11.5` — for JWT
  - `io.jsonwebtoken:jjwt-impl:0.11.5` — for JWT
  - `io.jsonwebtoken:jjwt-jackson:0.11.5` — for JWT
  - `spring-boot-starter-test` — for testing

Create the main application class `EcommerceApplication.java` inside `src/main/java/com/ecommerce/`.

In `src/main/resources/application.properties`, add:
```
spring.data.mongodb.uri=mongodb://localhost:27017/ecommercedb
spring.data.mongodb.database=ecommercedb
jwt.secret=ecommerce_secret_key_for_jwt_signing_2024
jwt.expiration=86400000
server.port=8080
```

**Test 1.1:** Run the application. It should start on port 8080 with no errors. Verify with: `curl http://localhost:8080` — you should get a 401 or 403 (Spring Security is active), not a connection error.

---

### Task 1.2 — Create MongoDB Models (Data Layer)

Create the following model classes inside `src/main/java/com/ecommerce/model/`:

**User.java**
- Annotate with `@Document(collection = "users")`
- Fields: `String id`, `String username`, `String email`, `String password`, `String role` (values: "CUSTOMER" or "ADMIN")
- Add `@Id` on `id`

**Product.java**
- Annotate with `@Document(collection = "products")`
- Fields: `String id`, `String name`, `String description`, `double price`, `int stock`, `String category`
- Add `@Id` on `id`

**CartItem.java** (a plain class, not a document — it will be embedded)
- Fields: `String productId`, `String productName`, `double price`, `int quantity`

**Cart.java**
- Annotate with `@Document(collection = "carts")`
- Fields: `String id`, `String userId`, `List<CartItem> items`
- Add `@Id` on `id`

**Test 1.2:** Add a `@SpringBootTest` test class `ModelTest.java`. Create a `User` object, set its fields, and assert that `getRole()` returns "CUSTOMER". Run `mvn test` — it should pass.

---

### Task 1.3 — Create MongoDB Repositories (Database Layer)

Create the following repository interfaces inside `src/main/java/com/ecommerce/repository/`:

**UserRepository.java**
- Extend `MongoRepository<User, String>`
- Add method: `Optional<User> findByUsername(String username)`
- Add method: `boolean existsByEmail(String email)`

**ProductRepository.java**
- Extend `MongoRepository<Product, String>`
- Add method: `List<Product> findByCategory(String category)`

**CartRepository.java**
- Extend `MongoRepository<Cart, String>`
- Add method: `Optional<Cart> findByUserId(String userId)`

These are all interfaces — Spring Data MongoDB will implement them automatically. No code body needed.

**Test 1.3:** Write a `@DataMongoTest` test `RepositoryTest.java`. Save a `Product` using `productRepository.save(...)`, then call `productRepository.findAll()` and assert the list is not empty. Run `mvn test`.

---

### Task 1.4 — JWT Utility and Security Configuration

Create `src/main/java/com/ecommerce/security/` package.

**JwtUtil.java**
- Method `String generateToken(String username)` — creates a JWT signed with the secret from `application.properties`, with expiry of 24 hours
- Method `String extractUsername(String token)` — parses the JWT and returns the subject
- Method `boolean validateToken(String token)` — returns true if token is valid and not expired

**JwtFilter.java** (extends `OncePerRequestFilter`)
- In `doFilterInternal`: read the `Authorization` header, extract Bearer token, validate it using `JwtUtil`, and set the `SecurityContextHolder` authentication if valid.

**SecurityConfig.java** (annotate with `@Configuration` and `@EnableWebSecurity`)
- Create a `SecurityFilterChain` bean
- Permit all requests to: `POST /api/auth/**` and `GET /api/products/**`
- Require authentication for all other requests
- Add `JwtFilter` before `UsernamePasswordAuthenticationFilter`
- Disable CSRF (this is a stateless REST API)
- Set session management to `STATELESS`
- Enable CORS for `http://localhost:3000`

**Test 1.4:** Start the application. Run:
- `curl http://localhost:8080/api/products` → should return 200 (public endpoint)
- `curl http://localhost:8080/api/cart` → should return 401 (protected endpoint, no token)

---

### Task 1.5 — Auth Controller (Register and Login)

Create `src/main/java/com/ecommerce/controller/AuthController.java`
- Annotate with `@RestController` and `@RequestMapping("/api/auth")`

Create simple DTO classes in `src/main/java/com/ecommerce/dto/`:
- `RegisterRequest.java` — fields: `username`, `email`, `password`, `role`
- `LoginRequest.java` — fields: `username`, `password`
- `AuthResponse.java` — fields: `String token`, `String username`, `String role`

**POST `/api/auth/register`**
- Accept `@RequestBody RegisterRequest`
- Hash the password using `BCryptPasswordEncoder` before saving
- Save the new `User` to MongoDB using `UserRepository`
- Return a success message: `"User registered successfully"`
- If username already exists, return HTTP 400 with message `"Username already taken"`

**POST `/api/auth/login`**
- Accept `@RequestBody LoginRequest`
- Find user by username from `UserRepository`
- Use `BCryptPasswordEncoder.matches()` to verify password
- If valid, generate a JWT using `JwtUtil` and return `AuthResponse` with token, username, role
- If invalid, return HTTP 401 with message `"Invalid credentials"`

**Test 1.5:** Use curl or Postman:
```
POST http://localhost:8080/api/auth/register
Body: { "username": "alice", "email": "alice@test.com", "password": "pass123", "role": "CUSTOMER" }
→ Expected: "User registered successfully"

POST http://localhost:8080/api/auth/login
Body: { "username": "alice", "password": "pass123" }
→ Expected: { "token": "eyJ...", "username": "alice", "role": "CUSTOMER" }
```

---

### Task 1.6 — Product Controller (CRUD)

Create `src/main/java/com/ecommerce/controller/ProductController.java`
- Annotate with `@RestController` and `@RequestMapping("/api/products")`

**GET `/api/products`** — Public
- Return all products from `ProductRepository.findAll()`

**GET `/api/products/{id}`** — Public
- Return single product by ID. Return 404 if not found.

**GET `/api/products/category/{category}`** — Public
- Return products filtered by category

**POST `/api/products`** — Protected (Admin only)
- Accept `@RequestBody Product`
- Save and return the saved product
- Check that the authenticated user has role "ADMIN"; if not, return 403

**DELETE `/api/products/{id}`** — Protected (Admin only)
- Delete product by ID
- Return 200 with message `"Product deleted"`
- Check admin role; return 403 if not admin

To check the role in controllers, inject `HttpServletRequest` and read the `SecurityContextHolder` to get the username, then look up their role from `UserRepository`.

**Test 1.6:** 
```
GET http://localhost:8080/api/products  → 200, empty list []

POST http://localhost:8080/api/products  (with Admin JWT in Authorization header)
Body: { "name": "Laptop", "description": "Gaming laptop", "price": 75000, "stock": 10, "category": "Electronics" }
→ Expected: saved product with generated id

GET http://localhost:8080/api/products  → 200, list with 1 product
```

---

### Task 1.7 — Cart Controller

Create `src/main/java/com/ecommerce/controller/CartController.java`
- Annotate with `@RestController` and `@RequestMapping("/api/cart")`
- All endpoints are protected (require JWT)

A helper method `getCurrentUserId(HttpServletRequest request)` should:
1. Read the JWT from the Authorization header
2. Extract the username using `JwtUtil`
3. Find the user in MongoDB and return their ID

**GET `/api/cart`**
- Get the cart for the currently logged-in user
- If no cart exists, return an empty cart (with empty items list)

**POST `/api/cart/add`**
- Accept `@RequestBody CartItem` (productId, productName, price, quantity)
- Find the user's cart from MongoDB (create new Cart if it doesn't exist)
- If the product already exists in the cart, increase quantity
- Otherwise, add the new CartItem to the list
- Save and return the updated cart

**DELETE `/api/cart/remove/{productId}`**
- Remove the item with the given productId from the user's cart
- Save and return the updated cart

**DELETE `/api/cart/clear`**
- Clear all items in the user's cart
- Save and return the empty cart

**Test 1.7:**
```
First, login as alice and get JWT token.

POST http://localhost:8080/api/cart/add  (with alice's JWT)
Body: { "productId": "<id from task 1.6>", "productName": "Laptop", "price": 75000, "quantity": 1 }
→ Expected: cart with 1 item

GET http://localhost:8080/api/cart  (with alice's JWT)
→ Expected: same cart with 1 item

DELETE http://localhost:8080/api/cart/remove/<productId>  (with alice's JWT)
→ Expected: cart with 0 items
```

---

## PHASE 2 — Frontend: React + Redux Setup

### Task 2.1 — Create the React Application

Create a new React app:
```
npx create-react-app ecommerce-frontend
cd ecommerce-frontend
```

Install the required packages:
```
npm install redux react-redux @reduxjs/toolkit axios react-router-dom
```

Clean up the default files: remove `App.test.js`, `logo.svg`, `reportWebVitals.js`. Keep `App.js`, `index.js`, `index.css`.

Replace `index.css` with basic styles:
```css
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: Arial, sans-serif; background: #f5f5f5; color: #333; }
```

**Test 2.1:** Run `npm start`. The app should open at `http://localhost:3000` with a blank or default page. No errors in the console.

---

### Task 2.2 — Redux Store Setup (Unit V — Redux)

Create the folder structure:
```
src/
  store/
    index.js
    authSlice.js
    cartSlice.js
  components/
  pages/
```

**`src/store/authSlice.js`**
- Use `createSlice` from `@reduxjs/toolkit`
- State shape: `{ user: null, token: null, isLoggedIn: false }`
- Actions:
  - `loginSuccess(state, action)` — sets `user`, `token`, `isLoggedIn: true` from `action.payload`
  - `logout(state)` — resets all fields to null/false
- Export the actions and the reducer

**`src/store/cartSlice.js`**
- Use `createSlice`
- State shape: `{ items: [], totalAmount: 0 }`
- Actions:
  - `setCart(state, action)` — replaces items with `action.payload.items`, recalculates `totalAmount`
  - `clearCart(state)` — resets to empty
- A helper function `calculateTotal(items)` returns the sum of `item.price * item.quantity`
- Export the actions and the reducer

**`src/store/index.js`**
- Create the Redux store using `configureStore`
- Register both reducers: `auth: authReducer`, `cart: cartReducer`
- Export the store

**`src/index.js`** — Wrap `<App />` inside `<Provider store={store}>` and `<BrowserRouter>`

**Test 2.2:** In `App.js`, temporarily add `import { useSelector } from 'react-redux'` and `const cart = useSelector(state => state.cart)`. Open browser console — there should be no Redux errors.

---

### Task 2.3 — Axios API Service

Create `src/api/axiosInstance.js`:
- Create an Axios instance with `baseURL: 'http://localhost:8080/api'`
- Add a request interceptor that reads the token from the Redux store (or from `localStorage`) and attaches it as `Authorization: Bearer <token>` header on every request

Create `src/api/authApi.js`:
- `registerUser(data)` — POST to `/auth/register`
- `loginUser(data)` — POST to `/auth/login`

Create `src/api/productApi.js`:
- `getAllProducts()` — GET `/products`
- `getProductsByCategory(category)` — GET `/products/category/{category}`
- `addProduct(data)` — POST `/products`
- `deleteProduct(id)` — DELETE `/products/{id}`

Create `src/api/cartApi.js`:
- `getCart()` — GET `/cart`
- `addToCart(item)` — POST `/cart/add`
- `removeFromCart(productId)` — DELETE `/cart/remove/{productId}`
- `clearCart()` — DELETE `/cart/clear`

Store the JWT token in `localStorage` under the key `token` on login, and read it from there in the Axios interceptor.

**Test 2.3:** No UI test yet. Just verify no import errors when the app starts.

---

### Task 2.4 — Register and Login Pages (Unit I — HTML Forms + Unit V — React)

Create `src/pages/RegisterPage.jsx`:

- A form with fields: Username, Email, Password, Role (a `<select>` with options "CUSTOMER" and "ADMIN")
- On submit:
  1. Call `registerUser()` from `authApi.js`
  2. On success, show an alert "Registration successful! Please login." and redirect to `/login`
  3. On error, show the error message
- Use `useState` for form field values and an error message string
- Add basic inline CSS or className styles to make the form readable (centered card, labeled inputs)

Create `src/pages/LoginPage.jsx`:

- A form with fields: Username, Password
- On submit:
  1. Call `loginUser()` from `authApi.js`
  2. On success:
     - Dispatch `loginSuccess({ user: username, token, role })` to Redux
     - Save token to `localStorage`
     - If role is "ADMIN", redirect to `/admin`
     - If role is "CUSTOMER", redirect to `/products`
  3. On error, show "Invalid credentials"
- Use `useState` for field values

**Test 2.4:** Set up temporary routes in `App.js`:
```jsx
<Route path="/register" element={<RegisterPage />} />
<Route path="/login" element={<LoginPage />} />
```
Visit `http://localhost:3000/register`, fill the form, submit. Then visit `/login`, log in. Check browser console — Redux state should show `isLoggedIn: true` and token should appear in `localStorage`.

---

### Task 2.5 — Navbar Component

Create `src/components/Navbar.jsx`:

- Read Redux state: `const { isLoggedIn, user } = useSelector(state => state.auth)`
- Read cart: `const { items } = useSelector(state => state.cart)`
- Display:
  - App title "ShopEasy" on the left (links to `/products`)
  - If logged in: show "Hello, {username}" | "Cart ({items.length})" link to `/cart` | "Logout" button
  - If not logged in: show "Login" and "Register" links
- Logout button should dispatch `logout()` and `clearCart()`, remove token from `localStorage`, then redirect to `/login`
- Style with a simple horizontal flexbox bar (dark background, white text)

Add `<Navbar />` to the top of the return in `App.js` so it appears on all pages.

**Test 2.5:** Log in, verify the navbar shows your username and cart count. Click Logout — navbar should revert to showing Login/Register links.

---

### Task 2.6 — Products Page (Customer View)

Create `src/pages/ProductsPage.jsx`:

- On component mount (use `useEffect`), call `getAllProducts()` and store the result in a `useState` array
- Display products as a grid of cards. Each card shows:
  - Product name
  - Category
  - Price (formatted as ₹XX,XXX)
  - Description
  - An "Add to Cart" button
- The "Add to Cart" button should:
  1. Call `addToCart({ productId, productName, price, quantity: 1 })` from `cartApi.js`
  2. Then call `getCart()` and dispatch `setCart()` to update Redux
  3. Show a brief "Added!" message on the button for 1 second
- Add a category filter: a row of buttons for unique categories. Clicking a category calls `getProductsByCategory()` and updates the displayed list. A "All" button resets the filter.
- Use `useSelector` to check if the user is logged in. If not logged in, the "Add to Cart" button should redirect to `/login`.

**Test 2.6:** Visit `/products`. All products should load. Click a category filter — only that category's products should show. Click "Add to Cart" (while logged in) — the cart count in the navbar should increase by 1.

---

### Task 2.7 — Cart Page

Create `src/pages/CartPage.jsx`:

- On mount, call `getCart()` and dispatch `setCart()` to load the latest cart from the backend
- Display each cart item as a row:
  - Product name | Price | Quantity | Item total (price × quantity) | "Remove" button
- Show the **total amount** at the bottom (read from Redux `cart.totalAmount`)
- "Remove" button calls `removeFromCart(productId)`, then refreshes the cart
- "Clear Cart" button calls `clearCart()` from the API, then dispatches `clearCart()` to Redux
- If the cart is empty, show "Your cart is empty. Browse products."
- Add a "Continue Shopping" link back to `/products`

**Test 2.7:** Add two different products to the cart. Visit `/cart`. Both items should appear with correct totals. Remove one — it should disappear. Clear cart — all items should be gone and the "empty" message should appear.

---

### Task 2.8 — Admin Page

Create `src/pages/AdminPage.jsx`:

- This page is only accessible when the logged-in user has role "ADMIN"
- Add a route guard: if `role !== 'ADMIN'`, redirect to `/products`
- Display two sections:

**Section 1 — Add Product Form:**
- Fields: Name, Description, Price, Stock, Category
- On submit, call `addProduct(data)` and then refresh the product list
- Show success or error message

**Section 2 — Product List (Admin View):**
- On mount, load all products with `getAllProducts()`
- Display each product in a table: Name | Category | Price | Stock | Delete button
- Delete button calls `deleteProduct(id)` and refreshes the list

**Test 2.8:** Log in as an Admin user. Navigate to `/admin`. Add a new product (e.g., "Headphones", Electronics, ₹2000, stock 50). It should appear in the table and on the products page. Delete it — it should disappear from both.

---

### Task 2.9 — React Router: Full Routing Setup (Unit V — React Router)

Update `src/App.js` to set up all routes cleanly:

```
/               → Redirect to /products
/register       → RegisterPage
/login          → LoginPage
/products       → ProductsPage
/cart           → CartPage (protected: redirect to /login if not logged in)
/admin          → AdminPage (protected: redirect to /products if not ADMIN)
*               → A simple "404 - Page Not Found" message
```

Create a `ProtectedRoute` component in `src/components/ProtectedRoute.jsx`:
- Takes `allowedRole` as a prop (optional)
- Reads `isLoggedIn` and `role` from Redux
- If not logged in, redirects to `/login`
- If `allowedRole` is set and doesn't match, redirects to `/products`
- Otherwise, renders the child component

Use `<ProtectedRoute>` to wrap `/cart` and `/admin` routes.

On app load (`useEffect` in `App.js`), check if a token exists in `localStorage`. If it does, decode the username from the token (use `jwtDecode` from the `jwt-decode` package — install it: `npm install jwt-decode`) and dispatch `loginSuccess` to restore session.

**Test 2.9:**
- Visit `/cart` while logged out → should redirect to `/login`
- Log in as CUSTOMER, visit `/admin` → should redirect to `/products`
- Refresh the page while logged in → Redux state should be restored from localStorage (still logged in, cart link still visible in Navbar)

---

### Task 2.10 — Styling with Tailwind CSS (Unit I — Tailwind CSS)

Install Tailwind CSS:
```
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

Configure `tailwind.config.js`:
```js
content: ["./src/**/*.{js,jsx}"]
```

Add to `src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

Apply Tailwind classes to the following (replace any existing inline styles):

**Navbar:**
- `bg-gray-800 text-white px-6 py-3 flex justify-between items-center`
- Links: `text-white hover:text-yellow-300 mx-3`

**Products Page — Cards:**
- Card wrapper: `grid grid-cols-1 md:grid-cols-3 gap-6 p-6`
- Each card: `bg-white rounded-lg shadow p-4 flex flex-col justify-between`
- Button: `bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 mt-3`

**Cart Page:**
- Table wrapper: `p-6 max-w-3xl mx-auto`
- Total section: `text-xl font-bold text-right mt-4`

**Login/Register Forms:**
- Form wrapper: `max-w-md mx-auto mt-16 bg-white rounded-lg shadow p-8`
- Input fields: `w-full border rounded px-3 py-2 mt-1 mb-4`
- Submit button: `w-full bg-green-600 text-white py-2 rounded hover:bg-green-700`

**Admin Page:**
- Add Product form: `bg-white p-6 rounded shadow max-w-lg mb-8`
- Table: `w-full border-collapse` with `th` styled as `bg-gray-100 p-2 border`

**Test 2.10:** Run `npm start`. Browse all pages — they should look clean, responsive, and consistent. Resize the browser window — the product grid should collapse from 3 columns to 1 column on mobile (responsive grid).

---

## PHASE 3 — Integration Testing

### Task 3.1 — End-to-End Customer Flow Test

Perform this full flow manually:

1. Start MongoDB locally (port 27017)
2. Start Spring Boot backend (`mvn spring-boot:run`) — runs on port 8080
3. Start React frontend (`npm start`) — runs on port 3000
4. Open `http://localhost:3000`

**Test Steps:**
1. Click Register → create account with role "CUSTOMER" (username: `testuser`, password: `test123`)
2. Click Login → log in as `testuser`
3. Navbar shows "Hello, testuser" and "Cart (0)"
4. Products page loads — all products from MongoDB are shown
5. Click a category filter — only matching products show
6. Click "Add to Cart" on a product — cart count becomes 1
7. Click "Add to Cart" on a second product — cart count becomes 2
8. Click "Cart" link — cart page shows 2 items, correct total
9. Remove one item — cart shows 1 item, updated total
10. Click Logout — navbar resets, cart is cleared

**Expected Result:** All 10 steps work without errors.

---

### Task 3.2 — End-to-End Admin Flow Test

**Test Steps:**
1. Register a new user with role "ADMIN" (username: `adminuser`, password: `admin123`)
2. Log in as `adminuser`
3. Navbar shows "Hello, adminuser"
4. Navigate to `/admin` (or click if a link is added to the Navbar for Admins)
5. Fill in the Add Product form: Name="Wireless Mouse", Category="Electronics", Price=1500, Stock=30, Description="Ergonomic wireless mouse"
6. Submit — the product appears in the table below the form
7. Navigate to `/products` — the new product should appear in the product grid
8. Go back to `/admin`
9. Click Delete on the "Wireless Mouse" row — it should disappear from the table
10. Navigate to `/products` — the product should no longer appear

**Expected Result:** All 10 steps work without errors.

---

### Task 3.3 — Spring Boot Unit Test

In the backend, create `src/test/java/com/ecommerce/ProductControllerTest.java`:

Use `@SpringBootTest` and `@AutoConfigureMockMvc`.

Write the following tests:
1. `testGetAllProducts_returnsOk()` — GET `/api/products` without any token → expect HTTP 200
2. `testAddProduct_withoutAuth_returns401()` — POST `/api/products` without token → expect HTTP 401
3. `testRegisterAndLogin()` — POST to `/api/auth/register` then POST to `/api/auth/login` → expect a non-null token in the response body

Run with `mvn test`. All 3 tests should pass.

---

## PHASE 4 — Final Cleanup and README

### Task 4.1 — Final Code Cleanup

1. Remove all `console.log` debug statements from the frontend
2. Remove any unused imports
3. Make sure all API error states are handled gracefully (show user-friendly messages, not raw error objects)
4. Make sure the app doesn't crash if the backend is offline — show "Unable to connect to server" instead

### Task 4.2 — Create README.md

Create a `README.md` at the root of both `ecommerce-frontend/` and `ecommerce-backend/`.

**ecommerce-backend/README.md** should include:
- How to run: `mvn spring-boot:run`
- MongoDB requirement: local instance on port 27017
- API endpoints list (brief)

**ecommerce-frontend/README.md** should include:
- How to run: `npm install` then `npm start`
- Backend must be running at `http://localhost:8080`
- Pages list and their routes

---

## Syllabus Concept Coverage Map

| Syllabus Unit | Concept | Where Used in This Project |
|---|---|---|
| Unit I — HTML & CSS | HTML Forms | Register, Login, Add Product forms |
| Unit I — HTML & CSS | Tailwind CSS Typography | All page headings, labels |
| Unit I — HTML & CSS | Tailwind CSS Box Model | Cards, form containers, padding |
| Unit I — HTML & CSS | Tailwind CSS Responsive Design | `md:grid-cols-3` product grid |
| Unit I — HTML & CSS | Tailwind CSS Animation | Button hover states |
| Unit II — TypeScript | (Conceptual equivalent in JS) | Type-safe Redux state shapes |
| Unit III — Servlet | HTTP Request/Response | All REST API calls (GET, POST, DELETE) |
| Unit III — Servlet | Session/Cookie | JWT token stored in localStorage |
| Unit IV — Spring Boot | Rest Controllers | AuthController, ProductController, CartController |
| Unit IV — Spring Boot | MongoDB / CRUD Repository | UserRepository, ProductRepository, CartRepository |
| Unit IV — Spring Boot | Configuration | application.properties, SecurityConfig |
| Unit IV — Spring Boot | Testing | ProductControllerTest |
| Unit V — ReactJS | React Components | Navbar, ProductCard, CartPage, AdminPage |
| Unit V — ReactJS | useState Hook | Form fields, product list, cart items |
| Unit V — ReactJS | useEffect Hook | Fetch on mount in ProductsPage, CartPage |
| Unit V — ReactJS | React Router | All page navigation, ProtectedRoute |
| Unit V — ReactJS | Redux | Cart state, Auth state, cartSlice, authSlice |
| Unit V — ReactJS | Spring Boot Integration | Axios API service, JWT header injection |

---

*End of Task File — Exercise 10: E-Commerce Full Stack Web Application*
