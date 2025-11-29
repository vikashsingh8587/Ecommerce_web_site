package com.e_commerce_website.e_commerce_website.Service.Brand;

import com.e_commerce_website.e_commerce_website.Dto.AddBrandDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.BrandResponse;
import com.e_commerce_website.e_commerce_website.Dto.UpdateBrandDTO;
import com.e_commerce_website.e_commerce_website.Exception.BrandAlreadyExistsException;
import com.e_commerce_website.e_commerce_website.Exception.BrandNotFoundException;
import com.e_commerce_website.e_commerce_website.Model.Brand;
import com.e_commerce_website.e_commerce_website.Repository.BrandRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * BrandService
 * Service implementation for Brand operations with Redis caching.
 */
@Service
@RequiredArgsConstructor
@Transactional
public class BrandService implements IBrandService {

    private static final Logger log = LoggerFactory.getLogger(BrandService.class);
    private final BrandRepository brandRepository;

    @Override
    @CacheEvict(value = "brands", allEntries = true)
    public BrandResponse createBrand(AddBrandDTO addBrandDTO) {
        log.info("Creating brand: {}", addBrandDTO.getName());
        if (brandRepository.existsByName(addBrandDTO.getName())) {
            throw new BrandAlreadyExistsException("Brand with name " + addBrandDTO.getName() + " already exists");
        }
        Brand brand = new Brand();
        brand.setName(addBrandDTO.getName());
        Brand savedBrand = brandRepository.save(brand);
        log.info("Brand created successfully with ID: {}", savedBrand.getId());
        return BrandResponse.fromEntity(savedBrand);
    }

    @Override
    @Cacheable(value = "brands", key = "#id")
    @Transactional(readOnly = true)
    public BrandResponse getBrandById(Long id) {
        log.info("Fetching brand with ID: {}", id);
        Brand brand = brandRepository.findById(id)
            .orElseThrow(() -> new BrandNotFoundException("Brand with ID " + id + " not found"));
        return BrandResponse.fromEntity(brand);
    }

    @Override
    @Cacheable(value = "brands", key = "'all'")
    @Transactional(readOnly = true)
    public List<BrandResponse> getAllBrands() {
        log.info("Fetching all brands");
        return brandRepository.findAll().stream()
            .map(BrandResponse::fromEntity)
            .collect(Collectors.toList());
    }

    @Override
    @CacheEvict(value = "brands", allEntries = true)
    public BrandResponse updateBrand(Long id, UpdateBrandDTO updateBrandDTO) {
        log.info("Updating brand with ID: {}", id);
        Brand brand = brandRepository.findById(id)
            .orElseThrow(() -> new BrandNotFoundException("Brand with ID " + id + " not found"));
        if (updateBrandDTO.getName() != null) {
            brand.setName(updateBrandDTO.getName());
        }
        Brand updatedBrand = brandRepository.save(brand);
        log.info("Brand updated successfully with ID: {}", updatedBrand.getId());
        return BrandResponse.fromEntity(updatedBrand);
    }

    @Override
    @CacheEvict(value = "brands", allEntries = true)
    public void deleteBrand(Long id) {
        log.info("Deleting brand with ID: {}", id);
        if (!brandRepository.existsById(id)) {
            throw new BrandNotFoundException("Brand with ID " + id + " not found");
        }
        brandRepository.deleteById(id);
        log.info("Brand deleted successfully with ID: {}", id);
    }
}

