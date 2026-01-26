import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import './MeeshoHome.css';

const MeeshoHome = () => {
  const [currentBanner, setCurrentBanner] = useState(0);

  const banners = [
    {
      id: 1,
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=400&fit=crop',
      title: 'Mega Blockbuster Sale',
      subtitle: 'Up to 80% Off + Extra 10% Off',
      link: '/products'
    },
    {
      id: 2,
      image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200&h=400&fit=crop',
      title: 'Fashion Fiesta',
      subtitle: 'Starting ₹99',
      link: '/products'
    },
    {
      id: 3,
      image: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=1200&h=400&fit=crop',
      title: 'Home & Kitchen',
      subtitle: 'Min 50% Off',
      link: '/products'
    }
  ];

  const categoryData = [
    { name: 'Women Ethnic', icon: '👗', image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=150&h=150&fit=crop' },
    { name: 'Women Western', icon: '👚', image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=150&h=150&fit=crop' },
    { name: 'Men', icon: '👔', image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=150&h=150&fit=crop' },
    { name: 'Kids', icon: '👶', image: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=150&h=150&fit=crop' },
    { name: 'Home & Kitchen', icon: '🏠', image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=150&h=150&fit=crop' },
    { name: 'Beauty & Health', icon: '💄', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=150&h=150&fit=crop' },
    { name: 'Jewellery', icon: '💍', image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=150&h=150&fit=crop' },
    { name: 'Bags & Footwear', icon: '👜', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=150&h=150&fit=crop' },
    { name: 'Electronics', icon: '📱', image: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=150&h=150&fit=crop' }
  ];

  const sampleProducts = [
    {
      id: 1,
      name: "Women's Cotton Kurti",
      price: 299,
      originalPrice: 599,
      image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=200&h=250&fit=crop',
      rating: 4.2,
      reviews: 234,
      freeDelivery: true,
      cod: true
    },
    {
      id: 2,
      name: "Men's Cotton T-Shirt",
      price: 199,
      originalPrice: 399,
      image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=200&h=250&fit=crop',
      rating: 4.0,
      reviews: 156,
      freeDelivery: true,
      cod: true
    },
    {
      id: 3,
      name: "Kids Summer Dress",
      price: 249,
      originalPrice: 499,
      image: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=200&h=250&fit=crop',
      rating: 4.5,
      reviews: 89,
      freeDelivery: true,
      cod: true
    },
    {
      id: 4,
      name: "Kitchen Container Set",
      price: 399,
      originalPrice: 799,
      image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=200&h=250&fit=crop',
      rating: 4.3,
      reviews: 312,
      freeDelivery: true,
      cod: true
    },
    {
      id: 5,
      name: "Women's Handbag",
      price: 499,
      originalPrice: 999,
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=200&h=250&fit=crop',
      rating: 4.1,
      reviews: 178,
      freeDelivery: true,
      cod: true
    },
    {
      id: 6,
      name: "Bluetooth Earphones",
      price: 599,
      originalPrice: 1199,
      image: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=200&h=250&fit=crop',
      rating: 4.4,
      reviews: 445,
      freeDelivery: true,
      cod: true
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBanner(prev => (prev + 1) % banners.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="meesho-home">
      {/* Hero Banner */}
      <section className="hero-banner">
        <div className="banner-container">
          {banners.map((banner, index) => (
            <div
              key={banner.id}
              className={`banner-slide ${index === currentBanner ? 'active' : ''}`}
            >
              <img src={banner.image} alt={banner.title} />
              <div className="banner-content">
                <h2>{banner.title}</h2>
                <p>{banner.subtitle}</p>
                <Link to={banner.link} className="banner-cta">Shop Now</Link>
              </div>
            </div>
          ))}
          <div className="banner-indicators">
            {banners.map((_, index) => (
              <button
                key={index}
                className={`indicator ${index === currentBanner ? 'active' : ''}`}
                onClick={() => setCurrentBanner(index)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">
        <div className="container">
          <h2>Shop by Category</h2>
          <div className="categories-grid">
            {categoryData.map((category, index) => (
              <Link
                key={index}
                to={`/products?category=${encodeURIComponent(category.name)}`}
                className="category-card"
              >
                <div className="category-image">
                  <img src={category.image} alt={category.name} />
                </div>
                <h3>{category.name}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Products */}
      <section className="trending-section">
        <div className="container">
          <div className="section-header">
            <h2>Products For You</h2>
            <Link to="/products" className="view-all">View All</Link>
          </div>
          <div className="products-grid">
            {sampleProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🚚</div>
              <h3>Free Delivery</h3>
              <p>On orders above ₹499</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💰</div>
              <h3>Cash on Delivery</h3>
              <p>Pay when you receive</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔄</div>
              <h3>Easy Returns</h3>
              <p>7-day return policy</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🛡️</div>
              <h3>100% Authentic</h3>
              <p>Quality guaranteed</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default MeeshoHome;