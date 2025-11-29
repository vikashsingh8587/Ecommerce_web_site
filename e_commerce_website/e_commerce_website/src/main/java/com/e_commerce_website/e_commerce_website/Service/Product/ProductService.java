package com.e_commerce_website.e_commerce_website.Service.Product;

import com.e_commerce_website.e_commerce_website.Dto.AddProductDTO;
import com.e_commerce_website.e_commerce_website.Dto.AddReviewDTO;
import com.e_commerce_website.e_commerce_website.Dto.DimensionsDTO;
import com.e_commerce_website.e_commerce_website.Dto.MetaDTO;
import com.e_commerce_website.e_commerce_website.Dto.ProductFilterDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.PageResponse;
import com.e_commerce_website.e_commerce_website.Dto.Response.ProductResponse;
import com.e_commerce_website.e_commerce_website.Dto.UpdateProductDTO;
import com.e_commerce_website.e_commerce_website.Exception.ProductAlreadyExistsException;
import com.e_commerce_website.e_commerce_website.Exception.ProductNotFoundException;
import com.e_commerce_website.e_commerce_website.Model.*;
import com.e_commerce_website.e_commerce_website.Repository.*;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * ProductService
 * Service implementation for Product operations with Redis caching and Criteria API filtering.
 */
@Service
@RequiredArgsConstructor
@Transactional
public class ProductService implements IProductService {

    private static final Logger log = LoggerFactory.getLogger(ProductService.class);
    private final ProductRepository productRepository;
    private final BrandRepository brandRepository;
    private final CategoryRepository categoryRepository;
    private final ReviewRepository reviewRepository;
    private final ProductImageRepository productImageRepository;

