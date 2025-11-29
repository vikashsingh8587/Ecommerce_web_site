import React, { useState, useEffect } from 'react';
import apiService from '../../services/api';
import './AdminForms.css';

const UpdateProductForm = ({ product, products, onSelectProduct, onSuccess, loading: productsLoading }) => {
  const [selectedProductId, setSelectedProductId] = useState(product?.id || '');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    price: '',
    discountPercentage: '',
    rating: '',
    stock: '',
    brand: '',
    sku: '',
    weight: '',
    tags: '',
    thumbnail: '',
    images: []
  });
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [imageUrls, setImageUrls] = useState(['']);

  useEffect(() => {
    fetchCategories();
    fetchBrands();
  }, []);

  useEffect(() => {
    if (selectedProductId && products.length > 0) {
      const prod = products.find(p => p.id === parseInt(selectedProductId));
      if (prod) {
        onSelectProduct(prod);
        setFormData({
          title: prod.title || '',
          description: prod.description || '',
          category: prod.category?.name || prod.category || '',
          price: prod.price?.toString() || '',
          discountPercentage: prod.discountPercentage?.toString() || '',
          rating: prod.rating?.toString() || '',
          stock: prod.stock?.toString() || '',
          brand: prod.brand?.name || prod.brand || '',
          sku: prod.sku || '',
          weight: prod.weight?.toString() || '',
          tags: prod.tags?.join(', ') || '',
          thumbnail: prod.thumbnail || '',
          images: prod.images || []
        });
        setImageUrls(prod.images && prod.images.length > 0 ? prod.images : ['']);
      }
    }
  }, [selectedProductId, products]);

  const fetchCategories = async () => {
    try {
      const response = await apiService.getCategories();
      setCategories(response.data.items || response.data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchBrands = async () => {
    try {
      const response = await apiService.getBrands();
      setBrands(response.data.items || response.data || []);
    } catch (error) {
      console.error('Error fetching brands:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageUrlChange = (index, value) => {
    const newUrls = [...imageUrls];
    newUrls[index] = value;
    setImageUrls(newUrls);
  };

  const addImageUrl = () => {
    setImageUrls([...imageUrls, '']);
  };

  const removeImageUrl = (index) => {
    const newUrls = imageUrls.filter((_, i) => i !== index);
    setImageUrls(newUrls.length > 0 ? newUrls : ['']);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProductId) {
      setError('Please select a product to update');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const payload = {};
      
      if (formData.title) payload.title = formData.title;
      if (formData.description) payload.description = formData.description;
      if (formData.category) payload.category = formData.category;
      if (formData.price) payload.price = parseFloat(formData.price);
      if (formData.stock) payload.stock = parseInt(formData.stock);
      if (formData.discountPercentage) payload.discountPercentage = parseFloat(formData.discountPercentage);
      if (formData.rating) payload.rating = parseFloat(formData.rating);
      if (formData.brand) payload.brand = formData.brand;
      if (formData.sku) payload.sku = formData.sku;
      if (formData.weight) payload.weight = parseFloat(formData.weight);
      if (formData.tags) {
        payload.tags = formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag);
      }
      if (formData.thumbnail) payload.thumbnail = formData.thumbnail;
      if (imageUrls.filter(url => url.trim() !== '').length > 0) {
        payload.images = imageUrls.filter(url => url.trim() !== '');
      }

      await apiService.updateProduct(selectedProductId, payload);
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Select Product to Update *</label>
        <select
          value={selectedProductId}
          onChange={(e) => setSelectedProductId(e.target.value)}
          required
          disabled={productsLoading}
        >
          <option value="">Select a product</option>
          {products.map(prod => (
            <option key={prod.id} value={prod.id}>{prod.title}</option>
          ))}
        </select>
      </div>

      {selectedProductId && (
        <>
          <div className="form-row">
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Product title"
              />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="">Select Category</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              placeholder="Product description"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Price ($)</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                min="0"
                step="0.01"
                placeholder="0.00"
              />
            </div>
            <div className="form-group">
              <label>Stock</label>
              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                min="0"
                placeholder="0"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Discount Percentage (%)</label>
              <input
                type="number"
                name="discountPercentage"
                value={formData.discountPercentage}
                onChange={handleChange}
                min="0"
                max="100"
                step="0.01"
                placeholder="0"
              />
            </div>
            <div className="form-group">
              <label>Rating</label>
              <input
                type="number"
                name="rating"
                value={formData.rating}
                onChange={handleChange}
                min="0"
                max="5"
                step="0.1"
                placeholder="0.0"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Brand</label>
              <select
                name="brand"
                value={formData.brand}
                onChange={handleChange}
              >
                <option value="">Select Brand</option>
                {brands.map(brand => (
                  <option key={brand.id} value={brand.name}>{brand.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>SKU</label>
              <input
                type="text"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                placeholder="Product SKU"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Weight (kg)</label>
              <input
                type="number"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                min="0"
                step="0.01"
                placeholder="0.00"
              />
            </div>
            <div className="form-group">
              <label>Tags (comma separated)</label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                placeholder="tag1, tag2, tag3"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Thumbnail URL</label>
            <input
              type="url"
              name="thumbnail"
              value={formData.thumbnail}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div className="form-group">
            <label>Image URLs</label>
            {imageUrls.map((url, index) => (
              <div key={index} className="image-url-row">
                <input
                  type="url"
                  value={url}
                  onChange={(e) => handleImageUrlChange(index, e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
                {imageUrls.length > 1 && (
                  <button type="button" onClick={() => removeImageUrl(index)} className="remove-btn">
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={addImageUrl} className="add-image-btn">
              + Add Image URL
            </button>
          </div>
        </>
      )}

      {error && <div className="form-error">{error}</div>}

      <button type="submit" className="submit-btn" disabled={loading || !selectedProductId}>
        {loading ? 'Updating...' : 'Update Product'}
      </button>
    </form>
  );
};

export default UpdateProductForm;



