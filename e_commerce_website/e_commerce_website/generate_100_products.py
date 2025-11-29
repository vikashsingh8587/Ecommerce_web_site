"""
Script to generate 100 products JSON file with real Unsplash URLs
Run this script to generate products_100_complete.json
"""
import json

# Product templates with real Unsplash image URLs
products_data = [
    # Electronics - Smartphones (5 products)
    {"name": "iPhone 15 Pro", "desc": "Latest iPhone with A17 Pro chip", "price": 999.99, "qty": 50, "sku": "IPH15PRO-128-BLK", "cat": "Electronics", "subcat": "Smartphones", "brand": "Apple", "images": ["photo-1592750475338-74b7b21085ab", "photo-1511707171634-5f897ff02aa9", "photo-1601784551446-20c9e07cdbdb", "photo-1592899677977-9c10ca588bbd", "photo-1601972602237-8c79241f8d32"]},
    {"name": "Samsung Galaxy S24 Ultra", "desc": "Premium Android smartphone with S Pen", "price": 1199.99, "qty": 35, "sku": "SGS24ULT-256-BLK", "cat": "Electronics", "subcat": "Smartphones", "brand": "Samsung", "images": ["photo-1511707171634-5f897ff02aa9", "photo-1601784551446-20c9e07cdbdb", "photo-1592899677977-9c10ca588bbd", "photo-1601972602237-8c79241f8d32", "photo-1592750475338-74b7b21085ab"]},
    {"name": "Google Pixel 8 Pro", "desc": "Flagship Android phone with Google Tensor G3", "price": 899.99, "qty": 40, "sku": "GPIX8PRO-128-WHT", "cat": "Electronics", "subcat": "Smartphones", "brand": "Google", "images": ["photo-1601972602237-8c79241f8d32", "photo-1592750475338-74b7b21085ab", "photo-1511707171634-5f897ff02aa9", "photo-1601784551446-20c9e07cdbdb", "photo-1592899677977-9c10ca588bbd"]},
    {"name": "OnePlus 12", "desc": "High-performance smartphone with Snapdragon 8 Gen 3", "price": 799.99, "qty": 45, "sku": "OP12-256-GRN", "cat": "Electronics", "subcat": "Smartphones", "brand": "OnePlus", "images": ["photo-1592899677977-9c10ca588bbd", "photo-1601972602237-8c79241f8d32", "photo-1592750475338-74b7b21085ab", "photo-1511707171634-5f897ff02aa9", "photo-1601784551446-20c9e07cdbdb"]},
    {"name": "Xiaomi 14 Pro", "desc": "Premium smartphone with Leica cameras", "price": 749.99, "qty": 30, "sku": "XM14PRO-256-BLU", "cat": "Electronics", "subcat": "Smartphones", "brand": "Xiaomi", "images": ["photo-1601784551446-20c9e07cdbdb", "photo-1592899677977-9c10ca588bbd", "photo-1601972602237-8c79241f8d32", "photo-1592750475338-74b7b21085ab", "photo-1511707171634-5f897ff02aa9"]},
    
    # Electronics - Laptops (5 products)
    {"name": "MacBook Pro 16-inch M3", "desc": "Powerful laptop with M3 chip and 16-inch display", "price": 2499.99, "qty": 25, "sku": "MBP16M3-512-SLV", "cat": "Electronics", "subcat": "Laptops", "brand": "Apple", "images": ["photo-1496181133206-80ce9b88a853", "photo-1525547719571-a2d4ac8945e2", "photo-1541807084-5c52b6b3adef", "photo-1517336714731-489689fd1ca8", "photo-1527864550417-7fd91fc51a46"]},
    {"name": "Dell XPS 15", "desc": "Premium 15-inch laptop with Intel Core i9", "price": 1999.99, "qty": 20, "sku": "DELL-XPS15-1TB-SLV", "cat": "Electronics", "subcat": "Laptops", "brand": "Dell", "images": ["photo-1525547719571-a2d4ac8945e2", "photo-1496181133206-80ce9b88a853", "photo-1541807084-5c52b6b3adef", "photo-1517336714731-489689fd1ca8", "photo-1527864550417-7fd91fc51a46"]},
    {"name": "HP Spectre x360", "desc": "2-in-1 convertible laptop with OLED touchscreen", "price": 1499.99, "qty": 30, "sku": "HP-SPX360-512-BLK", "cat": "Electronics", "subcat": "Laptops", "brand": "HP", "images": ["photo-1541807084-5c52b6b3adef", "photo-1525547719571-a2d4ac8945e2", "photo-1496181133206-80ce9b88a853", "photo-1517336714731-489689fd1ca8", "photo-1527864550417-7fd91fc51a46"]},
    {"name": "Lenovo ThinkPad X1 Carbon", "desc": "Business laptop with Intel Core i7", "price": 1799.99, "qty": 25, "sku": "LEN-TPX1C-512-BLK", "cat": "Electronics", "subcat": "Laptops", "brand": "Lenovo", "images": ["photo-1517336714731-489689fd1ca8", "photo-1525547719571-a2d4ac8945e2", "photo-1496181133206-80ce9b88a853", "photo-1541807084-5c52b6b3adef", "photo-1527864550417-7fd91fc51a46"]},
    {"name": "ASUS ROG Zephyrus G14", "desc": "Gaming laptop with AMD Ryzen 9 and NVIDIA RTX", "price": 1599.99, "qty": 15, "sku": "ASUS-ROGZ14-1TB-GRY", "cat": "Electronics", "subcat": "Laptops", "brand": "ASUS", "images": ["photo-1527864550417-7fd91fc51a46", "photo-1496181133206-80ce9b88a853", "photo-1525547719571-a2d4ac8945e2", "photo-1541807084-5c52b6b3adef", "photo-1517336714731-489689fd1ca8"]},
    
    # Electronics - Audio (5 products)
    {"name": "Sony WH-1000XM5 Headphones", "desc": "Premium noise-cancelling wireless headphones", "price": 399.99, "qty": 60, "sku": "SONY-WH1000XM5-BLK", "cat": "Electronics", "subcat": "Audio", "brand": "Sony", "images": ["photo-1505740420928-5e560c06d30e", "photo-1484704849700-f032a568e944", "photo-1545127398-14699f92334b", "photo-1572569511254-d8f925fe2cbb", "photo-1546435770-a3e426bf472b"]},
    {"name": "Bose QuietComfort 45", "desc": "Comfortable noise-cancelling headphones", "price": 329.99, "qty": 55, "sku": "BOSE-QC45-BLK", "cat": "Electronics", "subcat": "Audio", "brand": "Bose", "images": ["photo-1484704849700-f032a568e944", "photo-1505740420928-5e560c06d30e", "photo-1545127398-14699f92334b", "photo-1572569511254-d8f925fe2cbb", "photo-1546435770-a3e426bf472b"]},
    {"name": "AirPods Pro 2", "desc": "Wireless earbuds with active noise cancellation", "price": 249.99, "qty": 80, "sku": "APPLE-AIRPODSPRO2-WHT", "cat": "Electronics", "subcat": "Audio", "brand": "Apple", "images": ["photo-1572569511254-d8f925fe2cbb", "photo-1505740420928-5e560c06d30e", "photo-1484704849700-f032a568e944", "photo-1545127398-14699f92334b", "photo-1546435770-a3e426bf472b"]},
    {"name": "Sennheiser Momentum 4", "desc": "Premium wireless headphones with exceptional sound", "price": 379.99, "qty": 40, "sku": "SENN-MOM4-BLK", "cat": "Electronics", "subcat": "Audio", "brand": "Sennheiser", "images": ["photo-1545127398-14699f92334b", "photo-1505740420928-5e560c06d30e", "photo-1484704849700-f032a568e944", "photo-1572569511254-d8f925fe2cbb", "photo-1546435770-a3e426bf472b"]},
    {"name": "JBL Flip 6 Portable Speaker", "desc": "Waterproof Bluetooth speaker with powerful bass", "price": 129.99, "qty": 70, "sku": "JBL-FLIP6-BLU", "cat": "Electronics", "subcat": "Audio", "brand": "JBL", "images": ["photo-1546435770-a3e426bf472b", "photo-1505740420928-5e560c06d30e", "photo-1484704849700-f032a568e944", "photo-1545127398-14699f92334b", "photo-1572569511254-d8f925fe2cbb"]},
    
    # Electronics - Cameras (4 products)
    {"name": "Canon EOS R5 Camera", "desc": "Professional mirrorless camera with 45MP sensor", "price": 3899.99, "qty": 10, "sku": "CANON-EOSR5-BLK", "cat": "Electronics", "subcat": "Cameras", "brand": "Canon", "images": ["photo-1606983340126-99ab4feaa64a", "photo-1502920917128-1aa500764cbd", "photo-1516035069371-29a1b244cc32", "photo-1502920917128-1aa500764cbd", "photo-1606983340126-99ab4feaa64a"]},
    {"name": "Nikon Z9 Camera", "desc": "Flagship mirrorless camera with 45.7MP sensor", "price": 5499.99, "qty": 8, "sku": "NIKON-Z9-BLK", "cat": "Electronics", "subcat": "Cameras", "brand": "Nikon", "images": ["photo-1502920917128-1aa500764cbd", "photo-1606983340126-99ab4feaa64a", "photo-1516035069371-29a1b244cc32", "photo-1606983340126-99ab4feaa64a", "photo-1502920917128-1aa500764cbd"]},
    {"name": "Sony Alpha A7 IV", "desc": "Full-frame mirrorless camera with 33MP sensor", "price": 2499.99, "qty": 15, "sku": "SONY-A7IV-BLK", "cat": "Electronics", "subcat": "Cameras", "brand": "Sony", "images": ["photo-1516035069371-29a1b244cc32", "photo-1502920917128-1aa500764cbd", "photo-1606983340126-99ab4feaa64a", "photo-1502920917128-1aa500764cbd", "photo-1516035069371-29a1b244cc32"]},
    {"name": "Fujifilm X-T5", "desc": "APS-C mirrorless camera with 40MP sensor", "price": 1699.99, "qty": 20, "sku": "FUJI-XT5-BLK", "cat": "Electronics", "subcat": "Cameras", "brand": "Fujifilm", "images": ["photo-1606983340126-99ab4feaa64a", "photo-1516035069371-29a1b244cc32", "photo-1502920917128-1aa500764cbd", "photo-1516035069371-29a1b244cc32", "photo-1606983340126-99ab4feaa64a"]},
    
    # Electronics - Gaming (3 products)
    {"name": "PlayStation 5", "desc": "Next-generation gaming console with ray tracing", "price": 499.99, "qty": 50, "sku": "SONY-PS5-STD", "cat": "Electronics", "subcat": "Gaming", "brand": "Sony", "images": ["photo-1606144042614-b2417e99c4e3", "photo-1607853202273-797f1c22a38e", "photo-1606144042614-b2417e99c4e3", "photo-1607853202273-797f1c22a38e", "photo-1606144042614-b2417e99c4e3"]},
    {"name": "Xbox Series X", "desc": "Powerful gaming console with 4K gaming", "price": 499.99, "qty": 45, "sku": "MSFT-XBSX-BLK", "cat": "Electronics", "subcat": "Gaming", "brand": "Microsoft", "images": ["photo-1607853202273-797f1c22a38e", "photo-1606144042614-b2417e99c4e3", "photo-1607853202273-797f1c22a38e", "photo-1606144042614-b2417e99c4e3", "photo-1607853202273-797f1c22a38e"]},
    {"name": "Nintendo Switch OLED", "desc": "Handheld gaming console with 7-inch OLED screen", "price": 349.99, "qty": 60, "sku": "NINT-SWOLED-RED", "cat": "Electronics", "subcat": "Gaming", "brand": "Nintendo", "images": ["photo-1606144042614-b2417e99c4e3", "photo-1607853202273-797f1c22a38e", "photo-1606144042614-b2417e99c4e3", "photo-1607853202273-797f1c22a38e", "photo-1606144042614-b2417e99c4e3"]},
    
    # Clothing - Footwear (5 products)
    {"name": "Nike Air Max 270", "desc": "Comfortable running shoes with Air Max cushioning", "price": 150.00, "qty": 100, "sku": "NIKE-AM270-10-BLK", "cat": "Clothing", "subcat": "Footwear", "brand": "Nike", "images": ["photo-1542291026-7eec264c27ff", "photo-1460353581641-37baddab0fa2", "photo-1606107557195-0e29a4b5b4aa", "photo-1595950653106-6c9ebd614d3a", "photo-1608231387042-66d1773070a5"]},
    {"name": "Adidas Ultraboost 22", "desc": "Premium running shoes with Boost midsole", "price": 180.00, "qty": 90, "sku": "ADID-UB22-10-WHT", "cat": "Clothing", "subcat": "Footwear", "brand": "Adidas", "images": ["photo-1460353581641-37baddab0fa2", "photo-1542291026-7eec264c27ff", "photo-1606107557195-0e29a4b5b4aa", "photo-1595950653106-6c9ebd614d3a", "photo-1608231387042-66d1773070a5"]},
    {"name": "Jordan 1 Retro High", "desc": "Classic basketball sneakers with iconic design", "price": 170.00, "qty": 75, "sku": "NIKE-J1RETRO-10-BLK", "cat": "Clothing", "subcat": "Footwear", "brand": "Nike", "images": ["photo-1606107557195-0e29a4b5b4aa", "photo-1542291026-7eec264c27ff", "photo-1460353581641-37baddab0fa2", "photo-1595950653106-6c9ebd614d3a", "photo-1608231387042-66d1773070a5"]},
    {"name": "New Balance 990v5", "desc": "Made in USA running shoes with premium materials", "price": 185.00, "qty": 65, "sku": "NB-990V5-10-GRY", "cat": "Clothing", "subcat": "Footwear", "brand": "New Balance", "images": ["photo-1595950653106-6c9ebd614d3a", "photo-1542291026-7eec264c27ff", "photo-1460353581641-37baddab0fa2", "photo-1606107557195-0e29a4b5b4aa", "photo-1608231387042-66d1773070a5"]},
    {"name": "Vans Old Skool", "desc": "Classic skateboarding shoes with iconic side stripe", "price": 65.00, "qty": 120, "sku": "VANS-OLDSKOOL-10-BLK", "cat": "Clothing", "subcat": "Footwear", "brand": "Vans", "images": ["photo-1608231387042-66d1773070a5", "photo-1542291026-7eec264c27ff", "photo-1460353581641-37baddab0fa2", "photo-1606107557195-0e29a4b5b4aa", "photo-1595950653106-6c9ebd614d3a"]},
]

