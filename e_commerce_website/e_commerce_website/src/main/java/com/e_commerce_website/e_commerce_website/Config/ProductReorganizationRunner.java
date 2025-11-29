package com.e_commerce_website.e_commerce_website.Config;

import com.e_commerce_website.e_commerce_website.Service.ProductReorganization.ProductReorganizationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * ProductReorganizationRunner
 * Automatically reorganizes products on application startup.
 * 
 * DISABLED: Auto-creation of categories disabled per user request.
 * To re-enable, uncomment @Component annotation below.
 */
// @Component  // DISABLED - Categories will not be auto-created on startup
@RequiredArgsConstructor
@Slf4j
public class ProductReorganizationRunner implements CommandLineRunner {

    private final ProductReorganizationService reorganizationService;

    @Override
    public void run(String... args) {
        log.info("==========================================");
        log.info("Starting automatic product reorganization...");
        log.info("==========================================");
        
        try {
            ProductReorganizationService.ReorganizationResult result = 
                reorganizationService.reorganizeAllProducts();
            
            log.info("==========================================");
            log.info("Product Reorganization Complete!");
            log.info("Total Products: {}", result.getTotalProducts());
            log.info("Reorganized: {}", result.getReorganizedCount());
            log.info("Skipped: {}", result.getSkippedCount());
            log.info("Categories Created: {}", result.getCategoriesCreated());
            log.info("Category Distribution:");
            result.getCategoryCounts().forEach((category, count) -> 
                log.info("  - {}: {} products", category, count));
            log.info("==========================================");
        } catch (Exception e) {
            log.error("Error during product reorganization: {}", e.getMessage(), e);
        }
    }
}

