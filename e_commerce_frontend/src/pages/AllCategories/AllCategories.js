import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../../services/api';
import './AllCategories.css';

const AllCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await apiService.getCategories();
      setCategories(response.data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryImage = (categoryName) => {
    const colors = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
      'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    ];
    const index = categoryName.charCodeAt(0) % colors.length;
    return colors[index];
  };

  if (loading) {
    return <div className="loading">Loading categories...</div>;
  }

  return (
    <div className="all-categories">
      <div className="page-header">
        <h1>All Categories</h1>
        <p>Browse all available product categories</p>
      </div>

      <div className="categories-grid">
        {categories.map((category) => (
          <div
            key={category.id}
            className="category-card"
            onClick={() => navigate(`/products?category=${category.name}`)}
          >
            <div 
              className="category-image"
              style={{ background: getCategoryImage(category.name) }}
            >
              <div className="category-icon">
                {category.name.charAt(0).toUpperCase()}
              </div>
            </div>
            <div className="category-info">
              <h3 className="category-name">{category.name}</h3>
              {category.description && (
                <p className="category-description">{category.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AllCategories;



