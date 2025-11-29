package com.e_commerce_website.e_commerce_website.Config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * RedisConfig
 * Configuration for caching.
 * Uses in-memory cache (works without Redis).
 */
@Configuration
@EnableCaching
public class RedisConfig {

    private static final Logger log = LoggerFactory.getLogger(RedisConfig.class);

    @Bean
    public CacheManager cacheManager() {
        log.info("Using in-memory cache manager (ConcurrentMapCacheManager)");
        return new ConcurrentMapCacheManager("categories", "brands", "products", "carts", "wishlists", "users", "recommendations");
    }
}
