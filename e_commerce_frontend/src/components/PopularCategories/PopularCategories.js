import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import './PopularCategories.css';

const PopularCategories = ({ categories }) => {
  const navigate = useNavigate();
  const popularCategories = categories.slice(0, 12);

  const handleViewAll = () => {
    navigate('/products');
  };

  return (
    <div className="popular-categories-section">
      <div className="section-header">
        <h2 className="section-title">Popular Categories</h2>
        <button className="view-all-link-btn" onClick={handleViewAll}>
          View All Categories
        </button>
      </div>
      
      <Swiper
        modules={[Navigation]}
        spaceBetween={20}
        slidesPerView={4}
        navigation={true}
        breakpoints={{
          640: { slidesPerView: 2 },
          768: { slidesPerView: 3 },
          1024: { slidesPerView: 4 },
        }}
        className="categories-swiper"
      >
        {popularCategories.map((category) => (
          <SwiperSlide key={category.id}>
            <div className="category-card">
              <div className="category-image">
                <img
                  src={`https://images.unsplash.com/photo-${1500000000000 + category.id}?w=300`}
                  alt={category.name}
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300';
                  }}
                />
              </div>
              <h3 className="category-name">{category.name}</h3>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default PopularCategories;


