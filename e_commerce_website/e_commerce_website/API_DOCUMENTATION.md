# E-Commerce API Documentation

## Base URL
```
http://localhost:8080/api
```

## Products API

### 1. Create Product
**POST** `/products`

**Request Body:**
```json
{
  "title": "Essence Mascara Lash Princess",
  "description": "The Essence Mascara Lash Princess is a popular mascara known for its volumizing and lengthening effects.",
  "category": "beauty",
  "price": 9.99,
  "discountPercentage": 10.48,
  "rating": 2.56,
  "stock": 99,
  "tags": ["beauty", "mascara"],
  "brand": "Essence",
  "sku": "BEA-ESS-ESS-001",
  "weight": 4,
  "dimensions": {
    "width": 15.14,
    "height": 13.08,
    "depth": 22.99
  },
  "warrantyInformation": "1 week warranty",
  "shippingInformation": "Ships in 3-5 business days",
  "availabilityStatus": "In Stock",
  "reviews": [
    {
      "rating": 3,
      "comment": "Would not recommend!",
      "date": "2025-04-30T09:41:02.053Z",
      "reviewerName": "Eleanor Collins",
      "reviewerEmail": "eleanor.collins@x.dummyjson.com"
    }
  ],
  "returnPolicy": "No return policy",
  "minimumOrderQuantity": 48,
  "meta": {
    "createdAt": "2025-04-30T09:41:02.053Z",
    "updatedAt": "2025-04-30T09:41:02.053Z",
    "barcode": "5784719087687",
    "qrCode": "https://cdn.dummyjson.com/public/qr-code.png"
  },
  "images": [
    "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/1.webp"
  ],
  "thumbnail": "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp"
}
```

**Response:** `201 Created`
```json
{
  "id": 1,
  "title": "Essence Mascara Lash Princess",
  "description": "The Essence Mascara Lash Princess is a popular mascara...",
  "category": "beauty",
  "price": 9.99,
  "discountPercentage": 10.48,
  "rating": 2.56,
  "stock": 99,
  "tags": ["beauty", "mascara"],
  "brand": "Essence",
  "sku": "BEA-ESS-ESS-001",
  "weight": 4,
  "dimensions": {
    "width": 15.14,
    "height": 13.08,
    "depth": 22.99
  },
  "warrantyInformation": "1 week warranty",
  "shippingInformation": "Ships in 3-5 business days",
  "availabilityStatus": "In Stock",
  "reviews": [
    {
      "id": 1,
      "rating": 3,
      "comment": "Would not recommend!",
      "date": "2025-04-30T09:41:02.053Z",
      "reviewerName": "Eleanor Collins",
      "reviewerEmail": "eleanor.collins@x.dummyjson.com"
    }
  ],
  "returnPolicy": "No return policy",
  "minimumOrderQuantity": 48,
  "meta": {
    "createdAt": "2025-04-30T09:41:02.053Z",
    "updatedAt": "2025-04-30T09:41:02.053Z",
    "barcode": "5784719087687",
    "qrCode": "https://cdn.dummyjson.com/public/qr-code.png"
  },
  "images": [
    "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/1.webp"
  ],
  "thumbnail": "https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp"
}
```

### 2. Create Multiple Products
**POST** `/products/batch`

**Request Body:**
```json
[
  {
    "title": "Product 1",
    "description": "Description 1",
    "category": "beauty",
    "price": 9.99,
    "stock": 99,
    "brand": "Essence",
    "images": ["https://example.com/image1.jpg"],
    "thumbnail": "https://example.com/thumb1.jpg"
  },
  {
    "title": "Product 2",
    "description": "Description 2",
    "category": "electronics",
    "price": 199.99,
    "stock": 50,
    "brand": "Samsung",
    "images": ["https://example.com/image2.jpg"],
    "thumbnail": "https://example.com/thumb2.jpg"
  }
]
```

**Response:** `201 Created`
```json
[
  {
    "id": 1,
    "title": "Product 1",
    ...
  },
  {
    "id": 2,
    "title": "Product 2",
    ...
  }
]
```

### 3. Get Product by ID
**GET** `/products/{id}`

**Example:** `GET /api/products/1`

**Response:** `200 OK`
```json
{
  "id": 1,
  "title": "Essence Mascara Lash Princess",
  ...
}
```

### 4. Get All Products (Paginated)
**GET** `/products/paged?page=0&size=20`

**Query Parameters:**
- `page` (default: 0) - Page number (0-indexed)
- `size` (default: 20) - Page size

**Example:** `GET /api/products/paged?page=0&size=20`

**Response:** `200 OK`
```json
{
  "content": [
    {
      "id": 1,
      "title": "Product 1",
      ...
    },
    {
      "id": 2,
      "title": "Product 2",
      ...
    }
  ],
  "pageNumber": 0,
  "pageSize": 20,
  "totalElements": 100,
  "totalPages": 5,
  "first": true,
  "last": false
}
```

### 5. Filter Products (Criteria API)
**POST** `/products/filter?page=0&size=20`

**Query Parameters:**
- `page` (default: 0) - Page number
- `size` (default: 20) - Page size

**Request Body:**
```json
{
  "title": "mascara",
  "category": "beauty",
  "brand": "Essence",
  "minPrice": 5.0,
  "maxPrice": 50.0,
  "minRating": 2.0,
  "maxRating": 5.0,
  "minStock": 10,
  "maxStock": 100,
  "sku": "BEA-ESS-ESS-001",
  "tag": "beauty",
  "availabilityStatus": "In Stock"
}
```

