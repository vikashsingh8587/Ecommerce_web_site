package com.e_commerce_website.e_commerce_website.Dto.Response;

import com.e_commerce_website.e_commerce_website.Dto.DimensionsDTO;
import com.e_commerce_website.e_commerce_website.Dto.MetaDTO;
import com.e_commerce_website.e_commerce_website.Model.Product;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * ProductResponse
 * Response DTO for Product entity.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductResponse {
    private Long id;
    private String title;
    private String description;
    private String category;
    private Double price;
    private Double discountPercentage;
    private Double rating;
    private Integer stock;
    private List<String> tags;
    private String brand;
    private String sku;
    private Double weight;
    private DimensionsDTO dimensions;
    private String warrantyInformation;
    private String shippingInformation;
    private String availabilityStatus;
    private List<ReviewResponse> reviews;
    private String returnPolicy;
    private Integer minimumOrderQuantity;
    private MetaDTO meta;
    private List<String> images;
    private String thumbnail;

    public static ProductResponse fromEntity(Product product) {
        ProductResponse response = new ProductResponse();
        response.setId(product.getId());
        response.setTitle(product.getTitle());
        response.setDescription(product.getDescription());
        response.setCategory(product.getCategory() != null ? product.getCategory().getName() : null);
        response.setPrice(product.getPrice());
        response.setDiscountPercentage(product.getDiscountPercentage());
        response.setRating(product.getRating());
        response.setStock(product.getStock());
        response.setTags(product.getTags());
        response.setBrand(product.getBrand() != null ? product.getBrand().getName() : null);
        response.setSku(product.getSku());
        response.setWeight(product.getWeight());
        
        if (product.getDimensions() != null) {
            response.setDimensions(new DimensionsDTO(
                product.getDimensions().getWidth(),
                product.getDimensions().getHeight(),
                product.getDimensions().getDepth()
            ));
        }
        
        response.setWarrantyInformation(product.getWarrantyInformation());
        response.setShippingInformation(product.getShippingInformation());
        response.setAvailabilityStatus(product.getAvailabilityStatus());
        
        if (product.getReviews() != null) {
            response.setReviews(product.getReviews().stream()
                .map(ReviewResponse::fromEntity)
                .collect(Collectors.toList()));
        }
        
        response.setReturnPolicy(product.getReturnPolicy());
        response.setMinimumOrderQuantity(product.getMinimumOrderQuantity());
        
        if (product.getMeta() != null) {
            response.setMeta(new MetaDTO(
                product.getMeta().getCreatedAt(),
                product.getMeta().getUpdatedAt(),
                product.getMeta().getBarcode(),
                product.getMeta().getQrCode()
            ));
        }
        
        if (product.getImages() != null && !product.getImages().isEmpty()) {
            List<String> imageUrls = product.getImages().stream()
                .map(img -> img.getImageUrl())
                .collect(Collectors.toList());
            response.setImages(imageUrls);
            
            String thumbnail = product.getImages().stream()
                .filter(img -> img.getThumbnailUrl() != null)
                .map(img -> img.getThumbnailUrl())
                .findFirst()
                .orElse(imageUrls.isEmpty() ? null : imageUrls.get(0));
            response.setThumbnail(thumbnail);
        } else {
            response.setImages(new ArrayList<>());
            response.setThumbnail(null);
        }
        
        return response;
    }
}

