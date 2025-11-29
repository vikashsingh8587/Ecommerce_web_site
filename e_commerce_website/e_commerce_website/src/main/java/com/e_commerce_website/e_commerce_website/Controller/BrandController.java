package com.e_commerce_website.e_commerce_website.Controller;

import com.e_commerce_website.e_commerce_website.Dto.AddBrandDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.BrandResponse;
import com.e_commerce_website.e_commerce_website.Dto.UpdateBrandDTO;
import com.e_commerce_website.e_commerce_website.Service.Brand.IBrandService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * BrandController
 * REST controller for Brand operations.
 */
@RestController
@RequestMapping("/api/brands")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class BrandController {

    private static final Logger log = LoggerFactory.getLogger(BrandController.class);
    private final IBrandService brandService;

    /**
     * Create a new brand
     * POST /api/brands
     */
    @PostMapping
    public ResponseEntity<BrandResponse> createBrand(@Valid @RequestBody AddBrandDTO addBrandDTO) {
        log.info("Creating brand: {}", addBrandDTO.getName());
        BrandResponse response = brandService.createBrand(addBrandDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Get brand by ID
     * GET /api/brands/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<BrandResponse> getBrandById(@PathVariable Long id) {
        log.info("Fetching brand with ID: {}", id);
        BrandResponse response = brandService.getBrandById(id);
        return ResponseEntity.ok(response);
    }

    /**
     * Get all brands
     * GET /api/brands
     */
    @GetMapping
    public ResponseEntity<List<BrandResponse>> getAllBrands() {
        log.info("Fetching all brands");
        List<BrandResponse> responses = brandService.getAllBrands();
        return ResponseEntity.ok(responses);
    }

    /**
     * Update a brand
     * PUT /api/brands/{id}
     */
    @PutMapping("/{id}")
    public ResponseEntity<BrandResponse> updateBrand(
            @PathVariable Long id,
            @Valid @RequestBody UpdateBrandDTO updateBrandDTO) {
        log.info("Updating brand with ID: {}", id);
        BrandResponse response = brandService.updateBrand(id, updateBrandDTO);
        return ResponseEntity.ok(response);
    }

    /**
     * Delete a brand
     * DELETE /api/brands/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBrand(@PathVariable Long id) {
        log.info("Deleting brand with ID: {}", id);
        brandService.deleteBrand(id);
        return ResponseEntity.noContent().build();
    }
}

