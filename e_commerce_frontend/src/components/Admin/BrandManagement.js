import React, { useState } from 'react';
import AddBrandForm from './AddBrandForm';
import UpdateBrandForm from './UpdateBrandForm';
import './AdminForms.css';

const BrandManagement = () => {
  const [mode, setMode] = useState('add');
  const [message, setMessage] = useState(null);

  const handleAddSuccess = () => {
    setMessage({ type: 'success', text: 'Brand added successfully!' });
    setMode('add');
  };

  const handleUpdateSuccess = () => {
    setMessage({ type: 'success', text: 'Brand updated successfully!' });
    setMode('add');
  };

  return (
    <div className="admin-management">
      <div className="admin-section-header">
        <h2>Brand Management</h2>
        <div className="mode-toggle">
          <button
            className={`mode-btn ${mode === 'add' ? 'active' : ''}`}
            onClick={() => setMode('add')}
          >
            ➕ Add Brand
          </button>
          <button
            className={`mode-btn ${mode === 'update' ? 'active' : ''}`}
            onClick={() => setMode('update')}
          >
            ✏️ Update Brand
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
        <AddBrandForm onSuccess={handleAddSuccess} />
      ) : (
        <UpdateBrandForm onSuccess={handleUpdateSuccess} />
      )}
    </div>
  );
};

export default BrandManagement;



