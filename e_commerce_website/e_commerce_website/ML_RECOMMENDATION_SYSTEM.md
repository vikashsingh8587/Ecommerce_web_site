# Machine Learning Recommendation System

## Overview
This document explains the ML-based recommendation system implemented in the e-commerce website.

## Algorithm Type: Hybrid Recommendation System

### 1. **Content-Based Filtering (60% weight)**
- **Category Similarity**: 40% weight
  - Matches products in the same category
  - Exact match = full score
  
- **Brand Similarity**: 30% weight
  - Matches products from the same brand
  - Exact match = full score
  
- **Tag Similarity**: 20% weight
  - Uses Jaccard Index for tag overlap
  - Formula: `similarity = intersection_size / union_size`
  
- **Price Similarity**: 10% weight
  - Uses Gaussian kernel for price matching
  - Formula: `similarity = exp(-(price_diff²) / (2 * sigma²))`
  - Similar priced products get higher score

### 2. **Collaborative Filtering (40% weight)**
- **Association Rules**: Tracks products viewed together
- **Frequency Scoring**: More associations = higher score
- **Learning**: Records product views to build associations
- **Formula**: `score = min(1.0, association_count / 10.0)`

### 3. **Hybrid Approach**
- **Final Score**: `(0.6 * content_score) + (0.4 * collaborative_score)`
- **Rating Boost**: Products with rating > 4.0 get 1.1x multiplier
- **Sorting**: Products sorted by final score (descending)

## ML Techniques Used

### 1. **Feature Engineering**
- Category matching
- Brand matching
- Tag set operations (Jaccard Index)
- Price similarity (Gaussian kernel)

### 2. **Similarity Metrics**
- **Jaccard Index**: For tag similarity
- **Gaussian Kernel**: For price similarity
- **Weighted Combination**: For final scoring

### 3. **Association Rule Mining**
- Tracks product co-occurrence
- Builds association matrix
- Learns from user behavior

## How It Works

### Data Collection
```java
// Records product views
recordProductAssociation(productId1, productId2);
```

### Recommendation Generation
1. Get all products
2. Calculate similarity for each product
3. Apply ML algorithms:
   - Content-based filtering
   - Collaborative filtering
   - Hybrid combination
4. Sort by score
5. Return top N recommendations

### Learning Process
- Every product view is recorded
- Associations are built over time
- System improves with more data

## Algorithm Complexity

- **Time Complexity**: O(n*m) where:
  - n = number of products
  - m = number of features (category, brand, tags, price)
  
- **Space Complexity**: O(n²) for association matrix

## Advantages

1. **Hybrid Approach**: Combines content and collaborative filtering
2. **Real-time Learning**: Learns from user behavior
3. **Feature-rich**: Uses multiple product attributes
4. **Scalable**: Efficient algorithms
5. **Accurate**: Weighted scoring provides good recommendations

## Code Location

- **Backend Service**: `src/main/java/.../Service/Recommendation/RecommendationService.java`
- **Controller**: `src/main/java/.../Controller/RecommendationController.java`
- **Frontend Component**: `src/components/YouMayAlsoLike/YouMayAlsoLike.js`
- **API Integration**: `src/services/api.js`

## API Endpoints

- `GET /api/recommendations/product/{productId}?limit=8` - Get recommendations
- `POST /api/recommendations/record-view` - Record product view for ML learning

## Future Enhancements

1. **Deep Learning**: Use neural networks for better recommendations
2. **User Personalization**: User-specific recommendations
3. **A/B Testing**: Test different algorithms
4. **Real-time Updates**: Update recommendations in real-time
5. **Multi-factor Scoring**: Add more features (reviews, ratings, etc.)



