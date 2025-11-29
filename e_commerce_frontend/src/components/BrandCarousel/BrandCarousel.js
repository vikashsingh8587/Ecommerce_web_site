import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './BrandCarousel.css';

const BrandCarousel = ({ brands }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const navigate = useNavigate();
  const itemsToShow = 7;
  const maxIndex = Math.max(0, brands.length - itemsToShow);

  const goToPrevious = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
  };

  const visibleBrands = brands.slice(currentIndex, currentIndex + itemsToShow);

  const getBrandImage = (brandName) => {
    const colors = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
      'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    ];
    const index = brandName.charCodeAt(0) % colors.length;
    return colors[index];
  };

  return (
    <div className="brand-carousel">
      {currentIndex > 0 && (
        <button className="carousel-nav-btn prev" onClick={goToPrevious}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18l-6-6 6-6"/>
          </svg>
        </button>
      )}

      <div className="carousel-track">
        {visibleBrands.map((brand) => (
          <div
            key={brand.id}
            className="brand-card"
            onClick={() => navigate(`/products?brand=${brand.name}`)}
          >
            <div 
              className="brand-image"
              style={{ background: getBrandImage(brand.name) }}
            >
              <div className="brand-icon">
                {brand.name.charAt(0).toUpperCase()}
              </div>
            </div>
            <div className="brand-info">
              <h3 className="brand-name">{brand.name}</h3>
            </div>
          </div>
        ))}
      </div>

      {currentIndex < maxIndex && (
        <button className="carousel-nav-btn next" onClick={goToNext}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 18l6-6-6-6"/>
          </svg>
        </button>
      )}
    </div>
  );
};

export default BrandCarousel;



