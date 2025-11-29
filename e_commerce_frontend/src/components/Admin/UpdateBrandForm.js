import React, { useState, useEffect } from 'react';
import apiService from '../../services/api';
import './AdminForms.css';

const UpdateBrandForm = ({ onSuccess }) => {
  const [brands, setBrands] = useState([]);
  const [selectedBrandId, setSelectedBrandId] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBrands();
  }, []);

  useEffect(() => {
    if (selectedBrandId && brands.length > 0) {
      const brand = brands.find(b => b.id === parseInt(selectedBrandId));
      if (brand) {
        setName(brand.name || '');
      }
    }
  }, [selectedBrandId, brands]);

  const fetchBrands = async () => {
    try {
      const response = await apiService.getBrands();
      setBrands(response.data.items || response.data || []);
    } catch (error) {
      console.error('Error fetching brands:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBrandId) {
      setError('Please select a brand to update');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await apiService.updateBrand(selectedBrandId, { name });
      setSelectedBrandId('');
      setName('');
      fetchBrands();
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update brand');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Select Brand to Update *</label>
        <select
          value={selectedBrandId}
          onChange={(e) => setSelectedBrandId(e.target.value)}
          required
        >
          <option value="">Select a brand</option>
          {brands.map(brand => (
            <option key={brand.id} value={brand.id}>{brand.name}</option>
          ))}
        </select>
      </div>

      {selectedBrandId && (
        <div className="form-group">
          <label>Brand Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Enter brand name"
          />
        </div>
      )}

      {error && <div className="form-error">{error}</div>}

      <button type="submit" className="submit-btn" disabled={loading || !selectedBrandId}>
        {loading ? 'Updating...' : 'Update Brand'}
      </button>
    </form>
  );
};

export default UpdateBrandForm;