# Brand descriptions mapping
brand_descriptions = {
    "Apple": "Apple Inc. - Technology company",
    "Samsung": "Samsung Electronics - Global technology leader",
    "Google": "Google LLC - Technology and internet services",
    "OnePlus": "OnePlus Technology - Chinese smartphone manufacturer",
    "Xiaomi": "Xiaomi Corporation - Chinese electronics company",
    "Dell": "Dell Technologies - American technology corporation",
    "HP": "HP Inc. - American multinational information technology company",
    "Lenovo": "Lenovo Group - Chinese multinational technology company",
    "ASUS": "ASUS - Taiwanese multinational computer hardware company",
    "Sony": "Sony Corporation - Japanese multinational conglomerate",
    "Bose": "Bose Corporation - American audio equipment company",
    "Sennheiser": "Sennheiser - German audio company",
    "JBL": "JBL - American audio equipment manufacturer",
    "Canon": "Canon Inc. - Japanese multinational corporation",
    "Nikon": "Nikon Corporation - Japanese multinational corporation",
    "Fujifilm": "Fujifilm Holdings Corporation - Japanese conglomerate",
    "Microsoft": "Microsoft Corporation - American multinational technology corporation",
    "Nintendo": "Nintendo Co., Ltd. - Japanese video game company",
    "Nike": "Nike Inc. - American athletic footwear and apparel corporation",
    "Adidas": "Adidas AG - German multinational corporation",
    "New Balance": "New Balance Athletics, Inc. - American sports footwear and apparel company",
    "Vans": "Vans - American manufacturer of skateboarding shoes and related apparel",
}

