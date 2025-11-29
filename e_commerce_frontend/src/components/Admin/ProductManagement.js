import React, { useState, useEffect } from 'react';
import apiService from '../../services/api';
import AddProductForm from './AddProductForm';
import UpdateProductForm from './UpdateProductForm';
import './AdminForms.css';

const ProductManagement = () => {
  const [mode, setMode] = useState('add'); // 'add' or 'update'
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await apiService.getProducts(0, 100);
      setProducts(response.data.content || response.data.items || []);
    } catch (error) {
      console.error('Error fetching products:', error);
      setMessage({ type: 'error', text: 'Failed to load products' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddSuccess = () => {
    setMessage({ type: 'success', text: 'Product added successfully!' });
    fetchProducts();
    setMode('add');
  };

  const handleUpdateSuccess = () => {
    setMessage({ type: 'success', text: 'Product updated successfully!' });
    fetchProducts();
    setMode('add');
    setSelectedProduct(null);
  };

  const handleSelectProduct = (product) => {
    setSelectedProduct(product);
    setMode('update');
  };

  return (
    <div className="admin-management">
      <div className="admin-section-header">
        <h2>Product Management</h2>
        <div className="mode-toggle">
          <button
            className={`mode-btn ${mode === 'add' ? 'active' : ''}`}
            onClick={() => {
              setMode('add');
              setSelectedProduct(null);
            }}
          >
            ➕ Add Product
          </button>
          <button
            className={`mode-btn ${mode === 'update' ? 'active' : ''}`}
            onClick={() => setMode('update')}
          >
            ✏️ Update Product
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
        <AddProductForm onSuccess={handleAddSuccess} />
      ) : (
        <UpdateProductForm
          product={selectedProduct}
          products={products}
          onSelectProduct={handleSelectProduct}
          onSuccess={handleUpdateSuccess}
          loading={loading}
        />
      )}
    </div>
  );
};

export default ProductManagement;



