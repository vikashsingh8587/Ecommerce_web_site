# Products JSON Generator

## Overview
This directory contains scripts and files to generate 100 products with real Unsplash image URLs for your e-commerce database.

## Files
- `products_100.json` - Partial JSON file with 25 products (manually created)
- `generate_100_products.py` - Python script to generate complete 100 products JSON

## How to Use

### Option 1: Use the Python Script (Recommended)
1. Make sure you have Python installed
2. Run the script:
   ```bash
   python generate_100_products.py
   ```
3. This will generate `products_100_complete.json` with all 100 products

### Option 2: Use the Partial JSON File
- The `products_100.json` file contains 25 products as a starting point
- You can manually add more products following the same structure

## Product Structure
Each product follows this JSON structure:
```json
{
  "name": "Product Name",
  "description": "Product description",
  "price": 999.99,
  "stockQuantity": 50,
  "sku": "UNIQUE-SKU-CODE",
  "isActive": true,
  "categoryName": "Category",
  "categoryDescription": "Category description",
  "subcategoryName": "Subcategory",
  "subcategoryDescription": "Subcategory description",
  "brandName": "Brand",
  "brandDescription": "Brand description",
  "brandLogoUrl": "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=200",
  "imageUrls": [
    "https://images.unsplash.com/photo-XXX?w=800",
    "https://images.unsplash.com/photo-YYY?w=800",
    "https://images.unsplash.com/photo-ZZZ?w=800",
    "https://images.unsplash.com/photo-AAA?w=800",
    "https://images.unsplash.com/photo-BBB?w=800"
  ]
}
```

## Categories Covered
- Electronics (Smartphones, Laptops, Audio, Cameras, Gaming)
- Clothing (Footwear, T-Shirts, Jeans, Jackets, Watches)
- Home & Garden (Furniture, Kitchen, Decor)
- Sports (Fitness, Outdoor)
- Books
- Beauty & Personal Care
- Toys & Games
- Food & Beverages
- Health & Wellness

## Importing to Database
Once you have the JSON file, you can use the batch endpoint:
```bash
POST /api/products/batch
```
Send the entire JSON array in the request body.

## Note
All image URLs are real Unsplash URLs that will load actual product images. Each product has 5 different images showing various angles/views of the product.