**Response:** `200 OK`
```json
{
  "content": [
    {
      "id": 1,
      "title": "Essence Mascara Lash Princess",
      ...
    }
  ],
  "pageNumber": 0,
  "pageSize": 20,
  "totalElements": 1,
  "totalPages": 1,
  "first": true,
  "last": true
}
```

### 6. Update Product
**PUT** `/products/{id}`

**Request Body:** (All fields optional)
```json
{
  "title": "Updated Title",
  "price": 19.99,
  "stock": 50
}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "title": "Updated Title",
  "price": 19.99,
  "stock": 50,
  ...
}
```

### 7. Delete Product
**DELETE** `/products/{id}`

**Example:** `DELETE /api/products/1`

**Response:** `204 No Content`

---

## Brands API

### 1. Create Brand
**POST** `/brands`

**Request Body:**
```json
{
  "name": "Essence"
}
```

**Response:** `201 Created`
```json
{
  "id": 1,
  "name": "Essence"
}
```

### 2. Get Brand by ID
**GET** `/brands/{id}`

**Response:** `200 OK`
```json
{
  "id": 1,
  "name": "Essence"
}
```

### 3. Get All Brands
**GET** `/brands`

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "name": "Essence"
  },
  {
    "id": 2,
    "name": "Samsung"
  }
]
```

### 4. Update Brand
**PUT** `/brands/{id}`

**Request Body:**
```json
{
  "name": "Updated Brand Name"
}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "name": "Updated Brand Name"
}
```

### 5. Delete Brand
**DELETE** `/brands/{id}`

**Response:** `204 No Content`

---

## Categories API

### 1. Create Category
**POST** `/categories`

**Request Body:**
```json
{
  "name": "beauty"
}
```

**Response:** `201 Created`
```json
{
  "id": 1,
  "name": "beauty"
}
```

### 2. Get Category by ID
**GET** `/categories/{id}`

**Response:** `200 OK`
```json
{
  "id": 1,
  "name": "beauty"
}
```

### 3. Get All Categories
**GET** `/categories`

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "name": "beauty"
  },
  {
    "id": 2,
    "name": "electronics"
  }
]
```

### 4. Update Category
**PUT** `/categories/{id}`

**Request Body:**
```json
{
  "name": "Updated Category Name"
}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "name": "Updated Category Name"
}
```

### 5. Delete Category
**DELETE** `/categories/{id}`

**Response:** `204 No Content`

---

## Features

### Redis Caching
- All GET operations are cached in Redis (port 6379)
- Cache is automatically evicted on CREATE, UPDATE, DELETE operations
- Cache keys:
  - Products: `products::#{id}`, `products::page_#{page}_#{size}`
  - Brands: `brands::#{id}`, `brands::all`
  - Categories: `categories::#{id}`, `categories::all`

### Criteria API Filtering
- Advanced filtering using JPA Criteria API
- Supports filtering by:
  - Title (partial match, case-insensitive)
  - Category (exact match, case-insensitive)
  - Brand (exact match, case-insensitive)
  - Price range (min/max)
  - Rating range (min/max)
  - Stock range (min/max)
  - SKU (exact match)
  - Tag (exact match)
  - Availability Status (exact match, case-insensitive)

### Automatic Entity Creation
- When creating a product, if category or brand doesn't exist, they are automatically created
- No need to create category/brand separately before creating products

---

## Error Responses

### 404 Not Found
```json
{
  "timestamp": "2025-04-30T09:41:02.053Z",
  "status": 404,
  "error": "Not Found",
  "message": "Product with ID 999 not found",
  "path": "/api/products/999"
}
```

### 400 Bad Request
```json
{
  "timestamp": "2025-04-30T09:41:02.053Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/api/products"
}
```

### 409 Conflict
```json
{
  "timestamp": "2025-04-30T09:41:02.053Z",
  "status": 409,
  "error": "Conflict",
  "message": "Product with SKU BEA-ESS-ESS-001 already exists",
  "path": "/api/products"
}
```

---

## Example cURL Commands

### Create Product
```bash
curl -X POST http://localhost:8080/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Essence Mascara Lash Princess",
    "description": "The Essence Mascara Lash Princess...",
    "category": "beauty",
    "price": 9.99,
    "stock": 99,
    "brand": "Essence",
    "sku": "BEA-ESS-ESS-001",
    "images": ["https://example.com/image1.jpg"],
    "thumbnail": "https://example.com/thumb1.jpg"
  }'
```

### Get All Products (Paginated)
```bash
curl http://localhost:8080/api/products/paged?page=0&size=20
```

### Filter Products
```bash
curl -X POST "http://localhost:8080/api/products/filter?page=0&size=20" \
  -H "Content-Type: application/json" \
  -d '{
    "category": "beauty",
    "minPrice": 5.0,
    "maxPrice": 50.0
  }'
```

### Get Product by ID
```bash
curl http://localhost:8080/api/products/1
```

### Update Product
```bash
curl -X PUT http://localhost:8080/api/products/1 \
  -H "Content-Type: application/json" \
  -d '{
    "price": 19.99,
    "stock": 50
  }'
```

### Delete Product
```bash
curl -X DELETE http://localhost:8080/api/products/1
```

---

## Notes

1. All timestamps are in ISO 8601 format (UTC)
2. All prices are in decimal format
3. Images and thumbnails should be valid URLs
4. Category and Brand are automatically created if they don't exist when creating a product
5. Redis caching improves performance for frequently accessed data
6. Criteria API filtering supports complex queries with multiple conditions
7. Pagination is 0-indexed (first page is page 0)