# Category descriptions
category_descriptions = {
    "Electronics": "Electronic devices and gadgets",
    "Clothing": "Apparel and accessories",
    "Home & Garden": "Home furnishings and garden supplies",
    "Sports": "Sports equipment and outdoor gear",
    "Books": "Books and reading materials",
    "Beauty": "Beauty and personal care products",
    "Toys": "Toys and games",
    "Food": "Food and beverages",
    "Health": "Health and wellness products",
}

# Subcategory descriptions
subcategory_descriptions = {
    "Smartphones": "Mobile phones and smartphones",
    "Laptops": "Portable computers and notebooks",
    "Audio": "Headphones, speakers, and audio equipment",
    "Cameras": "Digital cameras and photography equipment",
    "Gaming": "Gaming consoles and accessories",
    "Footwear": "Shoes, sneakers, and boots",
    "T-Shirts": "T-shirts and casual tops",
    "Jeans": "Denim pants and jeans",
    "Jackets": "Outerwear and jackets",
    "Watches": "Wristwatches and timepieces",
    "Furniture": "Home and office furniture",
    "Kitchen": "Kitchen appliances and cookware",
    "Decor": "Home decoration and accessories",
    "Fitness": "Fitness equipment and accessories",
    "Outdoor": "Outdoor gear and camping equipment",
    "Novels": "Fiction and non-fiction books",
    "Skincare": "Skincare and beauty products",
    "Makeup": "Cosmetics and makeup products",
    "Board Games": "Board games and tabletop games",
    "Snacks": "Snacks and convenience foods",
    "Supplements": "Dietary supplements and vitamins",
}

def generate_product_json(product):
    """Generate JSON for a single product"""
    base_url = "https://images.unsplash.com"
    image_urls = [f"{base_url}/{img_id}?w=800" for img_id in product["images"]]
    
    return {
        "name": product["name"],
        "description": product["desc"],
        "price": product["price"],
        "stockQuantity": product["qty"],
        "sku": product["sku"],
        "isActive": True,
        "categoryName": product["cat"],
        "categoryDescription": category_descriptions.get(product["cat"], ""),
        "subcategoryName": product["subcat"],
        "subcategoryDescription": subcategory_descriptions.get(product["subcat"], ""),
        "brandName": product["brand"],
        "brandDescription": brand_descriptions.get(product["brand"], ""),
        "brandLogoUrl": f"{base_url}/photo-1611186871348-b1ce696e52c9?w=200",
        "imageUrls": image_urls
    }

# Generate all products
all_products = [generate_product_json(p) for p in products_data]

# Write to JSON file
with open("products_100_complete.json", "w") as f:
    json.dump(all_products, f, indent=2)

print(f"Generated {len(all_products)} products in products_100_complete.json")

