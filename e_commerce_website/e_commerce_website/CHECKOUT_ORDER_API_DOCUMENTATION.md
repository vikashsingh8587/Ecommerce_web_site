# Checkout and Order API Documentation

## Base URL
```
http://localhost:8080/api
```

---

## Checkout Flow

The checkout flow follows these steps:
1. **Get Checkout Summary** - Get cart total, addresses, and pricing breakdown
2. **Select/Add Address** - Manage shipping addresses
3. **Create Order** - Convert cart to order
4. **Process Payment** - Complete payment with selected method

---

## Address Endpoints

### 1. Get All Addresses
**GET** `/api/addresses`

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "userId": 1,
    "fullName": "Harshil Pujari",
    "phoneNumber": "+1234567890",
    "addressLine1": "123 Main St",
    "addressLine2": "Apt 4B",
    "city": "Mumbai",
    "state": "Maharashtra",
    "postalCode": "400001",
    "country": "India",
    "isDefault": true,
    "addressType": "SHIPPING",
    "createdAt": "2025-01-15T10:30:00",
    "updatedAt": "2025-01-15T10:30:00"
  }
]
```

### 2. Add Address
**POST** `/api/addresses`

**Request Body:**
```json
{
  "fullName": "Harshil Pujari",
  "phoneNumber": "+1234567890",
  "addressLine1": "123 Main St",
  "addressLine2": "Apt 4B",
  "city": "Mumbai",
  "state": "Maharashtra",
  "postalCode": "400001",
  "country": "India",
  "isDefault": true,
  "addressType": "SHIPPING"
}
```

**Response:** `201 Created`
```json
{
  "id": 1,
  "userId": 1,
  "fullName": "Harshil Pujari",
  "phoneNumber": "+1234567890",
  "addressLine1": "123 Main St",
  "addressLine2": "Apt 4B",
  "city": "Mumbai",
  "state": "Maharashtra",
  "postalCode": "400001",
  "country": "India",
  "isDefault": true,
  "addressType": "SHIPPING",
  "createdAt": "2025-01-15T10:30:00",
  "updatedAt": "2025-01-15T10:30:00"
}
```

### 3. Update Address
**PUT** `/api/addresses/{addressId}`

**Request Body:**
```json
{
  "fullName": "Harshil Pujari",
  "city": "Pune",
  "isDefault": true
}
```

**Response:** `200 OK` (Updated address)

### 4. Delete Address
**DELETE** `/api/addresses/{addressId}`

**Response:** `204 No Content`

### 5. Get Address by ID
**GET** `/api/addresses/{addressId}`

**Response:** `200 OK` (Address object)

### 6. Set Default Address
**PUT** `/api/addresses/{addressId}/default`

**Response:** `200 OK` (Updated address)

---

## Order Endpoints

### 1. Get Checkout Summary
**GET** `/api/orders/checkout/summary`

**Response:** `200 OK`
```json
{
  "cart": {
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
  },
  "subtotal": 19.98,
  "shippingCost": 50.0,
  "tax": 3.60,
  "totalAmount": 73.58,
  "addresses": [
    {
      "id": 1,
      "fullName": "Harshil Pujari",
      "phoneNumber": "+1234567890",
      "addressLine1": "123 Main St",
      "city": "Mumbai",
      "state": "Maharashtra",
      "postalCode": "400001",
      "country": "India",
      "isDefault": true
    }
  ]
}
```

### 2. Create Order
**POST** `/api/orders`

**Request Body:**
```json
{
  "shippingAddressId": 1,
  "billingAddressId": 1,
  "notes": "Please deliver before 5 PM"
}
```

**Response:** `201 Created`
```json
{
  "id": 1,
  "orderNumber": "ORD-1705312200000-123",
  "userId": 1,
  "shippingAddress": {
    "id": 1,
    "fullName": "Harshil Pujari",
    "phoneNumber": "+1234567890",
    "addressLine1": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "postalCode": "400001",
    "country": "India"
  },
  "billingAddress": {
    "id": 1,
    "fullName": "Harshil Pujari",
    "phoneNumber": "+1234567890",
    "addressLine1": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "postalCode": "400001",
    "country": "India"
  },
  "orderItems": [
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
  "shipping": {
    "id": 1,
    "orderId": 1,
    "carrier": "Standard Shipping",
    "trackingNumber": "TRK-1705312200000-1234",
    "status": "PENDING",
    "estimatedDeliveryDate": "2025-01-20T10:30:00",
    "createdAt": "2025-01-15T10:30:00"
  },
  "payment": {
    "id": 1,
    "orderId": 1,
    "amount": 73.58,
    "paymentMethod": null,
    "status": "PENDING",
    "transactionId": "TXN-1705312200000-5678",
    "createdAt": "2025-01-15T10:30:00"
  },
  "subtotal": 19.98,
  "shippingCost": 50.0,
  "tax": 3.60,
  "totalAmount": 73.58,
  "status": "PENDING",
  "notes": "Please deliver before 5 PM",
  "createdAt": "2025-01-15T10:30:00",
  "updatedAt": "2025-01-15T10:30:00"
}
```

**Note:** After creating order, the cart is automatically cleared.

### 3. Process Payment
**POST** `/api/orders/{orderId}/payment`

**Request Body (Credit/Debit Card):**
```json
{
  "paymentMethod": "CREDIT_CARD",
  "cardLastFourDigits": "1234",
  "cardHolderName": "Harshil Pujari",
  "paymentDetails": "Visa ending in 1234"
}
```

**Request Body (UPI):**
```json
{
  "paymentMethod": "UPI",
  "upiId": "harshil@paytm",
  "paymentDetails": "UPI payment successful"
}
```

**Request Body (Cash on Delivery):**
```json
{
  "paymentMethod": "CASH_ON_DELIVERY"
}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "orderNumber": "ORD-1705312200000-123",
  "payment": {
    "id": 1,
    "orderId": 1,
    "amount": 73.58,
    "paymentMethod": "CREDIT_CARD",
    "status": "COMPLETED",
    "transactionId": "TXN-1705312200000-5678",
    "cardLastFourDigits": "1234",
    "cardHolderName": "Harshil Pujari",
    "paidAt": "2025-01-15T10:35:00"
  },
  "status": "CONFIRMED",
  ...
}
```

### 4. Get Order by ID
**GET** `/api/orders/{orderId}`

**Response:** `200 OK` (Order object)

### 5. Get All Orders
**GET** `/api/orders`

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "orderNumber": "ORD-1705312200000-123",
    "userId": 1,
    "orderItems": [...],
    "totalAmount": 73.58,
    "status": "CONFIRMED",
    "createdAt": "2025-01-15T10:30:00"
  }
]
```

