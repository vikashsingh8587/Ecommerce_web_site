import React, { useState } from 'react';
import apiService from '../../services/api';
import './AddressStep.css';

const AddressStep = ({ addresses, selectedAddressId, onAddressSelect, onNext, onAddressAdded }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    isDefault: false,
    addressType: 'SHIPPING'
  });
  const [loading, setLoading] = useState(false);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiService.addAddress(formData);
      await onAddressAdded();
      setShowAddForm(false);
      setFormData({
        fullName: '',
        phoneNumber: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'India',
        isDefault: false,
        addressType: 'SHIPPING'
      });
    } catch (error) {
      console.error('Error adding address:', error);
      alert(error.response?.data?.message || 'Failed to add address. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="address-step">
      <h2>Select Delivery Address</h2>
      
      {addresses.length === 0 && !showAddForm && (
        <div className="no-addresses">
          <p>No addresses found. Please add an address to continue.</p>
        </div>
      )}

      <div className="addresses-list">
        {addresses.map(address => (
          <div
            key={address.id}
            className={`address-card ${selectedAddressId === address.id ? 'selected' : ''}`}
            onClick={() => onAddressSelect(address.id)}
          >
            <input
              type="radio"
              name="address"
              checked={selectedAddressId === address.id}
              onChange={() => onAddressSelect(address.id)}
            />
            <div className="address-details">
              <div className="address-header">
                <h4>{address.fullName}</h4>
                {address.isDefault && <span className="default-badge">Default</span>}
              </div>
              <p>{address.phoneNumber}</p>
              <p>{address.addressLine1}</p>
              {address.addressLine2 && <p>{address.addressLine2}</p>}
              <p>{address.city}, {address.state} {address.postalCode}</p>
              <p>{address.country}</p>
            </div>
          </div>
        ))}
      </div>

      <button
        className="add-address-btn"
        onClick={() => setShowAddForm(!showAddForm)}
        type="button"
      >
        {showAddForm ? 'Cancel' : '+ Add New Address'}
      </button>

      {showAddForm && (
        <form className="add-address-form" onSubmit={handleAddAddress}>
          <h3>Add New Address</h3>
          <div className="form-row">
            <input
              type="text"
              placeholder="Full Name *"
              value={formData.fullName}
              onChange={(e) => setFormData({...formData, fullName: e.target.value})}
              required
            />
            <input
              type="tel"
              placeholder="Phone Number *"
              value={formData.phoneNumber}
              onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
              required
            />
          </div>
          <input
            type="text"
            placeholder="Address Line 1 *"
            value={formData.addressLine1}
            onChange={(e) => setFormData({...formData, addressLine1: e.target.value})}
            required
          />
          <input
            type="text"
            placeholder="Address Line 2 (Optional)"
            value={formData.addressLine2}
            onChange={(e) => setFormData({...formData, addressLine2: e.target.value})}
          />
          <div className="form-row">
            <input
              type="text"
              placeholder="City *"
              value={formData.city}
              onChange={(e) => setFormData({...formData, city: e.target.value})}
              required
            />
            <input
              type="text"
              placeholder="State *"
              value={formData.state}
              onChange={(e) => setFormData({...formData, state: e.target.value})}
              required
            />
          </div>
          <div className="form-row">
            <input
              type="text"
              placeholder="Postal Code *"
              value={formData.postalCode}
              onChange={(e) => setFormData({...formData, postalCode: e.target.value})}
              required
            />
            <input
              type="text"
              placeholder="Country *"
              value={formData.country}
              onChange={(e) => setFormData({...formData, country: e.target.value})}
              required
            />
          </div>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={formData.isDefault}
              onChange={(e) => setFormData({...formData, isDefault: e.target.checked})}
            />
            Set as default address
          </label>
          <div className="form-actions">
            <button type="submit" className="btn-save-address" disabled={loading}>
              {loading ? 'Saving...' : 'Save Address'}
            </button>
          </div>
        </form>
      )}

      {selectedAddressId && (
        <button className="continue-btn" onClick={onNext}>
          Continue to Order Summary
        </button>
      )}
    </div>
  );
};

export default AddressStep;



