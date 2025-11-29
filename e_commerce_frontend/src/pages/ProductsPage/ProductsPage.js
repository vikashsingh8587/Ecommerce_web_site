import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { fetchProducts, searchProducts } from '../../store/slices/productSlice';
import ProductFilter from '../../components/ProductFilter/ProductFilter';
import ProductCard from '../../components/ProductCard/ProductCard';
import './ProductsPage.css';

const ProductsPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { items: products = [], loading, pagination, error } = useSelector((state) => state.products);
  
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(0);
  const [size] = useState(12); // Reduced for better pagination
  const hasInitializedRef = useRef(false);
  const lastSearchRef = useRef(null);

  // Get search query from URL
  const searchQuery = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const brand = searchParams.get('brand') || '';
  const pageParam = parseInt(searchParams.get('page') || '0');

  // Initial load - ALWAYS fetch products on mount
  useEffect(() => {
    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true;
      const urlFilters = {};
      if (category) urlFilters.category = category;
      if (brand) urlFilters.brand = brand;
      
      setFilters(urlFilters);
      setPage(pageParam);
      lastSearchRef.current = searchQuery;
      
      // On initial load, if no search query, fetch ALL products
      if (searchQuery && searchQuery.trim()) {
        dispatch(searchProducts({ query: searchQuery, page: pageParam, size }));
      } else {
        // IMPORTANT: Always fetch all products on initial load if no search
        console.log('Fetching all products on initial load', { page: pageParam, size, filters: urlFilters });
        dispatch(fetchProducts({ page: pageParam, size, filters: urlFilters })).catch(err => {
          console.error('Error fetching products:', err);
        });
      }
    }
  }, []); // Only run once on mount

  // Load products when URL changes (search or filters) - AFTER initial load
  useEffect(() => {
    if (!hasInitializedRef.current) {
      return; // Wait for initial load
    }

    const urlFilters = {};
    if (category) urlFilters.category = category;
    if (brand) urlFilters.brand = brand;

    setFilters(urlFilters);
    
    // Check if search query or page changed
    const currentSearch = searchQuery;
    const searchChanged = currentSearch !== lastSearchRef.current;
    const pageChanged = pageParam !== page;

    if (searchChanged || pageChanged) {
      lastSearchRef.current = currentSearch;
      setPage(pageParam);
      
      if (currentSearch && currentSearch.trim()) {
        // User searched - show search results
        dispatch(searchProducts({ query: currentSearch, page: pageParam, size }));
      } else {
        // No search - show ALL products
        dispatch(fetchProducts({ page: pageParam, size, filters: urlFilters }));
      }
    } else if (category || brand) {
      // Only filters changed, fetch with filters
      setPage(pageParam);
      dispatch(fetchProducts({ page: pageParam, size, filters: urlFilters }));
    }
  }, [searchQuery, category, brand, pageParam, dispatch, size, page]);

  // Handle filter changes
  const handleFilterChange = useCallback((newFilters) => {
    setFilters(newFilters);
    setPage(0);
    lastSearchRef.current = ''; // Reset search when filtering
    
    // Update URL with filters (remove search query)
    const params = new URLSearchParams();
    if (newFilters.category) params.set('category', newFilters.category);
    if (newFilters.brand) params.set('brand', newFilters.brand);
    navigate(`/products?${params.toString()}`);
    
    // Fetch products with new filters (ALL products matching filters)
    dispatch(fetchProducts({ page: 0, size, filters: newFilters }));
  }, [dispatch, size, navigate]);

  // Handle page changes
  const handlePageChange = useCallback((newPage) => {
    setPage(newPage);
    
    // Update URL with new page
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (filters.category) params.set('category', filters.category);
    if (filters.brand) params.set('brand', filters.brand);
    if (newPage > 0) params.set('page', newPage.toString());
    navigate(`/products?${params.toString()}`);
    
    // IMMEDIATELY fetch products for the new page
    const urlFilters = {};
    if (filters.category) urlFilters.category = filters.category;
    if (filters.brand) urlFilters.brand = filters.brand;
    
    if (searchQuery && searchQuery.trim()) {
      dispatch(searchProducts({ query: searchQuery, page: newPage, size }));
    } else {
      dispatch(fetchProducts({ page: newPage, size, filters: urlFilters }));
    }
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [searchQuery, filters, navigate, dispatch, size]);

  const handleProductClick = (productId) => {
    // Smooth transition before navigation
    document.body.style.opacity = '0.8';
    setTimeout(() => {
      navigate(`/products/${productId}`);
      document.body.style.opacity = '1';
    }, 150);
  };

  return (
    <div className="products-page">
      <div className="products-container">
        <aside className="filter-sidebar">
          <ProductFilter onFilterChange={handleFilterChange} initialFilters={filters} />
        </aside>
        
        <main className="products-main">
          <h1 className="products-title">
            {searchQuery ? `Search Results for "${searchQuery}"` : 'All Products'}
          </h1>
          
          {error && (
            <div className="error-container" style={{ padding: '2rem', color: 'red', textAlign: 'center' }}>
              <p>Error: {error}</p>
            </div>
          )}
          
          {loading && products.length === 0 ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p className="loading-text">Loading products...</p>
            </div>
          ) : loading && products.length > 0 ? (
            <>
              <div className="products-grid loading">
                {products.map((product, index) => (
                  <div 
                    key={product.id}
                    className="product-card-wrapper"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <ProductCard
                      product={product}
                      onClick={() => handleProductClick(product.id)}
                    />
                  </div>
                ))}
                {/* Skeleton loaders for remaining items */}
                {Array.from({ length: Math.min(6, size - products.length) }).map((_, index) => (
                  <div key={`skeleton-${index}`} className="skeleton-card">
                    <div className="skeleton-image"></div>
                    <div className="skeleton-content">
                      <div className="skeleton-line medium"></div>
                      <div className="skeleton-line short"></div>
                      <div className="skeleton-line medium"></div>
                    </div>
                  </div>
                ))}
              </div>
              {pagination && pagination.totalPages > 1 && (
                <div className="pagination">
                  <button
                    className="pagination-btn prev-btn"
                    disabled={page === 0}
                    onClick={() => handlePageChange(Math.max(0, page - 1))}
                  >
                    ← Previous
                  </button>
                  <div className="pagination-numbers">
                    {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                      let pageNum;
                      if (pagination.totalPages <= 5) {
                        pageNum = i;
                      } else if (page < 3) {
                        pageNum = i;
                      } else if (page > pagination.totalPages - 4) {
                        pageNum = pagination.totalPages - 5 + i;
                      } else {
                        pageNum = page - 2 + i;
                      }
                      return (
                        <button
                          key={pageNum}
                          className={`pagination-number ${page === pageNum ? 'active' : ''}`}
                          onClick={() => handlePageChange(pageNum)}
                        >
                          {pageNum + 1}
                        </button>
                      );
                    })}
                  </div>
                  <span className="pagination-info">
                    Page {page + 1} of {pagination.totalPages}
                  </span>
                  <button
                    className="pagination-btn next-btn"
                    disabled={page >= pagination.totalPages - 1}
                    onClick={() => handlePageChange(Math.min(pagination.totalPages - 1, page + 1))}
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="products-content">
              {!loading && products.length === 0 && !error && (
                <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
                  <p>No products found. Trying to fetch products...</p>
                  <button onClick={() => dispatch(fetchProducts({ page: 0, size: 100, filters: {} }))}>
                    Refresh Products
                  </button>
                </div>
              )}
              {products && Array.isArray(products) && products.length > 0 ? (
                <>
                  <div className="products-grid">
                    {products.map((product, index) => (
                      <div 
                        key={product.id}
                        className="product-card-wrapper"
                        style={{ animationDelay: `${index * 0.05}s` }}
                      >
                        <ProductCard
                          product={product}
                          onClick={() => handleProductClick(product.id)}
                        />
                      </div>
                    ))}
                  </div>
                  
                  {pagination && pagination.totalPages > 1 && (
                    <div className="pagination">
                      <button
                        className="pagination-btn prev-btn"
                        disabled={page === 0}
                        onClick={() => handlePageChange(Math.max(0, page - 1))}
                      >
                        ← Previous
                      </button>
                      <div className="pagination-numbers">
                        {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                          let pageNum;
                          if (pagination.totalPages <= 5) {
                            pageNum = i;
                          } else if (page < 3) {
                            pageNum = i;
                          } else if (page > pagination.totalPages - 4) {
                            pageNum = pagination.totalPages - 5 + i;
                          } else {
                            pageNum = page - 2 + i;
                          }
                          return (
                            <button
                              key={pageNum}
                              className={`pagination-number ${page === pageNum ? 'active' : ''}`}
                              onClick={() => handlePageChange(pageNum)}
                            >
                              {pageNum + 1}
                            </button>
                          );
                        })}
                      </div>
                      <span className="pagination-info">
                        Page {page + 1} of {pagination.totalPages}
                      </span>
                      <button
                        className="pagination-btn next-btn"
                        disabled={page >= pagination.totalPages - 1}
                        onClick={() => handlePageChange(Math.min(pagination.totalPages - 1, page + 1))}
                      >
                        Next →
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="no-products">
                  <p>{searchQuery ? `No products found for "${searchQuery}"` : 'No products found'}</p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ProductsPage;