### 6. Cancel Order
**PUT** `/api/orders/{orderId}/cancel`

**Response:** `200 OK` (Updated order with CANCELLED status)

**Note:** Cancelling an order restores product stock and refunds payment if completed.

---

## Payment Methods

Available payment methods:
- `CREDIT_CARD` - Credit card payment
- `DEBIT_CARD` - Debit card payment
- `UPI` - UPI payment (Google Pay, PhonePe, Paytm, etc.)
- `CASH_ON_DELIVERY` - Cash on delivery
- `NET_BANKING` - Net banking
- `WALLET` - Digital wallet

---

## Order Statuses

Order status flow:
- `PENDING` - Order created, awaiting payment
- `CONFIRMED` - Payment received, order confirmed
- `PROCESSING` - Order being prepared
- `SHIPPED` - Order shipped
- `DELIVERED` - Order delivered
- `CANCELLED` - Order cancelled
- `REFUNDED` - Order refunded

---

## Shipping Statuses

- `PENDING` - Awaiting shipment
- `PROCESSING` - Being processed
- `SHIPPED` - Shipped
- `IN_TRANSIT` - In transit
- `OUT_FOR_DELIVERY` - Out for delivery
- `DELIVERED` - Delivered
- `RETURNED` - Returned

---

## Payment Statuses

- `PENDING` - Payment pending
- `PROCESSING` - Payment processing
- `COMPLETED` - Payment completed
- `FAILED` - Payment failed
- `REFUNDED` - Payment refunded
- `CANCELLED` - Payment cancelled

---

## Complete Checkout Flow Example

### Step 1: Get Checkout Summary
```bash
GET http://localhost:8080/api/orders/checkout/summary
```

### Step 2: Add Address (if needed)
```bash
POST http://localhost:8080/api/addresses
{
  "fullName": "Harshil Pujari",
  "phoneNumber": "+1234567890",
  "addressLine1": "123 Main St",
  "city": "Mumbai",
  "state": "Maharashtra",
  "postalCode": "400001",
  "country": "India",
  "isDefault": true,
  "addressType": "SHIPPING"
}
```

### Step 3: Create Order
```bash
POST http://localhost:8080/api/orders
{
  "shippingAddressId": 1,
  "billingAddressId": 1
}
```

### Step 4: Process Payment
```bash
POST http://localhost:8080/api/orders/1/payment
{
  "paymentMethod": "UPI",
  "upiId": "harshil@paytm"
}
```

---

## Error Responses

**404 Not Found:**
```json
{
  "timestamp": "2025-01-15T10:30:00",
  "status": 404,
  "error": "Not Found",
  "message": "Address with ID 999 not found",
  "path": "/api/addresses/999"
}
```

**400 Bad Request:**
```json
{
  "timestamp": "2025-01-15T10:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Cannot create order with empty cart",
  "path": "/api/orders"
}
```

---

## Notes

- **Automatic Cart Clearing:** When an order is created, the cart is automatically cleared.
- **Stock Management:** Product stock is automatically updated when order is created and restored when order is cancelled.
- **Default Address:** Only one address can be set as default per user.
- **Order Number:** Automatically generated unique order number (format: ORD-{timestamp}-{random}).
- **Tracking Number:** Automatically generated unique tracking number (format: TRK-{timestamp}-{random}).
- **Transaction ID:** Automatically generated unique transaction ID (format: TXN-{timestamp}-{random}).
- **Tax Calculation:** 18% tax is applied on subtotal.
- **Shipping Cost:** Fixed ₹50 shipping cost (configurable in OrderService).



