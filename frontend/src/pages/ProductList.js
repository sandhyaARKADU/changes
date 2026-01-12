import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useSearchParams } from 'react-router-dom';
import API_CONFIG from '../config/api';
import './ProductList.css';

const API_BASE = API_CONFIG.BASE_URL;

function ProductList({ 
  addToCart, 
  addToWishlist, 
  removeFromWishlist, 
  wishlist, 
  addToRecentlyViewed 
}) {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Filter and sort states
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    minPrice: '',
    maxPrice: '',
    inStock: false
  });
  
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [productsPerPage, setProductsPerPage] = useState(12);
  const [showFilters, setShowFilters] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        console.log('Fetching products from:', `${API_BASE}/products/`);
        const response = await axios.get(`${API_BASE}/products/`);
        console.log('Products response:', response);
        const productsData = response.data.results || response.data;
        console.log('Products data:', productsData);
        setProducts(productsData);
        setFilteredProducts(productsData);

        // Extract unique categories
        const uniqueCategories = [...new Set(productsData.map(p => p.category))];
        setCategories(uniqueCategories);

        setLoading(false);
      } catch (err) {
        console.error('Error fetching products:', err);
        console.error('Error response:', err.response);
        setError('Failed to load products');
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Filter and sort products
  useEffect(() => {
    let filtered = [...products];
    
    // Apply filters
    if (filters.search) {
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        product.description.toLowerCase().includes(filters.search.toLowerCase())
      );
    }
    
    if (filters.category) {
      filtered = filtered.filter(product => 
        product.category.toLowerCase() === filters.category.toLowerCase()
      );
    }
    
    if (filters.minPrice) {
      filtered = filtered.filter(product => 
        parseFloat(product.price) >= parseFloat(filters.minPrice)
      );
    }
    
    if (filters.maxPrice) {
      filtered = filtered.filter(product => 
        parseFloat(product.price) <= parseFloat(filters.maxPrice)
      );
    }
    
    if (filters.inStock) {
      filtered = filtered.filter(product => product.stock > 0);
    }
    
    // Apply sorting
    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
        break;
      case 'price-high':
        filtered.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'newest':
        filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        break;
      default:
        break;
    }
    
    setFilteredProducts(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  }, [products, filters, sortBy]);

  // Pagination
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({ ...prev, [filterName]: value }));
    // Update URL params
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(filterName, value);
    } else {
      newParams.delete(filterName);
    }
    setSearchParams(newParams);
  };

  const handleSortChange = (newSort) => {
    setSortBy(newSort);
    const newParams = new URLSearchParams(searchParams);
    if (newSort !== 'newest') {
      newParams.set('sort', newSort);
    } else {
      newParams.delete('sort');
    }
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      category: '',
      minPrice: '',
      maxPrice: '',
      inStock: false
    });
    setSearchParams({});
  };

  const isInWishlist = (productId) => {
    return wishlist.some(item => item.id === productId);
  };

  const handleWishlistToggle = (product) => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const handleQuickView = (product) => {
    setQuickViewProduct(product);
    addToRecentlyViewed(product);
  };

  if (loading) return (
    <div className="container">
      <div className="loading-spinner">
        <div className="spinner"></div>
        <p>Loading products...</p>
      </div>
    </div>
  );
  
  if (error) return (
    <div className="container">
      <div className="error-message">
        <h2>Oops! Something went wrong</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()} className="retry-btn">
          Try Again
        </button>
      </div>
    </div>
  );

  return (
    <main className="container">
      <div className="products-header">
        <h1>Products</h1>
        <div className="products-controls">
          <button 
            className="filter-toggle-btn"
            onClick={() => setShowFilters(!showFilters)}
          >
            {showFilters ? 'Hide Filters' : 'Show Filters'} ({filteredProducts.length} products)
          </button>
          
          <div className="sort-controls">
            <label>Sort by:</label>
            <select value={sortBy} onChange={(e) => handleSortChange(e.target.value)}>
              <option value="newest">Newest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
          
          <div className="page-size-controls">
            <label>Show:</label>
            <select 
              value={productsPerPage} 
              onChange={(e) => setProductsPerPage(Number(e.target.value))}
            >
              <option value={12}>12</option>
              <option value={24}>24</option>
              <option value={48}>48</option>
            </select>
            <span>per page</span>
          </div>
        </div>
      </div>

      <div className="products-layout">
        {/* Filters Sidebar */}
        {showFilters && (
          <div className="filters-sidebar">
            <div className="filters-header">
              <h3>Filters</h3>
              <button onClick={clearFilters} className="clear-filters-btn">Clear All</button>
            </div>
            
            <div className="filter-group">
              <h4>Category</h4>
              <div className="filter-options">
                <label>
                  <input
                    type="radio"
                    name="category"
                    value=""
                    checked={filters.category === ''}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
                  />
                  All Categories
                </label>
                {categories.map(category => (
                  <label key={category}>
                    <input
                      type="radio"
                      name="category"
                      value={category}
                      checked={filters.category === category}
                      onChange={(e) => handleFilterChange('category', e.target.value)}
                    />
                    {category}
                  </label>
                ))}
              </div>
            </div>
            
            <div className="filter-group">
              <h4>Price Range</h4>
              <div className="price-range">
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.minPrice}
                  onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                  className="price-input"
                />
                <span>to</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.maxPrice}
                  onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                  className="price-input"
                />
              </div>
            </div>
            
            <div className="filter-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={filters.inStock}
                  onChange={(e) => handleFilterChange('inStock', e.target.checked)}
                />
                In Stock Only
              </label>
            </div>
          </div>
        )}

        {/* Products Grid */}
        <div className="products-section">
          {currentProducts.length === 0 ? (
            <div className="no-products">
              <h3>No products found</h3>
              <p>Try adjusting your filters or search terms.</p>
              <button onClick={clearFilters} className="clear-filters-btn">
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="products-grid">
                {currentProducts.map((product) => (
                  <div key={product.id} className="product-card">
                    <div className="product-image">
                      <img
                        src={product.image || '/placeholder.jpg'}
                        alt={product.name}
                        loading="lazy"
                        onClick={() => {
                          addToRecentlyViewed(product);
                        }}
                      />
                      <div className="product-overlay">
                        <button
                          onClick={() => handleQuickView(product)}
                          className="quick-view-btn"
                        >
                          Quick View
                        </button>
                        <button
                          onClick={() => addToCart({ ...product, quantity: 1 })}
                          className="add-to-cart-btn"
                        >
                          Add to Cart
                        </button>
                      </div>
                      {product.stock <= 0 && (
                        <div className="out-of-stock-badge">Out of Stock</div>
                      )}
                    </div>
                    
                    <div className="product-info">
                      <h3>{product.name}</h3>
                      <p className="product-category">{product.category}</p>
                      <p className="product-price">${parseFloat(product.price).toFixed(2)}</p>
                      
                      <div className="product-actions">
                        <button
                          onClick={() => handleWishlistToggle(product)}
                          className={`wishlist-btn ${isInWishlist(product.id) ? 'active' : ''}`}
                          title={isInWishlist(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
                        >
                          {isInWishlist(product.id) ? '♥' : '♡'}
                        </button>
                        <Link to={`/products/${product.id}`} className="view-details-link">
                          View Details
                        </Link>
                      </div>
                      
                      <div className="product-rating">
                        {renderStars(4.5)} <span>(4.5)</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="pagination-btn"
                  >
                    ← Previous
                  </button>
                  
                  <div className="pagination-numbers">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`pagination-number ${currentPage === page ? 'active' : ''}`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>
                  
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="pagination-btn"
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Quick View Modal */}
      {quickViewProduct && (
        <div className="modal-overlay" onClick={() => setQuickViewProduct(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setQuickViewProduct(null)}>×</button>
            <div className="quick-view-product">
              <div className="quick-view-image">
                <img
                  src={quickViewProduct.image || '/placeholder.jpg'}
                  alt={quickViewProduct.name}
                />
              </div>
              <div className="quick-view-info">
                <h2>{quickViewProduct.name}</h2>
                <p className="quick-view-category">{quickViewProduct.category}</p>
                <p className="quick-view-price">${parseFloat(quickViewProduct.price).toFixed(2)}</p>
                <p className="quick-view-description">{quickViewProduct.description}</p>
                <div className="quick-view-stock">
                  <span className={quickViewProduct.stock > 0 ? 'in-stock' : 'out-of-stock'}>
                    {quickViewProduct.stock > 0 ? `${quickViewProduct.stock} in stock` : 'Out of stock'}
                  </span>
                </div>
                <div className="quick-view-actions">
                  <button
                    onClick={() => {
                      addToCart({ ...quickViewProduct, quantity: 1 });
                      setQuickViewProduct(null);
                    }}
                    disabled={quickViewProduct.stock <= 0}
                    className="add-to-cart-btn"
                  >
                    Add to Cart
                  </button>
                  <button
                    onClick={() => handleWishlistToggle(quickViewProduct)}
                    className={`wishlist-btn ${isInWishlist(quickViewProduct.id) ? 'active' : ''}`}
                  >
                    {isInWishlist(quickViewProduct.id) ? '♥ Remove from Wishlist' : '♡ Add to Wishlist'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );

  // Helper function to render stars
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

export default ProductList;