import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchCategories } from '../../store/slices/categorySlice';
import { fetchBrands } from '../../store/slices/brandSlice';
import './ProductFilter.css';

const ProductFilter = ({ onFilterChange, initialFilters = {} }) => {
  const dispatch = useDispatch();
  const { items: categories } = useSelector((state) => state.categories);
  const { items: brands } = useSelector((state) => state.brands);
  const debounceTimer = useRef(null);
  const onFilterChangeRef = useRef(onFilterChange);
  const lastFiltersRef = useRef(null); // Start as null to prevent initial trigger
  const isInitialMountRef = useRef(true);
  
  const [filters, setFilters] = useState({
    title: initialFilters.title || '',
    category: initialFilters.category || '',
    brand: initialFilters.brand || '',
    minPrice: initialFilters.minPrice || '',
    maxPrice: initialFilters.maxPrice || '',
    minRating: initialFilters.minRating || '',
    maxRating: initialFilters.maxRating || '',
    minStock: initialFilters.minStock || '',
    maxStock: initialFilters.maxStock || '',
  });

  // Update ref when callback changes
  useEffect(() => {
    onFilterChangeRef.current = onFilterChange;
  }, [onFilterChange]);

  // Sync filters when initialFilters change (from URL params)
  useEffect(() => {
    if (initialFilters.category || initialFilters.brand) {
      setFilters(prev => ({
        ...prev,
        category: initialFilters.category || prev.category,
        brand: initialFilters.brand || prev.brand,
      }));
    }
  }, [initialFilters.category, initialFilters.brand]);

  useEffect(() => {
    if (categories.length === 0) {
      dispatch(fetchCategories());
    }
    if (brands.length === 0) {
      dispatch(fetchBrands());
    }
  }, [dispatch, categories.length, brands.length]);

  // Debounced filter change to prevent blinking - only trigger when filters actually change
  useEffect(() => {
    // Skip on initial mount
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      lastFiltersRef.current = JSON.stringify(filters);
      return;
    }
    
    const currentFiltersStr = JSON.stringify(filters);
    
    // Check if filters actually changed
    if (currentFiltersStr === lastFiltersRef.current) {
      return; // No change, don't trigger
    }
    
    lastFiltersRef.current = currentFiltersStr;
    
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    debounceTimer.current = setTimeout(() => {
      const cleanFilters = {};
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          if (key === 'minPrice' || key === 'maxPrice' || key === 'minRating' || key === 'maxRating' || key === 'minStock' || key === 'maxStock') {
            const numValue = parseFloat(value);
            if (!isNaN(numValue)) {
              cleanFilters[key] = numValue;
            }
          } else {
            cleanFilters[key] = value;
          }
        }
      });
      
      if (onFilterChangeRef.current) {
        onFilterChangeRef.current(cleanFilters);
      }
    }, 600); // 600ms debounce to prevent blinking

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [filters]); // Only depend on filters, not onFilterChange

  const handleChange = (field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleReset = () => {
    setFilters({
      title: '',
      category: '',
      brand: '',
      minPrice: '',
      maxPrice: '',
      minRating: '',
      maxRating: '',
      minStock: '',
      maxStock: '',
    });
  };

  return (
    <div className="product-filter">
      <div className="filter-header">
        <h3>Filters</h3>
        <button className="reset-btn" onClick={handleReset}>Reset</button>
      </div>

      <div className="filter-section">
        <label>Product Title</label>
        <input
          type="text"
          placeholder="Search products..."
          value={filters.title}
          onChange={(e) => handleChange('title', e.target.value)}
        />
      </div>

      <div className="filter-section">
        <label>Category</label>
        <select
          value={filters.category}
          onChange={(e) => handleChange('category', e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-section">
        <label>Brand</label>
        <select
          value={filters.brand}
          onChange={(e) => handleChange('brand', e.target.value)}
        >
          <option value="">All Brands</option>
          {brands.map((brand) => (
            <option key={brand.id} value={brand.name}>
              {brand.name}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-section">
        <label>Price Range</label>
        <div className="price-inputs">
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) => handleChange('minPrice', e.target.value)}
          />
          <span>to</span>
          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) => handleChange('maxPrice', e.target.value)}
          />
        </div>
      </div>

      <div className="filter-section">
        <label>Rating Range</label>
        <div className="price-inputs">
          <input
            type="number"
            step="0.1"
            min="0"
            max="5"
            placeholder="Min"
            value={filters.minRating}
            onChange={(e) => handleChange('minRating', e.target.value)}
          />
          <span>to</span>
          <input
            type="number"
            step="0.1"
            min="0"
            max="5"
            placeholder="Max"
            value={filters.maxRating}
            onChange={(e) => handleChange('maxRating', e.target.value)}
          />
        </div>
      </div>

      <div className="filter-section">
        <label>Stock Range</label>
        <div className="price-inputs">
          <input
            type="number"
            placeholder="Min"
            value={filters.minStock}
            onChange={(e) => handleChange('minStock', e.target.value)}
          />
          <span>to</span>
          <input
            type="number"
            placeholder="Max"
            value={filters.maxStock}
            onChange={(e) => handleChange('maxStock', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
};

export default ProductFilter;
