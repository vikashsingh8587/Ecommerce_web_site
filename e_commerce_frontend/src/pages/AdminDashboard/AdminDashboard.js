import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import ProductManagement from '../../components/Admin/ProductManagement';
import CategoryManagement from '../../components/Admin/CategoryManagement';
import BrandManagement from '../../components/Admin/BrandManagement';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('products');

  // Check if user is admin
  if (!user || user.role !== 'ADMIN') {
    navigate('/');
    return null;
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <p>Welcome, {user.firstName || user.username}!</p>
      </div>

      <div className="admin-container">
        <div className="admin-sidebar">
          <button
            className={`admin-nav-btn ${activeSection === 'products' ? 'active' : ''}`}
            onClick={() => setActiveSection('products')}
          >
            📦 Products
          </button>
          <button
            className={`admin-nav-btn ${activeSection === 'categories' ? 'active' : ''}`}
            onClick={() => setActiveSection('categories')}
          >
            🏷️ Categories
          </button>
          <button
            className={`admin-nav-btn ${activeSection === 'brands' ? 'active' : ''}`}
            onClick={() => setActiveSection('brands')}
          >
            🏢 Brands
          </button>
        </div>

        <div className="admin-content">
          {activeSection === 'products' && <ProductManagement />}
          {activeSection === 'categories' && <CategoryManagement />}
          {activeSection === 'brands' && <BrandManagement />}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;



