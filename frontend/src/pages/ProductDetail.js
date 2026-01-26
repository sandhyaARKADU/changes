import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './ProductDetail.css';

function ProductDetail({ addToCart, addToWishlist, removeFromWishlist, wishlist, addToRecentlyViewed }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  // Sample products data (same as ProductList)
  const sampleProducts = [
    {
      id: 1,
      name: 'Women Cotton Kurti',
      description: 'Stylish cotton kurti for women, comfortable and trendy. Made from 100% pure cotton with beautiful prints and comfortable fit.',
      price: 299,
      category: 'Fashion',
      image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=500&h=500&fit=crop',
      stock: 50,
      rating: 4.2,
      reviews: [
        { id: 1, name: 'Priya S.', rating: 5, comment: 'Excellent quality and comfortable fit!', date: '2024-01-15' },
        { id: 2, name: 'Anita K.', rating: 4, comment: 'Good product, fast delivery', date: '2024-01-10' }
      ],
      specs: {
        'Material': '100% Cotton',
        'Size': 'M, L, XL',
        'Color': 'Multiple',
        'Care': 'Machine Wash'
      }
    },
    {
      id: 2,
      name: 'Men Casual Shirt',
      description: 'Comfortable casual shirt for men, perfect for daily wear. Premium quality fabric with modern fit.',
      price: 399,
      category: 'Fashion',
      image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500&h=500&fit=crop',
      stock: 30,
      rating: 4.0,
      reviews: [
        { id: 1, name: 'Rahul M.', rating: 4, comment: 'Good quality shirt', date: '2024-01-12' }
      ],
      specs: {
        'Material': 'Cotton Blend',
        'Size': 'S, M, L, XL',
        'Fit': 'Regular',
        'Collar': 'Spread'
      }
    },
    {
      id: 3,
      name: 'Wireless Earbuds',
      description: 'High quality wireless earbuds with noise cancellation. Crystal clear sound and long battery life.',
      price: 799,
      category: 'Electronics',
      image: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=500&h=500&fit=crop',
      stock: 25,
      rating: 4.5,
      reviews: [
        { id: 1, name: 'Tech User', rating: 5, comment: 'Amazing sound quality!', date: '2024-01-14' }
      ],
      specs: {
        'Battery': '6 hours + 24 hours case',
        'Connectivity': 'Bluetooth 5.0',
        'Features': 'Noise Cancellation',
        'Warranty': '1 Year'
      }
    }
  ];

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      const foundProduct = sampleProducts.find(p => p.id === parseInt(id));
      if (foundProduct) {
        setProduct(foundProduct);
        addToRecentlyViewed && addToRecentlyViewed(foundProduct);
      }
      setLoading(false);
    }, 500);
  }, [id, addToRecentlyViewed]);

  const handleQuantityChange = (change) => {
    setQuantity(prev => Math.max(1, Math.min(product.stock, prev + change)));
  };

  const handleAddToCart = () => {
    if (addToCart) {
      addToCart({ ...product, quantity });
      alert(`Added ${quantity} ${product.name} to cart!`);
    }
  };

  const handleWishlistToggle = () => {
    const isInWishlist = wishlist?.some(item => item.id === product.id);
    if (isInWishlist) {
      removeFromWishlist && removeFromWishlist(product.id);
    } else {
      addToWishlist && addToWishlist(product);
    }
  };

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
      <div className="product-detail-container">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <div>Loading product details...</div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="product-detail-container">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <h2>Product not found</h2>
          <button onClick={() => navigate('/products')} className="action-btn btn-primary">
            Back to Products
          </button>
        </div>
      </div>
    );
  }

  const isInWishlist = wishlist?.some(item => item.id === product.id);

  return (
    <div className="product-detail-container">
      <div className="product-detail-grid">
        <div className="product-image-section">
          <img
            src={product.image}
            alt={product.name}
            className="product-main-image"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/500x500?text=Product+Image';
            }}
          />
        </div>

        <div className="product-info-section">
          <h1 className="product-title">{product.name}</h1>
          <div className="product-price">₹{product.price}</div>
          
          <div className="product-rating">
            <span className="rating-stars">{renderStars(product.rating)}</span>
            <span>({product.rating}) • {product.reviews?.length || 0} reviews</span>
          </div>

          <p className="product-description">{product.description}</p>

          <div className="quantity-selector">
            <span>Quantity:</span>
            <button 
              className="quantity-btn" 
              onClick={() => handleQuantityChange(-1)}
              disabled={quantity <= 1}
            >
              -
            </button>
            <input 
              type="number" 
              value={quantity} 
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              className="quantity-input"
              min="1"
              max={product.stock}
            />
            <button 
              className="quantity-btn" 
              onClick={() => handleQuantityChange(1)}
              disabled={quantity >= product.stock}
            >
              +
            </button>
            <span style={{ color: '#666', marginLeft: '10px' }}>({product.stock} available)</span>
          </div>

          <div className="product-actions">
            <button 
              className="action-btn btn-primary"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <button 
              className="action-btn btn-secondary"
              onClick={handleWishlistToggle}
            >
              {isInWishlist ? '♥ Remove from Wishlist' : '♡ Add to Wishlist'}
            </button>
          </div>
        </div>
      </div>

      {/* Product Specifications */}
      <div className="product-specs">
        <h3 className="specs-title">Product Specifications</h3>
        {Object.entries(product.specs || {}).map(([key, value]) => (
          <div key={key} className="spec-item">
            <span style={{ fontWeight: '600' }}>{key}:</span>
            <span>{value}</span>
          </div>
        ))}
      </div>

      {/* Reviews Section */}
      <div className="reviews-section">
        <h3 className="reviews-title">Customer Reviews</h3>
        {product.reviews && product.reviews.length > 0 ? (
          product.reviews.map(review => (
            <div key={review.id} className="review-item">
              <div className="review-header">
                <span className="reviewer-name">{review.name}</span>
                <span className="review-date">{review.date}</span>
              </div>
              <div className="product-rating">
                <span className="rating-stars">{renderStars(review.rating)}</span>
              </div>
              <p className="review-text">{review.comment}</p>
            </div>
          ))
        ) : (
          <p style={{ color: '#666' }}>No reviews yet. Be the first to review this product!</p>
        )}
      </div>
    </div>
  );
}

export default ProductDetail;