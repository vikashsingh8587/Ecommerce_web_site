package com.e_commerce_website.e_commerce_website.Service.ProductReorganization;

import com.e_commerce_website.e_commerce_website.Model.Category;
import com.e_commerce_website.e_commerce_website.Model.Product;
import com.e_commerce_website.e_commerce_website.Repository.CategoryRepository;
import com.e_commerce_website.e_commerce_website.Repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

/**
 * ProductReorganizationService
 * Service to reorganize products into proper categories.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ProductReorganizationService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    // Category keywords mapping - ORDER MATTERS! More specific categories first
    // Priority: Beauty Products > Electronics > Kitchen Appliances > Groceries > Clothing
    private static final Map<String, List<String>> CATEGORY_KEYWORDS = new LinkedHashMap<>();
    
    static {
        // BEAUTY PRODUCTS - Check FIRST (most specific)
        CATEGORY_KEYWORDS.put("Beauty Products", Arrays.asList(
            "nail paint", "nail polish", "nail lacquer", "nail varnish",
            "deodorant", "antiperspirant",
            "perfume", "cologne", "fragrance",
            "makeup", "cosmetic", "beauty",
            "lipstick", "lipstick", "lip color",
            "eyeshadow", "eye shadow", "eye makeup",
            "mascara", "eyeliner", "eye liner",
            "foundation", "concealer", "blush", "bronzer", "highlighter",
            "lip gloss", "lip balm",
            "skincare", "skin care", "face cream", "face lotion",
            "moisturizer", "cleanser", "toner", "serum", "mask", "scrub",
            "shampoo", "conditioner", "hair oil", "hair serum"
        ));
        
        // ELECTRONICS - Check SECOND
        CATEGORY_KEYWORDS.put("Electronics", Arrays.asList(
            "laptop", "notebook", "macbook",
            "mobile", "smartphone", "iphone", "android phone", "cell phone",
            "charger", "charging", "power adapter", "adapter",
            "usb", "usb cable", "usb cord", "usb wire",
            "tablet", "ipad",
            "computer", "pc", "desktop",
            "electronic", "electronics",
            "headphone", "earphone", "earbuds", "ear buds",
            "speaker", "bluetooth speaker",
            "camera", "digital camera",
            "tv", "television", "smart tv",
            "monitor", "display",
            "keyboard", "mouse", "webcam",
            "battery", "power bank", "powerbank",
            "cable", "hdmi cable", "vga cable"
        ));
        
        // KITCHEN APPLIANCES - Check THIRD
        CATEGORY_KEYWORDS.put("Kitchen Appliances", Arrays.asList(
            "spatula", "spatulas",
            "juicer", "juice maker",
            "mixer", "hand mixer", "stand mixer",
            "grinder", "food grinder", "spice grinder",
            "kitchen", "kitchen appliance", "kitchen utensil",
            "utensil", "utensils",
            "knife", "knives", "kitchen knife",
            "fork", "spoon", "tablespoon", "teaspoon",
            "pan", "frying pan", "saucepan",
            "pot", "cooking pot", "soup pot",
            "cooker", "pressure cooker", "rice cooker",
            "microwave", "microwave oven",
            "oven", "toaster oven",
            "blender", "food blender",
            "toaster", "bread toaster",
            "kettle", "electric kettle", "water kettle",
            "coffee maker", "coffee machine",
            "chopper", "food chopper",
            "peeler", "vegetable peeler",
            "grater", "cheese grater"
        ));
        
        // GROCERIES - Check FOURTH
        CATEGORY_KEYWORDS.put("Groceries", Arrays.asList(
            "onion", "onions",
            "potato", "potatoes",
            "meat", "chicken", "beef", "pork", "mutton", "lamb",
            "fish", "seafood",
            "food", "grocery", "groceries",
            "vegetable", "vegetables", "veggies",
            "fruit", "fruits",
            "rice", "basmati rice",
            "wheat", "wheat flour",
            "flour", "all purpose flour",
            "sugar", "brown sugar",
            "salt", "table salt",
            "spice", "spices", "masala",
            "oil", "cooking oil", "vegetable oil",
            "milk", "dairy milk",
            "egg", "eggs",
            "bread", "white bread", "brown bread",
            "butter", "butter",
            "cheese", "cheddar cheese",
            "yogurt", "curd",
            "pasta", "spaghetti", "macaroni",
            "noodle", "noodles", "instant noodles",
            "tomato", "tomatoes",
            "carrot", "carrots",
            "apple", "apples",
            "banana", "bananas",
            "orange", "oranges",
            "grape", "grapes"
        ));
        
        // CLOTHING - Check LAST (most generic, avoid false matches)
        CATEGORY_KEYWORDS.put("Clothing", Arrays.asList(
            "shirt", "shirts", "t-shirt", "tshirt", "t shirt",
            "shoes", "shoe", "footwear",
            "dress", "dresses",
            "pants", "trousers", "jeans",
            "clothing", "cloth", "clothes", "apparel",
            "jacket", "coats", "coat",
            "sweater", "sweaters", "pullover",
            "hoodie", "hoodies",
            "sneakers", "sneaker",
            "boots", "boot",
            "sandals", "sandal",
            "socks", "sock",
            "underwear", "underwear",
            "bra", "bras",
            "panties", "panty",
            "shorts", "short",
            "skirt", "skirts",
            "top", "tops", "blouse", "blouses",
            "suit", "suits",
            "tie", "ties",
            "belt", "belts",
            "hat", "hats", "cap", "caps",
            "gloves", "glove",
            "scarf", "scarves"
        ));
    }

    @Transactional
    public ReorganizationResult reorganizeAllProducts() {
        log.info("Starting product reorganization...");
        
        ReorganizationResult result = new ReorganizationResult();
        
        // Step 1: Create all required categories if they don't exist
        Map<String, Category> categoryMap = ensureCategoriesExist();
        result.setCategoriesCreated(categoryMap.size());
        
        // Step 2: Get all products
        List<Product> allProducts = productRepository.findAll();
        log.info("Found {} products to reorganize", allProducts.size());
        result.setTotalProducts(allProducts.size());
        
        // Step 3: Reorganize each product
        Map<String, Integer> categoryCounts = new HashMap<>();
        
        for (Product product : allProducts) {
            String correctCategory = determineCategory(product);
            String oldCategory = product.getCategory() != null ? product.getCategory().getName() : "Unknown";
            
            if (correctCategory != null && categoryMap.containsKey(correctCategory)) {
                Category category = categoryMap.get(correctCategory);
                
                // Only update if category is different
                if (!oldCategory.equalsIgnoreCase(correctCategory)) {
                    product.setCategory(category);
                    productRepository.save(product);
                    result.incrementReorganized();
                    
                    log.info("Product '{}' moved from '{}' to '{}'", 
                            product.getTitle(), oldCategory, correctCategory);
                } else {
                    log.debug("Product '{}' already in correct category '{}'", 
                            product.getTitle(), correctCategory);
                }
                
                categoryCounts.put(correctCategory, 
                    categoryCounts.getOrDefault(correctCategory, 0) + 1);
            } else {
                result.incrementSkipped();
                log.warn("Could not determine category for product: {} (current: {})", 
                        product.getTitle(), oldCategory);
            }
        }
        
        result.setCategoryCounts(categoryCounts);
        log.info("Product reorganization completed. Reorganized: {}, Skipped: {}", 
                result.getReorganizedCount(), result.getSkippedCount());
        
        return result;
    }

    private Map<String, Category> ensureCategoriesExist() {
        Map<String, Category> categoryMap = new HashMap<>();
        
        for (String categoryName : CATEGORY_KEYWORDS.keySet()) {
            Optional<Category> existingCategory = categoryRepository.findByName(categoryName);
            
            if (existingCategory.isPresent()) {
                categoryMap.put(categoryName, existingCategory.get());
                log.info("Category '{}' already exists", categoryName);
            } else {
                Category newCategory = new Category();
                newCategory.setName(categoryName);
                Category saved = categoryRepository.save(newCategory);
                categoryMap.put(categoryName, saved);
                log.info("Created new category: '{}'", categoryName);
            }
        }
        
        return categoryMap;
    }

    private String determineCategory(Product product) {
        String title = product.getTitle() != null ? product.getTitle().toLowerCase().trim() : "";
        String description = product.getDescription() != null ? product.getDescription().toLowerCase().trim() : "";
        String combined = (title + " " + description).toLowerCase();
        
        // Remove extra spaces
        combined = combined.replaceAll("\\s+", " ");
        
        // Check categories in priority order (Beauty Products first, Clothing last)
        // Use exact phrase matching for better accuracy
        Map<String, Integer> categoryScores = new LinkedHashMap<>();
        
        for (Map.Entry<String, List<String>> entry : CATEGORY_KEYWORDS.entrySet()) {
            String category = entry.getKey();
            int score = 0;
            
            for (String keyword : entry.getValue()) {
                String keywordLower = keyword.toLowerCase().trim();
                
                // Check for exact phrase match (higher weight)
                if (combined.contains(keywordLower)) {
                    // Multi-word phrases get higher score
                    if (keywordLower.contains(" ")) {
                        score += 3; // Phrase match = 3 points
                    } else {
                        // Single word - check if it's a whole word (not part of another word)
                        String pattern = "\\b" + keywordLower + "\\b";
                        if (combined.matches(".*" + pattern + ".*")) {
                            score += 2; // Whole word match = 2 points
                        } else {
                            score += 1; // Partial match = 1 point
                        }
                    }
                }
            }
            
            if (score > 0) {
                categoryScores.put(category, score);
                log.debug("Product '{}' scored {} for category '{}'", product.getTitle(), score, category);
            }
        }
        
        // Return category with highest score
        if (categoryScores.isEmpty()) {
            log.warn("No category match found for product: '{}'", product.getTitle());
            return null;
        }
        
        String selectedCategory = categoryScores.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse(null);
        
        log.debug("Product '{}' assigned to category '{}' (score: {})", 
                product.getTitle(), selectedCategory, categoryScores.get(selectedCategory));
        
        return selectedCategory;
    }

    public static class ReorganizationResult {
        private int totalProducts;
        private int reorganizedCount;
        private int skippedCount;
        private int categoriesCreated;
        private Map<String, Integer> categoryCounts = new HashMap<>();

        public void incrementReorganized() {
            reorganizedCount++;
        }

        public void incrementSkipped() {
            skippedCount++;
        }

        // Getters and setters
        public int getTotalProducts() { return totalProducts; }
        public void setTotalProducts(int totalProducts) { this.totalProducts = totalProducts; }
        
        public int getReorganizedCount() { return reorganizedCount; }
        public void setReorganizedCount(int reorganizedCount) { this.reorganizedCount = reorganizedCount; }
        
        public int getSkippedCount() { return skippedCount; }
        public void setSkippedCount(int skippedCount) { this.skippedCount = skippedCount; }
        
        public int getCategoriesCreated() { return categoriesCreated; }
        public void setCategoriesCreated(int categoriesCreated) { this.categoriesCreated = categoriesCreated; }
        
        public Map<String, Integer> getCategoryCounts() { return categoryCounts; }
        public void setCategoryCounts(Map<String, Integer> categoryCounts) { this.categoryCounts = categoryCounts; }
    }
}

