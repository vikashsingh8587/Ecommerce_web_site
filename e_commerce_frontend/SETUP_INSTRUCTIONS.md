# Setup Instructions

## Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Spring Boot backend running on http://localhost:8080

## Installation Steps

1. **Navigate to the frontend directory:**
   ```bash
   cd C:\Spring_FOlder\e_commerce_frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

4. **Open your browser:**
   The app will automatically open at http://localhost:3000

## Features Implemented

✅ **Navbar**
- Login, Register, About Us buttons (UI only)
- Cart and Wishlist icons (UI only)
- Responsive design

✅ **Homepage**
- Hero carousel with 7 Unsplash images (auto-swap)
- Subcategory grid (shows 8 subcategories)
- "View All Subcategories" link
- Popular Categories carousel (shows 10-12 categories)
- "Check All Products" button

✅ **Products Page**
- Smart filter sidebar (filter by names)
- Product grid display
- Pagination
- Click on product card → Product detail page

✅ **Product Detail Page**
- Image carousel (all product images)
- Product information (name, description, price, etc.)
- Buy Now button
- Add to Cart button
- Add to Wishlist button

✅ **Filtering**
- Filter by product name
- Filter by category name
- Filter by subcategory name
- Filter by brand name
- Filter by price range
- Filter by stock quantity
- Active products toggle

## API Integration

The frontend connects to your Spring Boot backend at:
- Base URL: `http://localhost:8080/api`
- All endpoints from your backend are integrated

## Notes

- Login, Register, Cart, and Wishlist buttons are UI-only (no functionality yet)
- All product images use Unsplash URLs
- Light color scheme throughout
- Fully responsive design


