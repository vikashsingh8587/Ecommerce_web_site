import React, { useState, useEffect } from 'react';
import apiService from '../../services/api';
import './AdminForms.css';

const UpdateCategoryForm = ({ onSuccess }) => {
  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedCategoryId && categories.length > 0) {
      const cat = categories.find(c => c.id === parseInt(selectedCategoryId));
      if (cat) {
        setName(cat.name || '');
      }
    }
  }, [selectedCategoryId, categories]);

  const fetchCategories = async () => {
    try {
      const response = await apiService.getCategories();
      setCategories(response.data.items || response.data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCategoryId) {
      setError('Please select a category to update');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await apiService.updateCategory(selectedCategoryId, { name });
      setSelectedCategoryId('');
      setName('');
      fetchCategories();
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update category');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Select Category to Update *</label>
        <select
          value={selectedCategoryId}
          onChange={(e) => setSelectedCategoryId(e.target.value)}
          required
        >
          <option value="">Select a category</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
      </div>

      {selectedCategoryId && (
        <div className="form-group">
          <label>Category Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Enter category name"
          />
        </div>
      )}

      {error && <div className="form-error">{error}</div>}

      <button type="submit" className="submit-btn" disabled={loading || !selectedCategoryId}>
        {loading ? 'Updating...' : 'Update Category'}
      </button>
    </form>
  );
};

export default UpdateCategoryForm;



