package com.e_commerce_website.e_commerce_website.Service.Brand;

import com.e_commerce_website.e_commerce_website.Dto.AddBrandDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.BrandResponse;
import com.e_commerce_website.e_commerce_website.Dto.UpdateBrandDTO;

import java.util.List;

/**
 * IBrandService
 * Service interface for Brand operations.
 */
public interface IBrandService {
    BrandResponse createBrand(AddBrandDTO addBrandDTO);
    BrandResponse getBrandById(Long id);
    List<BrandResponse> getAllBrands();
    BrandResponse updateBrand(Long id, UpdateBrandDTO updateBrandDTO);
    void deleteBrand(Long id);
}

