import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from '../config/axiosConfig';
import API_CONFIG from '../config/api';
import './ProductList.css';

function ProductList({ addToCart, addToWishlist, removeFromWishlist, wishlist }) {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [categories, setCategories] = useState(['All']);

  // Sample Meesho-like products
  const sampleProducts = [
    {
      id: 1,
      name: 'Women Cotton Kurti',
      description: 'Stylish cotton kurti for women, comfortable and trendy',
      price: 299,
      category: 'Fashion',
      image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=300&h=300&fit=crop',
      stock: 50,
      rating: 4.2
    },
    {
      id: 2,
      name: 'Men Casual Shirt',
      description: 'Comfortable casual shirt for men, perfect for daily wear',
      price: 399,
      category: 'Fashion',
      image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=300&h=300&fit=crop',
      stock: 30,
      rating: 4.0
    },
    {
      id: 3,
      name: 'Wireless Earbuds',
      description: 'High quality wireless earbuds with noise cancellation',
      price: 799,
      category: 'Electronics',
      image: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=300&h=300&fit=crop',
      stock: 25,
      rating: 4.5
    },
    {
      id: 4,
      name: 'Kitchen Storage Set',
      description: 'Set of 3 kitchen storage containers, airtight and durable',
      price: 199,
      category: 'Home',
      image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=300&h=300&fit=crop',
      stock: 40,
      rating: 4.3
    },
    {
      id: 5,
      name: 'Phone Back Cover',
      description: 'Stylish and protective phone back cover',
      price: 99,
      category: 'Electronics',
      image: 'https://images.unsplash.com/photo-1601593346740-925612772716?w=300&h=300&fit=crop',
      stock: 100,
      rating: 3.8
    },
    {
      id: 6,
      name: 'Women Handbag',
      description: 'Trendy handbag for women, spacious and stylish',
      price: 599,
      category: 'Fashion',
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300&h=300&fit=crop',
      stock: 20,
      rating: 4.4
    },
    {
      id: 7,
      name: 'LED Bulb Set',
      description: 'Energy efficient LED bulbs pack of 4',
      price: 249,
      category: 'Home',
      image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=300&fit=crop',
      stock: 60,
      rating: 4.1
    },
    {
      id: 8,
      name: 'Fitness Tracker',
      description: 'Smart fitness tracker with heart rate monitor',
      price: 1299,
      category: 'Electronics',
      image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=300&h=300&fit=crop',
      stock: 15,
      rating: 4.6
    }
  ];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        
        // Fetch products
        const productsResponse = await axios.get(API_CONFIG.ENDPOINTS.PRODUCTS);
        const productsData = productsResponse.data.results || productsResponse.data;
        
        if (productsData.length > 0) {
          setProducts(productsData);
          setFilteredProducts(productsData);
          
          // Try to fetch categories, fallback to extracting from products
          try {
            const categoriesResponse = await axios.get(API_CONFIG.ENDPOINTS.PRODUCT_CATEGORIES);
            const uniqueCategories = ['All', ...categoriesResponse.data];
            setCategories(uniqueCategories);
          } catch (categoryError) {
            // Fallback: extract categories from products
            const uniqueCategories = ['All', ...new Set(productsData.map(p => p.category))];
            setCategories(uniqueCategories);
          }
        } else {
          // No products in database, use sample data
          setProducts(sampleProducts);
          setFilteredProducts(sampleProducts);
          const uniqueCategories = ['All', ...new Set(sampleProducts.map(p => p.category))];
          setCategories(uniqueCategories);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
        // Fallback to sample data if API fails
        setProducts(sampleProducts);
        setFilteredProducts(sampleProducts);
        const uniqueCategories = ['All', ...new Set(sampleProducts.map(p => p.category))];
        setCategories(uniqueCategories);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    let filtered = products;
    
    // Filter by category
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredProducts(filtered);
  }, [products, selectedCategory, searchTerm]);

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push('★');
    }
    if (hasHalfStar) {
      stars.push('☆');
    }
    
    return stars.join('');
  };

  if (loading) {
    return (
      <div className="meesho-container">
        <div className="meesho-loading">
          <div>Loading amazing products...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="meesho-container">
      <div className="meesho-header">
        <h1>Meesho Style Products</h1>
        <p>Discover amazing deals on quality products</p>
      </div>

      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <input
          type="text"
          placeholder="Search for products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="meesho-search"
        />
      </div>

      <div className="meesho-filters">
        {categories.map(category => (
          <button
            key={category}
            className={`meesho-filter-btn ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="meesho-grid">
        {filteredProducts.map(product => (
          <div key={product.id} className="meesho-card">
            <Link to={`/products/${product.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <img
                src={product.image}
                alt={product.name}
                className="meesho-image"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/300x200?text=Product+Image';
                }}
              />
            </Link>
            <div className="meesho-content">
              <Link to={`/products/${product.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                <h3 className="meesho-title">{product.name}</h3>
              </Link>
              <div className="meesho-price">₹{product.price}</div>
              <div className="meesho-category">{product.category}</div>
              <div className="meesho-rating">
                <span className="meesho-stars">{renderStars(product.rating)}</span>
                <span>({product.rating})</span>
              </div>
              <div className="meesho-actions">
                <button
                  className="meesho-btn meesho-btn-primary"
                  onClick={() => addToCart && addToCart({ ...product, quantity: 1 })}
                >
                  Add to Cart
                </button>
                <button
                  className="meesho-btn meesho-btn-secondary"
                  onClick={() => addToWishlist && addToWishlist(product)}
                >
                  ♥ Wishlist
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div style={{ textAlign: 'center', padding: '50px', color: '#666' }}>
          <h3>No products found</h3>
          <p>Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );
}

export default ProductList;