package com.e_commerce_website.e_commerce_website.Controller;

import com.e_commerce_website.e_commerce_website.Dto.AddProductDTO;
import com.e_commerce_website.e_commerce_website.Dto.ProductFilterDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.PageResponse;
import com.e_commerce_website.e_commerce_website.Dto.Response.ProductResponse;
import com.e_commerce_website.e_commerce_website.Dto.UpdateProductDTO;
import com.e_commerce_website.e_commerce_website.Service.Product.IProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * ProductController
 * REST controller for Product operations.
 */
@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ProductController {

    private static final Logger log = LoggerFactory.getLogger(ProductController.class);
    private final IProductService productService;


    /**
     * Create a new product
     * POST /api/products
     */
    @PostMapping
    public ResponseEntity<ProductResponse> createProduct(@Valid @RequestBody AddProductDTO addProductDTO) {
        log.info("Creating product: {}", addProductDTO.getTitle());
        ProductResponse response = productService.createProduct(addProductDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Create multiple products
     * POST /api/products/batch
     */
    @PostMapping("/batch")
    public ResponseEntity<List<ProductResponse>> createMultipleProducts(@Valid @RequestBody List<AddProductDTO> addProductDTOs) {
        log.info("Creating {} products", addProductDTOs.size());
        List<ProductResponse> responses = productService.createMultipleProducts(addProductDTOs);
        return ResponseEntity.status(HttpStatus.CREATED).body(responses);
    }

    /**
     * Get product by ID
     * GET /api/products/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<ProductResponse> getProductById(@PathVariable Long id) {
        log.info("Fetching product with ID: {}", id);
        ProductResponse response = productService.getProductById(id);
        return ResponseEntity.ok(response);
    }

    /**
     * Get all products with pagination
     * GET /api/products/paged?page=0&size=20
     */
    @GetMapping("/paged")
    public ResponseEntity<PageResponse<ProductResponse>> getAllProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        log.info("Fetching all products - page: {}, size: {}", page, size);
        PageResponse<ProductResponse> response = productService.getAllProducts(page, size);
        return ResponseEntity.ok(response);
    }

    /**
     * Filter products with Criteria API
     * POST /api/products/filter?page=0&size=20
     */
    @PostMapping("/filter")
    public ResponseEntity<PageResponse<ProductResponse>> filterProducts(
            @RequestBody ProductFilterDTO filterDTO,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        log.info("Filtering products - page: {}, size: {}", page, size);
        PageResponse<ProductResponse> response = productService.filterProducts(filterDTO, page, size);
        return ResponseEntity.ok(response);
    }

    /**
     * Search products by name, description, category, or brand
     * GET /api/products/search?q=query&page=0&size=20
     */
    @GetMapping("/search")
    public ResponseEntity<PageResponse<ProductResponse>> searchProducts(
            @RequestParam String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        log.info("Searching products with query: {} - page: {}, size: {}", q, page, size);
        PageResponse<ProductResponse> response = productService.searchProducts(q, page, size);
        return ResponseEntity.ok(response);
    }

    /**
     * Update a product
     * PUT /api/products/{id}
     */
    @PutMapping("/{id}")
    public ResponseEntity<ProductResponse> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody UpdateProductDTO updateProductDTO) {
        log.info("Updating product with ID: {}", id);
        ProductResponse response = productService.updateProduct(id, updateProductDTO);
        return ResponseEntity.ok(response);
    }

    /**
     * Delete a product
     * DELETE /api/products/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        log.info("Deleting product with ID: {}", id);
        productService.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }
}

