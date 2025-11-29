# Spring Security API Documentation

## Overview
Spring Security has been integrated into the e-commerce backend with role-based access control. Products, categories, and brands are publicly accessible, while cart and wishlist operations require authentication.

---

## Authentication Endpoints

### 1. Register User
**POST** `/api/auth/register`

**Request Body:**
```json
{
  "email": "user@example.com",
  "username": "johndoe",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "address": "123 Main St"
}
```

**Response:** `201 Created`
```json
{
  "message": "Registration successful",
  "userId": 1,
  "username": "johndoe",
  "email": "user@example.com",
  "role": "CUSTOMER"
}
```

**Note:** 
- Cart and Wishlist are automatically created for the user upon registration
- Default role is `CUSTOMER`
- Password is encrypted using BCrypt

### 2. Login User
**POST** `/api/auth/login`

**Request Body:**
```json
{
  "username": "johndoe",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "message": "Login successful",
  "userId": 1,
  "username": "johndoe",
  "email": "user@example.com",
  "role": "CUSTOMER"
}
```

**Note:** 
- Uses HTTP Basic Authentication or Session-based authentication
- Session is created upon successful login
- Use credentials in subsequent requests

### 3. Get Current User
**GET** `/api/auth/me`

**Headers:**
```
Authorization: Basic base64(username:password)
```
OR use session cookie if using session-based auth

**Response:** `200 OK`
```json
{
  "message": "User authenticated",
  "userId": 1,
  "username": "johndoe",
  "email": "user@example.com",
  "role": "CUSTOMER"
}
```

### 4. Logout User
**POST** `/api/auth/logout`

**Response:** `200 OK`
```json
{
  "message": "Logout successful"
}
```

---

## Security Configuration

### Public Endpoints (No Authentication Required)
- `/api/products/**` - All product endpoints
- `/api/categories/**` - All category endpoints
- `/api/brands/**` - All brand endpoints
- `/api/auth/register` - User registration
- `/api/auth/login` - User login

### Protected Endpoints (Authentication Required)
- `/api/carts/**` - All cart endpoints
- `/api/wishlists/**` - All wishlist endpoints
- `/api/users/**` - All user endpoints

### Admin Only Endpoints
- `/api/admin/**` - Admin-only endpoints

---

## Updated Cart Endpoints

All cart endpoints now use the authenticated user automatically. No need to pass `userId` in the URL.

### Get Current User's Cart
**GET** `/api/carts`

**Headers:**
```
Authorization: Basic base64(username:password)
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "userId": 1,
  "cartItems": [...],
  "totalItems": 2,
  "totalPrice": 19.98
}
```

### Add Item to Cart
**POST** `/api/carts/items`

**Request Body:**
```json
{
  "productId": 1,
  "quantity": 2
}
```

### Update Cart Item
**PUT** `/api/carts/items/{cartItemId}`

**Request Body:**
```json
{
  "quantity": 5
}
```

### Remove Item from Cart
**DELETE** `/api/carts/items/{cartItemId}`

### Clear Cart
**DELETE** `/api/carts`

---

## Updated Wishlist Endpoints

All wishlist endpoints now use the authenticated user automatically.

### Get Current User's Wishlist
**GET** `/api/wishlists`

### Add Item to Wishlist
**POST** `/api/wishlists/items`

**Request Body:**
```json
{
  "productId": 1
}
```

### Remove Item from Wishlist
**DELETE** `/api/wishlists/items/{wishlistItemId}`

### Clear Wishlist
**DELETE** `/api/wishlists`

### Check if Product in Wishlist
**GET** `/api/wishlists/check/{productId}`

---

## User Roles

### ADMIN
- Username: `Kapil` (password: `kapil`)
- Username: `Diksha` (password: `diksha`)
- Created automatically on application startup
- Can access `/api/admin/**` endpoints

### CUSTOMER
- Default role for all registered users
- Can access cart and wishlist endpoints
- Cannot access admin endpoints

---

## Example Usage

### 1. Register a New User
```bash
POST http://localhost:8080/api/auth/register
Content-Type: application/json

{
  "email": "test@example.com",
  "username": "testuser",
  "password": "password123"
}
```

### 2. Login
```bash
POST http://localhost:8080/api/auth/login
Content-Type: application/json

{
  "username": "testuser",
  "password": "password123"
}
```

### 3. Add to Cart (with authentication)
```bash
POST http://localhost:8080/api/carts/items
Authorization: Basic dGVzdHVzZXI6cGFzc3dvcmQxMjM=
Content-Type: application/json

{
  "productId": 1,
  "quantity": 2
}
```

### 4. Get Cart (with authentication)
```bash
GET http://localhost:8080/api/carts
Authorization: Basic dGVzdHVzZXI6cGFzc3dvcmQxMjM=
```

---

## Important Notes

1. **Password Encryption**: All passwords are encrypted using BCrypt before storage
2. **Automatic Cart/Wishlist Creation**: When a user registers, cart and wishlist are automatically created
3. **Session Management**: Uses session-based authentication (IF_REQUIRED policy)
4. **CORS**: Configured to allow all origins for development
5. **CSRF**: Disabled for REST API (can be enabled for production with proper token handling)

---

## Frontend Integration

For frontend integration, you'll need to:
1. Store session cookie after login
2. Include credentials in API requests
3. Handle 401 Unauthorized responses
4. Redirect to login page when authentication fails

Example with axios:
```javascript
axios.post('/api/auth/login', { username, password }, { withCredentials: true })
  .then(response => {
    // Session cookie is automatically stored
    // Now you can make authenticated requests
  });
```



