package com.e_commerce_website.e_commerce_website.Service.Product;

import com.e_commerce_website.e_commerce_website.Dto.AddProductDTO;
import com.e_commerce_website.e_commerce_website.Dto.ProductFilterDTO;
import com.e_commerce_website.e_commerce_website.Dto.Response.PageResponse;
import com.e_commerce_website.e_commerce_website.Dto.Response.ProductResponse;
import com.e_commerce_website.e_commerce_website.Dto.UpdateProductDTO;
import com.e_commerce_website.e_commerce_website.Model.Product;

import java.util.List;

/**
 * IProductService
 * Service interface for Product operations.
 */
public interface IProductService {
    ProductResponse createProduct(AddProductDTO addProductDTO);
    List<ProductResponse> createMultipleProducts(List<AddProductDTO> addProductDTOs);
    ProductResponse getProductById(Long id);
    PageResponse<ProductResponse> getAllProducts(int pageNumber, int pageSize);
    PageResponse<ProductResponse> filterProducts(ProductFilterDTO filterDTO, int pageNumber, int pageSize);
    PageResponse<ProductResponse> searchProducts(String searchQuery, int pageNumber, int pageSize);
    ProductResponse updateProduct(Long id, UpdateProductDTO updateProductDTO);
    void deleteProduct(Long id);
    Product findOrCreateCategory(String categoryName);
    Product findOrCreateBrand(String brandName);
}

