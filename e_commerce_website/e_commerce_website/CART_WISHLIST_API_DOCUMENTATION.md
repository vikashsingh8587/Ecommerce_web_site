# Cart and Wishlist API Documentation

## Base URL
```
http://localhost:8080/api
```

---

## User Endpoints

### 1. Create User
**POST** `/api/users`

**Request Body:**
```json
{
  "email": "user@example.com",
  "username": "johndoe",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "address": "123 Main St, City, Country"
}
```

**Response:** `201 Created`
```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "johndoe",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "address": "123 Main St, City, Country"
}
```

### 2. Get User by ID
**GET** `/api/users/{id}`

**Response:** `200 OK`
```json
{
  "id": 1,
  "email": "user@example.com",
  "username": "johndoe",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "address": "123 Main St, City, Country"
}
```

### 3. Get All Users
**GET** `/api/users`

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "email": "user@example.com",
    "username": "johndoe",
    "firstName": "John",
    "lastName": "Doe",
    "phoneNumber": "+1234567890",
    "address": "123 Main St, City, Country"
  }
]
```

### 4. Get User by Email
**GET** `/api/users/email/{email}`

### 5. Get User by Username
**GET** `/api/users/username/{username}`

### 6. Update User
**PUT** `/api/users/{id}`

**Request Body:**
```json
{
  "email": "newemail@example.com",
  "username": "newusername",
  "password": "newpassword123",
  "firstName": "Jane",
  "lastName": "Doe",
  "phoneNumber": "+9876543210",
  "address": "456 Oak Ave, City, Country"
}
```

### 7. Delete User
**DELETE** `/api/users/{id}`

**Response:** `204 No Content`

---

## Cart Endpoints

### 1. Get Cart by User ID
**GET** `/api/carts/user/{userId}`

**Response:** `200 OK`
```json
{
  "id": 1,
  "userId": 1,
  "cartItems": [
    {
      "id": 1,
      "productId": 1,
      "product": {
        "id": 1,
        "title": "Essence Mascara Lash Princess",
        "price": 9.99,
        "images": ["https://..."],
        "thumbnail": "https://..."
      },
      "quantity": 2,
      "priceAtTime": 9.99,
      "subtotal": 19.98
    }
  ],
  "totalItems": 2,
  "totalPrice": 19.98,
  "createdAt": "2025-01-15T10:30:00",
  "updatedAt": "2025-01-15T10:30:00"
}
```

### 2. Get Cart by Cart ID
**GET** `/api/carts/{cartId}`

### 3. Add Item to Cart
**POST** `/api/carts/user/{userId}/items`

**Request Body:**
```json
{
  "productId": 1,
  "quantity": 2
}
```

**Response:** `201 Created`
```json
{
  "id": 1,
  "userId": 1,
  "cartItems": [
    {
      "id": 1,
      "productId": 1,
      "product": { ... },
      "quantity": 2,
      "priceAtTime": 9.99,
      "subtotal": 19.98
    }
  ],
  "totalItems": 2,
  "totalPrice": 19.98,
  "createdAt": "2025-01-15T10:30:00",
  "updatedAt": "2025-01-15T10:30:00"
}
```

**Note:** If the product already exists in cart, quantity will be added to existing quantity.

### 4. Update Cart Item Quantity
**PUT** `/api/carts/user/{userId}/items/{cartItemId}`

**Request Body:**
```json
{
  "quantity": 5
}
```

**Response:** `200 OK` (Updated cart)

### 5. Remove Item from Cart
**DELETE** `/api/carts/user/{userId}/items/{cartItemId}`

**Response:** `200 OK` (Updated cart)

### 6. Clear Cart
**DELETE** `/api/carts/user/{userId}`

**Response:** `200 OK` (Empty cart)

---

## Wishlist Endpoints

### 1. Get Wishlist by User ID
**GET** `/api/wishlists/user/{userId}`

**Response:** `200 OK`
```json
{
  "id": 1,
  "userId": 1,
  "wishlistItems": [
    {
      "id": 1,
      "productId": 1,
      "product": {
        "id": 1,
        "title": "Essence Mascara Lash Princess",
        "price": 9.99,
        "images": ["https://..."],
        "thumbnail": "https://..."
      },
      "addedAt": "2025-01-15T10:30:00"
    }
  ],
  "totalItems": 1,
  "createdAt": "2025-01-15T10:30:00",
  "updatedAt": "2025-01-15T10:30:00"
}
```

### 2. Get Wishlist by Wishlist ID
**GET** `/api/wishlists/{wishlistId}`

### 3. Add Item to Wishlist
**POST** `/api/wishlists/user/{userId}/items`

**Request Body:**
```json
{
  "productId": 1
}
```

**Response:** `201 Created`
```json
{
  "id": 1,
  "userId": 1,
  "wishlistItems": [
    {
      "id": 1,
      "productId": 1,
      "product": { ... },
      "addedAt": "2025-01-15T10:30:00"
    }
  ],
  "totalItems": 1,
  "createdAt": "2025-01-15T10:30:00",
  "updatedAt": "2025-01-15T10:30:00"
}
```

**Note:** If product already exists in wishlist, returns error `WishlistItemAlreadyExistsException`.

### 4. Remove Item from Wishlist
**DELETE** `/api/wishlists/user/{userId}/items/{wishlistItemId}`

**Response:** `200 OK` (Updated wishlist)

### 5. Clear Wishlist
**DELETE** `/api/wishlists/user/{userId}`

**Response:** `200 OK` (Empty wishlist)

### 6. Check if Product is in Wishlist
**GET** `/api/wishlists/user/{userId}/check/{productId}`

**Response:** `200 OK`
```json
true
```
or
```json
false
```

---

## Error Responses

All endpoints return standard error responses:

**404 Not Found:**
```json
{
  "timestamp": "2025-01-15T10:30:00",
  "status": 404,
  "error": "Not Found",
  "message": "User with ID 999 not found",
  "path": "/api/users/999"
}
```

**400 Bad Request:**
```json
{
  "timestamp": "2025-01-15T10:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/api/carts/user/1/items"
}
```

**409 Conflict:**
```json
{
  "timestamp": "2025-01-15T10:30:00",
  "status": 409,
  "error": "Conflict",
  "message": "Product already exists in wishlist",
  "path": "/api/wishlists/user/1/items"
}
```

---

## Example Usage

### Complete Flow: Create User → Add to Cart → Add to Wishlist

1. **Create User:**
```bash
POST http://localhost:8080/api/users
{
  "email": "test@example.com",
  "username": "testuser",
  "password": "password123"
}
```
Response: User ID = 1

2. **Add Product to Cart:**
```bash
POST http://localhost:8080/api/carts/user/1/items
{
  "productId": 1,
  "quantity": 2
}
```

3. **Get Cart:**
```bash
GET http://localhost:8080/api/carts/user/1
```

4. **Add Product to Wishlist:**
```bash
POST http://localhost:8080/api/wishlists/user/1/items
{
  "productId": 1
}
```

5. **Get Wishlist:**
```bash
GET http://localhost:8080/api/wishlists/user/1
```

6. **Check if Product in Wishlist:**
```bash
GET http://localhost:8080/api/wishlists/user/1/check/1
```

---

## Notes

- **Automatic Cart/Wishlist Creation:** When a user is created, a cart and wishlist are automatically created for them.
- **Stock Validation:** When adding items to cart, the system validates stock availability.
- **Duplicate Prevention:** 
  - Cart: If product exists, quantity is added to existing quantity
  - Wishlist: If product exists, returns error
- **Caching:** All operations use Redis/in-memory caching for better performance.
- **Cascading:** Deleting a user will automatically delete their cart and wishlist.

