import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from '../config/axiosConfig';
import API_CONFIG from '../config/api';
import ProductCard from '../components/ProductCard';
import './MeeshoHome.css';

const MeeshoHome = ({ addToCart, addToWishlist }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get(API_CONFIG.ENDPOINTS.PRODUCTS);
      setProducts((response.data.results || response.data || []).slice(0, 20));
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading products...</p>
      </div>
    );
  }

  return (
    <div className="meesho-home">
      {/* Hero Banner */}
      <section className="hero-banner">
        <div className="banner-container">
          <h1>Welcome to Meesho</h1>
          <p>Discover amazing products at great prices</p>
        </div>
      </section>

      {/* Banner Carousel */}
      <section className="banner-carousel">
        <div className="container">
          <div className="carousel">
            <div className="carousel-item">
              <img src="/banner1.jpg" alt="Banner 1" />
            </div>
            <div className="carousel-item">
              <img src="/banner2.jpg" alt="Banner 2" />
            </div>
            <div className="carousel-item">
              <img src="/banner3.jpg" alt="Banner 3" />
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">
        <div className="container">
          <h2>Shop by Category</h2>
          <div className="categories-grid">
            <div className="category-card">
              <img src="/category-women.jpg" alt="Women" />
              <span>Women</span>
            </div>
            <div className="category-card">
              <img src="/category-men.jpg" alt="Men" />
              <span>Men</span>
            </div>
            <div className="category-card">
              <img src="/category-kids.jpg" alt="Kids" />
              <span>Kids</span>
            </div>
            <div className="category-card">
              <img src="/category-home.jpg" alt="Home" />
              <span>Home</span>
            </div>
            <div className="category-card">
              <img src="/category-beauty.jpg" alt="Beauty" />
              <span>Beauty</span>
            </div>
            <div className="category-card">
              <img src="/category-electronics.jpg" alt="Electronics" />
              <span>Electronics</span>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Section */}
      <section className="trending-section">
        <div className="container">
          <h2>Trending Now</h2>
          <div className="products-grid">
            {products.slice(0, 8).map(product => (
              <ProductCard
                key={product.id}
                product={{
                  ...product,
                  originalPrice: product.price * 1.3,
                  rating: 4.2,
                  reviews: Math.floor(Math.random() * 1000) + 100,
                  freeDelivery: true,
                  cod: true,
                  seller: `Seller ${Math.floor(Math.random() * 100) + 1}`
                }}
                onAddToCart={addToCart}
                onAddToWishlist={addToWishlist}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Deals Section */}
      <section className="deals-section">
        <div className="container">
          <h2>Hot Deals</h2>
          <div className="products-grid">
            {products.slice(8, 16).map(product => (
              <ProductCard
                key={product.id}
                product={{
                  ...product,
                  originalPrice: product.price * 1.5,
                  rating: 4.0,
                  reviews: Math.floor(Math.random() * 500) + 50,
                  freeDelivery: true,
                  cod: true,
                  seller: `Seller ${Math.floor(Math.random() * 100) + 1}`
                }}
                onAddToCart={addToCart}
                onAddToWishlist={addToWishlist}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default MeeshoHome;