    @Override
    @CacheEvict(value = {"products", "recommendations"}, allEntries = true)
    public ProductResponse createProduct(AddProductDTO addProductDTO) {
        log.info("Creating product: {}", addProductDTO.getTitle());

        if (addProductDTO.getSku() != null && productRepository.existsBySku(addProductDTO.getSku())) {
            throw new ProductAlreadyExistsException("Product with SKU " + addProductDTO.getSku() + " already exists");
        }

        Product product = new Product();
        product.setTitle(addProductDTO.getTitle());
        product.setDescription(addProductDTO.getDescription());

        // Find or create category
        Category category = categoryRepository.findByName(addProductDTO.getCategory())
            .orElseGet(() -> {
                Category newCategory = new Category();
                newCategory.setName(addProductDTO.getCategory());
                log.info("Auto-creating category: {}", addProductDTO.getCategory());
                return categoryRepository.save(newCategory);
            });
        product.setCategory(category);

        product.setPrice(addProductDTO.getPrice());
        product.setDiscountPercentage(addProductDTO.getDiscountPercentage());
        product.setRating(addProductDTO.getRating());
        product.setStock(addProductDTO.getStock());
        product.setTags(addProductDTO.getTags() != null ? addProductDTO.getTags() : new ArrayList<>());

        // Find or create brand (if provided)
        if (addProductDTO.getBrand() != null && !addProductDTO.getBrand().isEmpty()) {
            Brand brand = brandRepository.findByName(addProductDTO.getBrand())
                .orElseGet(() -> {
                    Brand newBrand = new Brand();
                    newBrand.setName(addProductDTO.getBrand());
                    return brandRepository.save(newBrand);
                });
            product.setBrand(brand);
        } else {
            // Create a default "Generic" brand if no brand is provided
            Brand defaultBrand = brandRepository.findByName("Generic")
                .orElseGet(() -> {
                    Brand newBrand = new Brand();
                    newBrand.setName("Generic");
                    return brandRepository.save(newBrand);
                });
            product.setBrand(defaultBrand);
        }

        product.setSku(addProductDTO.getSku());
        product.setWeight(addProductDTO.getWeight());

        if (addProductDTO.getDimensions() != null) {
            Dimensions dimensions = new Dimensions();
            dimensions.setWidth(addProductDTO.getDimensions().getWidth());
            dimensions.setHeight(addProductDTO.getDimensions().getHeight());
            dimensions.setDepth(addProductDTO.getDimensions().getDepth());
            product.setDimensions(dimensions);
        }

        product.setWarrantyInformation(addProductDTO.getWarrantyInformation());
        product.setShippingInformation(addProductDTO.getShippingInformation());
        product.setAvailabilityStatus(addProductDTO.getAvailabilityStatus());
        product.setReturnPolicy(addProductDTO.getReturnPolicy());
        product.setMinimumOrderQuantity(addProductDTO.getMinimumOrderQuantity());

        if (addProductDTO.getMeta() != null) {
            Meta meta = new Meta();
            meta.setCreatedAt(addProductDTO.getMeta().getCreatedAt() != null ? 
                addProductDTO.getMeta().getCreatedAt() : LocalDateTime.now());
            meta.setUpdatedAt(LocalDateTime.now());
            meta.setBarcode(addProductDTO.getMeta().getBarcode());
            meta.setQrCode(addProductDTO.getMeta().getQrCode());
            product.setMeta(meta);
        } else {
            Meta meta = new Meta();
            meta.setCreatedAt(LocalDateTime.now());
            meta.setUpdatedAt(LocalDateTime.now());
            product.setMeta(meta);
        }

        // Add images to product before saving (cascade will handle persistence)
        if (addProductDTO.getImages() != null && !addProductDTO.getImages().isEmpty()) {
            String thumbnailUrl = addProductDTO.getThumbnail();
            boolean thumbnailSet = false;
            
            for (String imageUrl : addProductDTO.getImages()) {
                ProductImage image = new ProductImage();
                image.setImageUrl(imageUrl);
                image.setProduct(product);
                
                // Set thumbnailUrl if this image matches the thumbnail, or use first image if no thumbnail specified
                if (thumbnailUrl != null && thumbnailUrl.equals(imageUrl)) {
                    image.setThumbnailUrl(thumbnailUrl);
                    thumbnailSet = true;
                } else if (thumbnailUrl == null && !thumbnailSet) {
                    // If no thumbnail specified, use first image as thumbnail
                    image.setThumbnailUrl(imageUrl);
                    thumbnailSet = true;
                }
                
                product.getImages().add(image);
            }
            
            // If thumbnail URL was provided but doesn't match any image, add it as a separate image
            if (thumbnailUrl != null && !thumbnailSet) {
                ProductImage thumbnailImage = new ProductImage();
                thumbnailImage.setImageUrl(thumbnailUrl);
                thumbnailImage.setThumbnailUrl(thumbnailUrl);
                thumbnailImage.setProduct(product);
                product.getImages().add(thumbnailImage);
            }
        }

        // Add reviews to product before saving (cascade will handle persistence)
        if (addProductDTO.getReviews() != null) {
            for (AddReviewDTO reviewDTO : addProductDTO.getReviews()) {
                Review review = new Review();
                review.setRating(reviewDTO.getRating());
                review.setComment(reviewDTO.getComment());
                review.setDate(reviewDTO.getDate() != null ? reviewDTO.getDate() : LocalDateTime.now());
                review.setReviewerName(reviewDTO.getReviewerName());
                review.setReviewerEmail(reviewDTO.getReviewerEmail());
                review.setProduct(product);
                product.getReviews().add(review);
            }
        }

        // Save product (cascade will save images and reviews)
        Product savedProduct = productRepository.save(product);
        
        // Flush to ensure everything is persisted
        productRepository.flush();
        
        // Access images and reviews to trigger lazy loading within transaction
        int imageCount = savedProduct.getImages().size();
        int reviewCount = savedProduct.getReviews().size();
        log.info("Product saved with {} images and {} reviews", imageCount, reviewCount);
        
        // Log all image URLs for debugging
        if (imageCount > 0) {
            savedProduct.getImages().forEach(img -> 
                log.debug("Image saved: {} (thumbnail: {})", img.getImageUrl(), img.getThumbnailUrl())
            );
        }

        log.info("Product created successfully with ID: {}", savedProduct.getId());
        return ProductResponse.fromEntity(savedProduct);
    }

    @Override
    @CacheEvict(value = {"products", "recommendations"}, allEntries = true)
    public List<ProductResponse> createMultipleProducts(List<AddProductDTO> addProductDTOs) {
        log.info("Creating {} products", addProductDTOs.size());
        return addProductDTOs.stream()
            .map(this::createProduct)
            .collect(Collectors.toList());
    }

