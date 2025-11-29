import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategories } from '../../store/slices/categorySlice';
import { fetchBrands } from '../../store/slices/brandSlice';
import HeroCarousel from '../../components/HeroCarousel/HeroCarousel';
import CategoryCarousel from '../../components/CategoryCarousel/CategoryCarousel';
import BrandCarousel from '../../components/BrandCarousel/BrandCarousel';
import './HomePage.css';

const HomePage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items: categories, loading: categoriesLoading } = useSelector((state) => state.categories);
  const { items: brands, loading: brandsLoading } = useSelector((state) => state.brands);

  useEffect(() => {
    if (categories.length === 0) {
      dispatch(fetchCategories());
    }
    if (brands.length === 0) {
      dispatch(fetchBrands());
    }
  }, [dispatch, categories.length, brands.length]);

  return (
    <div className="homepage">
      <HeroCarousel />
      
      <section className="categories-section">
        <div className="section-header">
          <h2 className="section-title">Shop by Category</h2>
          <button 
            className="show-all-btn"
            onClick={() => navigate('/categories')}
          >
            Show All Categories
          </button>
        </div>
        {!categoriesLoading && categories.length > 0 && (
          <CategoryCarousel categories={categories} />
        )}
      </section>

      <section className="brands-section">
        <div className="section-header">
          <h2 className="section-title">Popular Brands</h2>
          <button 
            className="show-all-btn"
            onClick={() => navigate('/brands')}
          >
            Show All Brands
          </button>
        </div>
        {!brandsLoading && brands.length > 0 && (
          <BrandCarousel brands={brands} />
        )}
      </section>

      <section className="cta-section">
        <div className="cta-content">
          <h2 className="cta-title">Explore Our Complete Collection</h2>
          <p className="cta-description">
            Discover thousands of products across all categories and brands
          </p>
          <button 
            className="cta-button"
            onClick={() => navigate('/products')}
          >
            See All Products
          </button>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
