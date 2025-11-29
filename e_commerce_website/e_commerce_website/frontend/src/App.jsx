import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ProductDetail from './components/ProductDetail/ProductDetail';
import './index.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/" element={
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <h1>E-Commerce Website</h1>
              <p>Navigate to /products/:id to view a product</p>
            </div>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;



