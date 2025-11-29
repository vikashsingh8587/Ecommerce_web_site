import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../../services/api';
import './AllBrands.css';

const AllBrands = () => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    try {
      const response = await apiService.getBrands();
      setBrands(response.data || []);
    } catch (error) {
      console.error('Error fetching brands:', error);
    } finally {
      setLoading(false);
    }
  };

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

  if (loading) {
    return <div className="loading">Loading brands...</div>;
  }

  return (
    <div className="all-brands">
      <div className="page-header">
        <h1>All Brands</h1>
        <p>Explore products from all our trusted brands</p>
      </div>

      <div className="brands-grid">
        {brands.map((brand) => (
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
              {brand.description && (
                <p className="brand-description">{brand.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AllBrands;



