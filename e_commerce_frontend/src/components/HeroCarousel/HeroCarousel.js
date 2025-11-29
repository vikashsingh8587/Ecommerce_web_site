import React, { useState, useEffect } from 'react';
import './HeroCarousel.css';

const HeroCarousel = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Cartoon/animated e-commerce themed images from Unsplash
  const slides = [
     {
      id: 1,
      image: 'https://cdn.shopify.com/s/files/1/1012/2362/files/Reduce_Reuse_Recycle_large.jpg?v=1502839302',
      title: 'Happy Shopping',
      description: 'Your one-stop shop'
    },

    {
      id: 2,
      image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&h=600&fit=crop',
      title: 'Shop with Style & Donate also with Style',
      description: 'Discover amazing products'
    },
    {
      id: 3,
      image: 'https://images.unsplash.com/photo-1556740758-90de374c12ad?w=1200&h=600&fit=crop',
      title: 'ModerWay To connect People',
      description: 'Experience the future of e-commerce'
    },
     {
      id: 4,
      image: 'https://cdn.shopify.com/s/files/1/1012/2362/files/Reduce_Reuse_Recycle_large.jpg?v=1502839302',
      title: 'Happy Shopping',
      description: 'Your one-stop shop'
    },
    {
      id: 5,
      image: 'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?w=1200&h=600&fit=crop',
      title: 'Quality Products & Reuse with Us',
      description: 'Find what you need'
    },
    {
      id: 6,
      image: 'https://images.unsplash.com/photo-1556742111-a301076d9d18?w=1200&h=600&fit=crop',
      title: 'Best Deals',
      description: 'Donate and Save more & Save Earth'
    },
    {
      id: 7,
      image: 'https://images.unsplash.com/photo-1556912173-46d90f5e3c5c?w=1200&h=600&fit=crop',
      title: 'Fast Delivery',
      description: 'Get it delivered to your door'
    },
    {
      id: 8,
      image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&h=600&fit=crop',
      title: 'Happy Shopping',
      description: 'Your one-stop shop'
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [slides.length]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const goToPrevious = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  return (
    <div className="hero-carousel">
      <div className="carousel-container">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`carousel-slide ${index === currentSlide ? 'active' : ''}`}
            style={{ backgroundImage: `url(${slide.image})` }}
          >
            <div className="slide-overlay">
              <div className="slide-content">
                <h2 className="slide-title">{slide.title}</h2>
                <p className="slide-description">{slide.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button className="carousel-btn prev-btn" onClick={goToPrevious}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M15 18l-6-6 6-6"/>
        </svg>
      </button>

      <button className="carousel-btn next-btn" onClick={goToNext}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 18l6-6-6-6"/>
        </svg>
      </button>

      <div className="carousel-indicators">
        {slides.map((_, index) => (
          <button
            key={index}
            className={`indicator ${index === currentSlide ? 'active' : ''}`}
            onClick={() => goToSlide(index)}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroCarousel;
