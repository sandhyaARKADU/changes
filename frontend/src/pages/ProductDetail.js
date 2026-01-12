import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_CONFIG from '../config/api';
import './ProductDetail.css';

const API_BASE = API_CONFIG.BASE_URL;

function ProductDetail({ 
  addToCart, 
  addToWishlist, 
  removeFromWishlist, 
  wishlist, 
  addToRecentlyViewed 
}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({
    user_name: '',
    user_email: '',
    rating: 5,
    comment: ''
  });

  // Sample product images (in real app, these would come from the backend)
  const productImages = [
    product?.image || '/placeholder.jpg',
    '/placeholder.jpg',
    '/placeholder.jpg',
    '/placeholder.jpg'
  ];

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await axios.get(`${API_BASE}/products/${id}/`);
        setProduct(response.data);
        setLoading(false);
        
        // Add to recently viewed
        addToRecentlyViewed(response.data);
        
        // Fetch related products
        const relatedResponse = await axios.get(`${API_BASE}/products/?category=${response.data.category}&limit=4`);
        setRelatedProducts(relatedResponse.data.results || relatedResponse.data);
        
        // Set default image
        setSelectedImage(0);
        
      } catch (err) {
        setError('Product not found');
        setLoading(false);
      }
    };
    
    if (id) {
      fetchProduct();
    }
  }, [id, addToRecentlyViewed]);

  const isInWishlist = (productId) => {
    return wishlist.some(item => item.id === productId);
  };

  const handleWishlistToggle = () => {
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const handleAddToCart = () => {
    const productWithQuantity = { ...product, quantity };
    addToCart(productWithQuantity);
    
    // Show success feedback
    const notification = document.createElement('div');
    notification.className = 'cart-notification';
    notification.textContent = `${product.name} added to cart!`;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 3000);
  };

  const handleQuantityChange = (change) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1 && newQuantity <= (product?.stock || 999)) {
      setQuantity(newQuantity);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      // In a real app, this would submit to the backend
      const review = {
        ...newReview,
        id: Date.now(), // Temporary ID
        created_at: new Date().toISOString()
      };
      setReviews([review, ...reviews]);
      setNewReview({ user_name: '', user_email: '', rating: 5, comment: '' });
      setShowReviewForm(false);
    } catch (err) {
      console.error('Error submitting review:', err);
    }
  };

  const renderStars = (rating, size = 'medium') => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    const starClass = size === 'small' ? 'star-small' : 'star-medium';
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={`full-${i}`} className={`star ${starClass} filled`}>★</span>);
    }
    
    if (hasHalfStar) {
      stars.push(<span key="half" className={`star ${starClass} half`}>☆</span>);
    }
    
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<span key={`empty-${i}`} className={`star ${starClass} empty`}>☆</span>);
    }
    
    return stars;
  };

  if (loading) {
    return (
      <div className="product-detail-loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-detail-error">
        <div className="error-content">
          <h2>Product Not Found</h2>
          <p>{error || 'The product you are looking for does not exist.'}</p>
          <Link to="/products" className="back-to-products-btn">
            ← Back to Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="product-detail-container">
      {/* Breadcrumb */}
      <nav className="breadcrumb">
        <Link to="/">Home</Link>
        <span> / </span>
        <Link to="/products">Products</Link>
        <span> / </span>
        <Link to={`/products?category=${product.category}`}>{product.category}</Link>
        <span> / </span>
        <span className="current">{product.name}</span>
      </nav>

      <div className="product-detail">
        <div className="product-images-section">
          <div className="main-image">
            <img 
              src={productImages[selectedImage]} 
              alt={product.name}
              className="main-product-image"
            />
            {product.stock <= 0 && (
              <div className="out-of-stock-overlay">Out of Stock</div>
            )}
          </div>
          
          <div className="image-thumbnails">
            {productImages.map((image, index) => (
              <div 
                key={index}
                className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                onClick={() => setSelectedImage(index)}
              >
                <img src={image} alt={`${product.name} ${index + 1}`} />
              </div>
            ))}
          </div>
        </div>

        <div className="product-info-section">
          <div className="product-header">
            <h1 className="product-title">{product.name}</h1>
            <div className="product-category">{product.category}</div>
          </div>

          <div className="product-rating">
            <div className="stars">
              {renderStars(product.average_rating || 4.5)}
            </div>
            <span className="rating-text">
              {product.average_rating || 4.5} ({product.total_ratings || 0} reviews)
            </span>
          </div>

          <div className="product-price">
            <span className="current-price">${parseFloat(product.price).toFixed(2)}</span>
          </div>

          <div className="product-description">
            <p>{product.description}</p>
          </div>

          <div className="product-stock">
            <span className={`stock-status ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
            {product.stock > 0 && (
              <span className="shipping-info">✓ Free shipping on orders over $50</span>
            )}
          </div>

          <div className="product-actions">
            <div className="quantity-selector">
              <label>Quantity:</label>
              <div className="quantity-controls">
                <button 
                  onClick={() => handleQuantityChange(-1)}
                  disabled={quantity <= 1}
                  className="qty-btn"
                >
                  -
                </button>
                <input 
                  type="number" 
                  value={quantity} 
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  min="1"
                  max={product.stock}
                  className="quantity-input"
                />
                <button 
                  onClick={() => handleQuantityChange(1)}
                  disabled={quantity >= product.stock}
                  className="qty-btn"
                >
                  +
                </button>
              </div>
            </div>

            <div className="action-buttons">
              <button 
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="add-to-cart-btn"
              >
                Add to Cart
              </button>
              
              <button 
                onClick={handleWishlistToggle}
                className={`wishlist-btn ${isInWishlist(product.id) ? 'active' : ''}`}
              >
                {isInWishlist(product.id) ? '♥' : '♡'} Wishlist
              </button>
            </div>
          </div>

          <div className="product-features">
            <div className="feature">
              <span className="feature-icon">🚚</span>
              <span>Free shipping on orders over $50</span>
            </div>
            <div className="feature">
              <span className="feature-icon">↩️</span>
              <span>30-day return policy</span>
            </div>
            <div className="feature">
              <span className="feature-icon">🔒</span>
              <span>Secure checkout</span>
            </div>
            <div className="feature">
              <span className="feature-icon">📞</span>
              <span>24/7 customer support</span>
            </div>
          </div>

          <div className="social-sharing">
            <span>Share this product:</span>
            <div className="share-buttons">
              <button className="share-btn facebook">Facebook</button>
              <button className="share-btn twitter">Twitter</button>
              <button className="share-btn pinterest">Pinterest</button>
            </div>
          </div>
        </div>
      </div>

      {/* Product Details Tabs */}
      <div className="product-details-tabs">
        <div className="tabs-header">
          <button className="tab-btn active">Description</button>
          <button className="tab-btn">Specifications</button>
          <button className="tab-btn">Reviews ({reviews.length})</button>
        </div>
        
        <div className="tab-content">
          <div className="description-content">
            <h3>Product Description</h3>
            <p>{product.description}</p>
            <h4>Key Features:</h4>
            <ul>
              <li>High-quality materials and construction</li>
              <li>Designed for optimal performance</li>
              <li>Easy to use and maintain</li>
              <li>Backed by our quality guarantee</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="reviews-section">
        <div className="reviews-header">
          <h3>Customer Reviews</h3>
          <button 
            onClick={() => setShowReviewForm(!showReviewForm)}
            className="write-review-btn"
          >
            Write a Review
          </button>
        </div>

        {showReviewForm && (
          <div className="review-form">
            <h4>Write Your Review</h4>
            <form onSubmit={handleReviewSubmit}>
              <div className="form-group">
                <label>Name *</label>
                <input 
                  type="text" 
                  value={newReview.user_name}
                  onChange={(e) => setNewReview({...newReview, user_name: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input 
                  type="email" 
                  value={newReview.user_email}
                  onChange={(e) => setNewReview({...newReview, user_email: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Rating *</label>
                <select 
                  value={newReview.rating}
                  onChange={(e) => setNewReview({...newReview, rating: parseInt(e.target.value)})}
                >
                  <option value={5}>5 - Excellent</option>
                  <option value={4}>4 - Very Good</option>
                  <option value={3}>3 - Good</option>
                  <option value={2}>2 - Fair</option>
                  <option value={1}>1 - Poor</option>
                </select>
              </div>
              <div className="form-group">
                <label>Review *</label>
                <textarea 
                  value={newReview.comment}
                  onChange={(e) => setNewReview({...newReview, comment: e.target.value})}
                  rows="4"
                  required
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="submit-review-btn">Submit Review</button>
                <button 
                  type="button" 
                  onClick={() => setShowReviewForm(false)}
                  className="cancel-review-btn"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="reviews-list">
          {reviews.length === 0 ? (
            <p className="no-reviews">No reviews yet. Be the first to review this product!</p>
          ) : (
            reviews.map((review) => (
              <div key={review.id} className="review-item">
                <div className="review-header">
                  <div className="reviewer-name">{review.user_name}</div>
                  <div className="review-rating">
                    {renderStars(review.rating, 'small')}
                  </div>
                </div>
                <div className="review-date">
                  {new Date(review.created_at).toLocaleDateString()}
                </div>
                <div className="review-comment">{review.comment}</div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="related-products">
          <h3>Related Products</h3>
          <div className="related-products-grid">
            {relatedProducts.map((relatedProduct) => (
              <div key={relatedProduct.id} className="related-product-card">
                <Link to={`/products/${relatedProduct.id}`}>
                  <img 
                    src={relatedProduct.image || '/placeholder.jpg'} 
                    alt={relatedProduct.name}
                  />
                  <h4>{relatedProduct.name}</h4>
                  <p className="related-product-price">${parseFloat(relatedProduct.price).toFixed(2)}</p>
                  <div className="related-product-rating">
                    {renderStars(4.0, 'small')} <span>(4.0)</span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductDetail;