    @Override
    @Cacheable(value = "products", key = "#id")
    @Transactional(readOnly = true)
    public ProductResponse getProductById(Long id) {
        log.info("Fetching product with ID: {}", id);
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ProductNotFoundException("Product with ID " + id + " not found"));
        return ProductResponse.fromEntity(product);
    }

    @Override
    @Cacheable(value = "products", key = "'page_' + #pageNumber + '_' + #pageSize")
    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> getAllProducts(int pageNumber, int pageSize) {
        log.info("Fetching all products - page: {}, size: {}", pageNumber, pageSize);
        Pageable pageable = PageRequest.of(pageNumber, pageSize);
        Page<Product> page = productRepository.findAll(pageable);
        
        List<ProductResponse> content = page.getContent().stream()
            .map(ProductResponse::fromEntity)
            .collect(Collectors.toList());

        PageResponse<ProductResponse> response = new PageResponse<>();
        response.setContent(content);
        response.setPageNumber(page.getNumber());
        response.setPageSize(page.getSize());
        response.setTotalElements(page.getTotalElements());
        response.setTotalPages(page.getTotalPages());
        response.setFirst(page.isFirst());
        response.setLast(page.isLast());

        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> filterProducts(ProductFilterDTO filterDTO, int pageNumber, int pageSize) {
        log.info("Filtering products with criteria - page: {}, size: {}", pageNumber, pageSize);
        Pageable pageable = PageRequest.of(pageNumber, pageSize);
        Specification<Product> spec = buildSpecification(filterDTO);
        Page<Product> page = productRepository.findAll(spec, pageable);

        List<ProductResponse> content = page.getContent().stream()
            .map(ProductResponse::fromEntity)
            .collect(Collectors.toList());

        PageResponse<ProductResponse> response = new PageResponse<>();
        response.setContent(content);
        response.setPageNumber(page.getNumber());
        response.setPageSize(page.getSize());
        response.setTotalElements(page.getTotalElements());
        response.setTotalPages(page.getTotalPages());
        response.setFirst(page.isFirst());
        response.setLast(page.isLast());

        return response;
    }

    private Specification<Product> buildSpecification(ProductFilterDTO filterDTO) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (filterDTO.getTitle() != null && !filterDTO.getTitle().isEmpty()) {
                predicates.add(cb.like(cb.lower(root.get("title")), 
                    "%" + filterDTO.getTitle().toLowerCase() + "%"));
            }

            if (filterDTO.getCategory() != null && !filterDTO.getCategory().isEmpty()) {
                Join<Product, Category> categoryJoin = root.join("category");
                predicates.add(cb.equal(cb.lower(categoryJoin.get("name")), 
                    filterDTO.getCategory().toLowerCase()));
            }

            if (filterDTO.getBrand() != null && !filterDTO.getBrand().isEmpty()) {
                Join<Product, Brand> brandJoin = root.join("brand");
                predicates.add(cb.equal(cb.lower(brandJoin.get("name")), 
                    filterDTO.getBrand().toLowerCase()));
            }

            if (filterDTO.getMinPrice() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), filterDTO.getMinPrice()));
            }

            if (filterDTO.getMaxPrice() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), filterDTO.getMaxPrice()));
            }

            if (filterDTO.getMinRating() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("rating"), filterDTO.getMinRating()));
            }

            if (filterDTO.getMaxRating() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("rating"), filterDTO.getMaxRating()));
            }

            if (filterDTO.getMinStock() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("stock"), filterDTO.getMinStock()));
            }

            if (filterDTO.getMaxStock() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("stock"), filterDTO.getMaxStock()));
            }

            if (filterDTO.getSku() != null && !filterDTO.getSku().isEmpty()) {
                predicates.add(cb.equal(root.get("sku"), filterDTO.getSku()));
            }

            if (filterDTO.getTag() != null && !filterDTO.getTag().isEmpty()) {
                predicates.add(cb.isMember(filterDTO.getTag(), root.get("tags")));
            }

            if (filterDTO.getAvailabilityStatus() != null && !filterDTO.getAvailabilityStatus().isEmpty()) {
                predicates.add(cb.equal(cb.lower(root.get("availabilityStatus")), 
                    filterDTO.getAvailabilityStatus().toLowerCase()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    @Override
    @Transactional(readOnly = true)
    @Cacheable(value = "products", key = "'search:' + #searchQuery + ':page:' + #pageNumber + ':size:' + #pageSize")
    public PageResponse<ProductResponse> searchProducts(String searchQuery, int pageNumber, int pageSize) {
        log.info("Searching products with query: {} - page: {}, size: {}", searchQuery, pageNumber, pageSize);
        
        // Validate and clean search query
        if (searchQuery == null || searchQuery.trim().isEmpty()) {
            log.warn("Empty search query provided, returning empty results");
            PageResponse<ProductResponse> emptyResponse = new PageResponse<>();
            emptyResponse.setContent(new ArrayList<>());
            emptyResponse.setPageNumber(pageNumber);
            emptyResponse.setPageSize(pageSize);
            emptyResponse.setTotalElements(0L);
            emptyResponse.setTotalPages(0);
            emptyResponse.setFirst(true);
            emptyResponse.setLast(true);
            return emptyResponse;
        }
        
        String cleanedQuery = searchQuery.trim().toLowerCase();
        Pageable pageable = PageRequest.of(pageNumber, pageSize);
        
        // Improved search specification with better performance
        Specification<Product> spec = (root, query, cb) -> {
            // Use distinct to avoid duplicate results from joins
            if (query != null) {
                query.distinct(true);
            }
            
            String searchPattern = "%" + cleanedQuery + "%";
            
            // Search in title (highest priority - exact match first)
            Predicate titleExact = cb.equal(cb.lower(root.get("title")), cleanedQuery);
            Predicate titleLike = cb.like(cb.lower(root.get("title")), searchPattern);
            
            // Search in description
            Predicate descriptionPredicate = cb.like(cb.lower(root.get("description")), searchPattern);
            
            // Search in category name
            Join<Product, Category> categoryJoin = root.join("category", jakarta.persistence.criteria.JoinType.LEFT);
            Predicate categoryPredicate = cb.like(cb.lower(categoryJoin.get("name")), searchPattern);
            
            // Search in brand name
            Join<Product, Brand> brandJoin = root.join("brand", jakarta.persistence.criteria.JoinType.LEFT);
            Predicate brandPredicate = cb.like(cb.lower(brandJoin.get("name")), searchPattern);
            
            // Search in SKU (exact match)
            Predicate skuPredicate = cb.like(cb.lower(root.get("sku")), searchPattern);
            
            // Combine all predicates - title exact match gets highest priority
            Predicate orPredicate = cb.or(
                titleExact,           // Exact title match (highest priority)
                titleLike,            // Title contains query
                descriptionPredicate,  // Description contains query
                categoryPredicate,     // Category name contains query
                brandPredicate,       // Brand name contains query
                skuPredicate          // SKU contains query
            );
            
            return orPredicate;
        };
        
        Page<Product> page = productRepository.findAll(spec, pageable);
        
        // Map to response DTOs with proper eager loading
        List<ProductResponse> content = page.getContent().stream()
            .map(product -> {
                // Ensure all relationships are loaded
                product.getImages().size(); // Trigger lazy loading
                product.getReviews().size(); // Trigger lazy loading
                return ProductResponse.fromEntity(product);
            })
            .collect(Collectors.toList());

        PageResponse<ProductResponse> response = new PageResponse<>();
        response.setContent(content);
        response.setPageNumber(page.getNumber());
        response.setPageSize(page.getSize());
        response.setTotalElements(page.getTotalElements());
        response.setTotalPages(page.getTotalPages());
        response.setFirst(page.isFirst());
        response.setLast(page.isLast());

        log.info("Search completed: Found {} products for query '{}'", content.size(), searchQuery);
        return response;
    }

    @Override
    @CacheEvict(value = {"products", "recommendations"}, allEntries = true)
    public ProductResponse updateProduct(Long id, UpdateProductDTO updateProductDTO) {
        log.info("Updating product with ID: {}", id);
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ProductNotFoundException("Product with ID " + id + " not found"));

        if (updateProductDTO.getTitle() != null) {
            product.setTitle(updateProductDTO.getTitle());
        }
        if (updateProductDTO.getDescription() != null) {
            product.setDescription(updateProductDTO.getDescription());
        }
        if (updateProductDTO.getCategory() != null) {
            // Find or create category
            Category category = categoryRepository.findByName(updateProductDTO.getCategory())
                .orElseGet(() -> {
                    Category newCategory = new Category();
                    newCategory.setName(updateProductDTO.getCategory());
                    log.info("Auto-creating category: {}", updateProductDTO.getCategory());
                    return categoryRepository.save(newCategory);
                });
            product.setCategory(category);
        }
        if (updateProductDTO.getPrice() != null) {
            product.setPrice(updateProductDTO.getPrice());
        }
        if (updateProductDTO.getDiscountPercentage() != null) {
            product.setDiscountPercentage(updateProductDTO.getDiscountPercentage());
        }
        if (updateProductDTO.getRating() != null) {
            product.setRating(updateProductDTO.getRating());
        }
        if (updateProductDTO.getStock() != null) {
            product.setStock(updateProductDTO.getStock());
        }
        if (updateProductDTO.getTags() != null) {
            product.setTags(updateProductDTO.getTags());
        }
        if (updateProductDTO.getBrand() != null) {
            Brand brand = brandRepository.findByName(updateProductDTO.getBrand())
                .orElseGet(() -> {
                    Brand newBrand = new Brand();
                    newBrand.setName(updateProductDTO.getBrand());
                    return brandRepository.save(newBrand);
                });
            product.setBrand(brand);
        }
        if (updateProductDTO.getSku() != null) {
            product.setSku(updateProductDTO.getSku());
        }
        if (updateProductDTO.getWeight() != null) {
            product.setWeight(updateProductDTO.getWeight());
        }
        if (updateProductDTO.getDimensions() != null) {
            Dimensions dimensions = new Dimensions();
            dimensions.setWidth(updateProductDTO.getDimensions().getWidth());
            dimensions.setHeight(updateProductDTO.getDimensions().getHeight());
            dimensions.setDepth(updateProductDTO.getDimensions().getDepth());
            product.setDimensions(dimensions);
        }
        if (updateProductDTO.getWarrantyInformation() != null) {
            product.setWarrantyInformation(updateProductDTO.getWarrantyInformation());
        }
        if (updateProductDTO.getShippingInformation() != null) {
            product.setShippingInformation(updateProductDTO.getShippingInformation());
        }
        if (updateProductDTO.getAvailabilityStatus() != null) {
            product.setAvailabilityStatus(updateProductDTO.getAvailabilityStatus());
        }
        if (updateProductDTO.getReturnPolicy() != null) {
            product.setReturnPolicy(updateProductDTO.getReturnPolicy());
        }
        if (updateProductDTO.getMinimumOrderQuantity() != null) {
            product.setMinimumOrderQuantity(updateProductDTO.getMinimumOrderQuantity());
        }
        if (updateProductDTO.getMeta() != null) {
            Meta meta = product.getMeta() != null ? product.getMeta() : new Meta();
            if (updateProductDTO.getMeta().getCreatedAt() != null) {
                meta.setCreatedAt(updateProductDTO.getMeta().getCreatedAt());
            }
            meta.setUpdatedAt(LocalDateTime.now());
            if (updateProductDTO.getMeta().getBarcode() != null) {
                meta.setBarcode(updateProductDTO.getMeta().getBarcode());
            }
            if (updateProductDTO.getMeta().getQrCode() != null) {
                meta.setQrCode(updateProductDTO.getMeta().getQrCode());
            }
            product.setMeta(meta);
        }

        // Update images
        if (updateProductDTO.getImages() != null) {
            product.getImages().clear();
            for (String imageUrl : updateProductDTO.getImages()) {
                ProductImage image = new ProductImage();
                image.setImageUrl(imageUrl);
                image.setThumbnailUrl(updateProductDTO.getThumbnail());
                image.setProduct(product);
                product.getImages().add(image);
            }
        }

        Product updatedProduct = productRepository.save(product);
        log.info("Product updated successfully with ID: {}", updatedProduct.getId());
        return ProductResponse.fromEntity(updatedProduct);
    }

    @Override
    @CacheEvict(value = {"products", "recommendations"}, allEntries = true)
    public void deleteProduct(Long id) {
        log.info("Deleting product with ID: {}", id);
        if (!productRepository.existsById(id)) {
            throw new ProductNotFoundException("Product with ID " + id + " not found");
        }
        productRepository.deleteById(id);
        log.info("Product deleted successfully with ID: {}", id);
    }

    @Override
    public Product findOrCreateCategory(String categoryName) {
        return null; // Not used, handled in createProduct
    }

    @Override
    public Product findOrCreateBrand(String brandName) {
        return null; // Not used, handled in createProduct
    }
}

