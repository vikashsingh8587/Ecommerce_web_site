import React, { useState } from 'react';
import apiService from '../../services/api';
import './AdminForms.css';

const AddBrandForm = ({ onSuccess }) => {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await apiService.createBrand({ name });
      setName('');
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create brand');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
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

      {error && <div className="form-error">{error}</div>}

      <button type="submit" className="submit-btn" disabled={loading}>
        {loading ? 'Creating...' : 'Create Brand'}
      </button>
    </form>
  );
};

export default AddBrandForm;



