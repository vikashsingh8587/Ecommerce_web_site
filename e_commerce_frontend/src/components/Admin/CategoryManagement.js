import React, { useState, useEffect } from 'react';
import apiService from '../../services/api';
import AddCategoryForm from './AddCategoryForm';
import UpdateCategoryForm from './UpdateCategoryForm';
import './AdminForms.css';

const CategoryManagement = () => {
  const [mode, setMode] = useState('add');
  const [message, setMessage] = useState(null);

  const handleAddSuccess = () => {
    setMessage({ type: 'success', text: 'Category added successfully!' });
    setMode('add');
  };

  const handleUpdateSuccess = () => {
    setMessage({ type: 'success', text: 'Category updated successfully!' });
    setMode('add');
  };

  return (
    <div className="admin-management">
      <div className="admin-section-header">
        <h2>Category Management</h2>
        <div className="mode-toggle">
          <button
            className={`mode-btn ${mode === 'add' ? 'active' : ''}`}
            onClick={() => setMode('add')}
          >
            ➕ Add Category
          </button>
          <button
            className={`mode-btn ${mode === 'update' ? 'active' : ''}`}
            onClick={() => setMode('update')}
          >
            ✏️ Update Category
          </button>
        </div>
      </div>

      {message && (
        <div className={`admin-message ${message.type}`}>
          {message.text}
          <button onClick={() => setMessage(null)}>×</button>
        </div>
      )}

      {mode === 'add' ? (
        <AddCategoryForm onSuccess={handleAddSuccess} />
      ) : (
        <UpdateCategoryForm onSuccess={handleUpdateSuccess} />
      )}
    </div>
  );
};

export default CategoryManagement;



