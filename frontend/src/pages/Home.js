import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_CONFIG from '../config/api';
import './Home.css';

const API_BASE = API_CONFIG.BASE_URL;

function Home({ addToCart, addToWishlist, recentlyViewed }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);
  const [priceAlerts, setPriceAlerts] = useState([]);
  const [stats, setStats] = useState({ users: 10000, products: 500, orders: 2500 });
  const navigate = useNavigate();
  const searchInputRef = useRef(null);
  const suggestionTimeoutRef = useRef(null);

  // Hero carousel data
  const heroSlides = [
    {
      id: 1,
      title: 'Summer Sale',
      subtitle: 'Up to 50% off',
      description: 'Discover amazing deals on your favorite products',
      buttonText: 'Shop Now',
      buttonLink: '/products',
      backgroundImage: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    {
      id: 2,
      title: 'New Arrivals',
      subtitle: 'Fresh styles just dropped',
      description: 'Be the first to get the latest products',
      buttonText: 'Explore',
      buttonLink: '/products?sort=newest',
      backgroundImage: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
    },
    {
      id: 3,
      title: 'Free Shipping',
      subtitle: 'On orders over $50',
      description: 'Fast and free delivery to your doorstep',
      buttonText: 'Learn More',
      buttonLink: '/products',
      backgroundImage: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
    }
  ];

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        // Fetch products with enhanced data
        const productsResponse = await axios.get(`${API_BASE}/products/`);
        const products = productsResponse.data.results || productsResponse.data;
        
        // Get featured products (first 8 products with better filtering)
        const featured = products
          .filter(p => p.stock > 0) // Only in-stock items
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)) // Newest first
          .slice(0, 8);
        setFeaturedProducts(featured);
        
        // Extract unique categories with counts
        const categoryCounts = {};
        products.forEach(p => {
          categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
        });
        const categoriesWithCounts = Object.entries(categoryCounts)
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 6);
        setCategories(categoriesWithCounts);
        
        // Simulate stats (in real app, this would come from backend)
        setStats({
          users: Math.floor(Math.random() * 50000) + 10000,
          products: products.length,
          orders: Math.floor(Math.random() * 10000) + 2000
        });
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching home data:', error);
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  // Auto-advance carousel
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  // Advanced search with autocomplete
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    // Clear previous timeout
    if (suggestionTimeoutRef.current) {
      clearTimeout(suggestionTimeoutRef.current);
    }
    
    // Debounced search suggestions
    if (value.length > 2) {
      suggestionTimeoutRef.current = setTimeout(() => {
        const suggestions = featuredProducts
          .filter(product => 
            product.name.toLowerCase().includes(value.toLowerCase()) ||
            product.category.toLowerCase().includes(value.toLowerCase())
          )
          .slice(0, 5);
        setSearchSuggestions(suggestions);
        setShowSuggestions(true);
      }, 300);
    } else {
      setShowSuggestions(false);
      setSearchSuggestions([]);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (product) => {
    setSearchTerm(product.name);
    setShowSuggestions(false);
    navigate(`/products/${product.id}`);
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      // Simulate newsletter subscription
      showNotification('Thanks for subscribing! You\'ll receive our latest deals.', 'success');
      setNewsletterEmail('');
    }
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const addToCartWithNotification = (product) => {
    addToCart({ ...product, quantity: 1 });
    showNotification(`${product.name} added to cart!`, 'success');
  };

  const addToWishlistWithNotification = (product) => {
    addToWishlist(product);
    showNotification(`${product.name} added to wishlist!`, 'info');
  };

  if (loading) {
    return (
      <div className="home-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading amazing products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="home-container">
      {/* Global Notification */}
      {notification && (
        <div className={`notification notification-${notification.type}`}>
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)}>×</button>
        </div>
      )}

      {/* Hero Carousel */}
      <section className="hero-carousel">
        <div className="carousel-container">
          {heroSlides.map((slide, index) => (
            <div
              key={slide.id}
              className={`carousel-slide ${index === currentSlide ? 'active' : ''}`}
              style={{ backgroundImage: slide.backgroundImage }}
            >
              <div className="slide-content">
                <h1 className="slide-title">{slide.title}</h1>
                <h2 className="slide-subtitle">{slide.subtitle}</h2>
                <p className="slide-description">{slide.description}</p>
                <Link to={slide.buttonLink} className="cta-button">
                  {slide.buttonText}
                </Link>
              </div>
            </div>
          ))}
          <div className="carousel-indicators">
            {heroSlides.map((_, index) => (
              <button
                key={index}
                className={`indicator ${index === currentSlide ? 'active' : ''}`}
                onClick={() => setCurrentSlide(index)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced Search Section */}
      <section className="search-section">
        <div className="container">
          <h2>What are you looking for?</h2>
          <div className="search-container">
            <form onSubmit={handleSearchSubmit} className="search-form">
              <div className="search-input-container">
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search for products, brands, categories..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  onFocus={() => searchTerm.length > 2 && setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  className="search-input"
                />
                {showSuggestions && searchSuggestions.length > 0 && (
                  <div className="search-suggestions">
                    {searchSuggestions.map((product) => (
                      <div
                        key={product.id}
                        className="search-suggestion"
                        onClick={() => handleSuggestionClick(product)}
                      >
                        <img src={product.image || '/placeholder.jpg'} alt={product.name} />
                        <div className="suggestion-info">
                          <h4>{product.name}</h4>
                          <p>{product.category} • ${product.price}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <button type="submit" className="search-button">
                🔍 Search
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-icon">👥</div>
              <div className="stat-number">{stats.users.toLocaleString()}</div>
              <div className="stat-label">Happy Customers</div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">📦</div>
              <div className="stat-number">{stats.products}</div>
              <div className="stat-label">Products Available</div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">🚀</div>
              <div className="stat-number">{stats.orders.toLocaleString()}</div>
              <div className="stat-label">Orders Delivered</div>
            </div>
            <div className="stat-item">
              <div className="stat-icon">⚡</div>
              <div className="stat-number">24/7</div>
              <div className="stat-label">Customer Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Categories Showcase */}
      <section className="categories-section">
        <div className="container">
          <h2>Shop by Category</h2>
          <div className="categories-grid">
            {categories.map((category, index) => (
              <Link
                key={category.name}
                to={`/products?category=${encodeURIComponent(category.name)}`}
                className="category-card"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="category-icon">
                  {getCategoryIcon(category.name)}
                </div>
                <h3>{category.name}</h3>
                <p>{category.count} products</p>
                <div className="category-arrow">→</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Enhanced Featured Products */}
      <section className="featured-products-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2>Featured Products</h2>
              <p className="section-subtitle">Handpicked items just for you</p>
            </div>
            <Link to="/products" className="view-all-btn">View All Products →</Link>
          </div>
          <div className="featured-products-grid">
            {featuredProducts.map((product) => (
              <div key={product.id} className="featured-product-card">
                <div className="product-image">
                  <img
                    src={product.image || '/placeholder.jpg'}
                    alt={product.name}
                    loading="lazy"
                  />
                  <div className="product-overlay">
                    <button
                      onClick={() => addToCartWithNotification({ ...product, quantity: 1 })}
                      className="quick-add-btn"
                    >
                      ⚡ Quick Add
                    </button>
                    <Link to={`/products/${product.id}`} className="view-details-btn">
                      👁️ View Details
                    </Link>
                  </div>
                  <div className="product-badges">
                    {product.stock <= 5 && product.stock > 0 && (
                      <span className="badge low-stock">Only {product.stock} left!</span>
                    )}
                    {product.stock > 10 && (
                      <span className="badge in-stock">In Stock</span>
                    )}
                  </div>
                </div>
                <div className="product-info">
                  <h4>{product.name}</h4>
                  <p className="product-category">{product.category}</p>
                  <div className="product-price-row">
                    <p className="product-price">${parseFloat(product.price).toFixed(2)}</p>
                    <button
                      onClick={() => addToWishlistWithNotification(product)}
                      className="wishlist-btn"
                      title="Add to wishlist"
                    >
                      ♥
                    </button>
                  </div>
                  <div className="product-rating">
                    {renderStars(4.5)} <span>(4.5) • 24 reviews</span>
                  </div>
                  <div className="product-actions">
                    <button
                      onClick={() => addToCartWithNotification({ ...product, quantity: 1 })}
                      className="add-to-cart-btn"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Special Offers */}
      <section className="special-offers-section">
        <div className="container">
          <div className="offers-grid">
            <div className="offer-card primary">
              <div className="offer-content">
                <h3>Free Shipping</h3>
                <p>On orders over $50</p>
                <Link to="/products" className="offer-btn">Shop Now</Link>
              </div>
              <div className="offer-graphic">🚚</div>
            </div>
            <div className="offer-card secondary">
              <div className="offer-content">
                <h3>30-Day Returns</h3>
                <p>Easy returns & exchanges</p>
                <Link to="/products" className="offer-btn">Learn More</Link>
              </div>
              <div className="offer-graphic">↩️</div>
            </div>
            <div className="offer-card tertiary">
              <div className="offer-content">
                <h3>24/7 Support</h3>
                <p>We're here to help</p>
                <Link to="/products" className="offer-btn">Contact Us</Link>
              </div>
              <div className="offer-graphic">💬</div>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Signup */}
      <section className="newsletter-section">
        <div className="container">
          <div className="newsletter-content">
            <h2>Stay Updated</h2>
            <p>Get the latest deals and new arrivals straight to your inbox</p>
            <form onSubmit={handleNewsletterSubmit} className="newsletter-form">
              <input
                type="email"
                placeholder="Enter your email address"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                required
                className="newsletter-input"
              />
              <button type="submit" className="newsletter-btn">Subscribe</button>
            </form>
            <p className="newsletter-disclaimer">
              By subscribing, you agree to our Privacy Policy and consent to receive updates.
            </p>
          </div>
        </div>
      </section>
    </div>
  );

  // Helper functions
  function getCategoryIcon(category) {
    const icons = {
      'Electronics': '📱',
      'Clothing': '👕',
      'Books': '📚',
      'Home': '🏠',
      'Sports': '⚽',
      'Beauty': '💄',
      'Toys': '🧸',
      'Food': '🍕'
    };
    return icons[category] || '🛍️';
  }

  function renderStars(rating) {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

    return (
      <>
        {'★'.repeat(fullStars)}
        {hasHalfStar && '☆'}
        {'☆'.repeat(emptyStars)}
      </>
    );
  }
}

export default Home;