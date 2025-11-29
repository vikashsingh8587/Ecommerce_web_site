import React from 'react';
import { useNavigate } from 'react-router-dom';
import './SubcategoryGrid.css';

const SubcategoryGrid = ({ subcategories }) => {
  const navigate = useNavigate();
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];
  
  const displayedSubcategories = subcategories.slice(0, 8);
  const remainingCount = subcategories.length - 8;

  const handleSubcategoryClick = (id) => {
    navigate(`/subcategory/${id}`);
  };

  const handleViewAll = () => {
    navigate('/products');
  };

  return (
    <div className="subcategory-section">
      <h2 className="section-title">Shop by Category</h2>
      <div className="subcategory-grid">
        {displayedSubcategories.map((subcategory, index) => (
          <div
            key={subcategory.id}
            className="subcategory-box"
            style={{ backgroundColor: colors[index % colors.length] }}
            onClick={() => handleSubcategoryClick(subcategory.id)}
          >
            <div className="subcategory-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="white">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
              </svg>
            </div>
            <h3 className="subcategory-name">{subcategory.name}</h3>
            {subcategory.category && (
              <p className="subcategory-category">{subcategory.category.name}</p>
            )}
          </div>
        ))}
      </div>
      {remainingCount > 0 && (
        <div className="view-all-link">
          <button onClick={handleViewAll}>
            View All Subcategories ({subcategories.length})
          </button>
        </div>
      )}
    </div>
  );
};

export default SubcategoryGrid;


