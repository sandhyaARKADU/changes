import React from 'react';
import { Link } from 'react-router-dom';
import './Wishlist.css';

function Wishlist({ wishlist, removeFromWishlist, addToCart }) {
  const handleAddToCart = (product) => {
    addToCart({ ...product, quantity: 1 });
  };

  const safeWishlist = Array.isArray(wishlist) ? wishlist : [];

  if (safeWishlist.length === 0) {
    return (
      <div className="container">
        <div className="wishlist-empty">
          <div className="empty-wishlist-icon">💝</div>
          <h2>Your wishlist is empty</h2>
          <p>Add items you love to your wishlist to keep track of them!</p>
          <Link to="/products" className="browse-products-btn">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="wishlist-header">
        <h1>My Wishlist</h1>
        <p>{safeWishlist.length} item{safeWishlist.length !== 1 ? 's' : ''} in your wishlist</p>
      </div>

      <div className="wishlist-grid">
        {safeWishlist.map((product) => (
          <div key={product.id} className="wishlist-item">
            <div className="wishlist-item-image">
              <img
                src={product.image || '/placeholder.jpg'}
                alt={product.name}
                loading="lazy"
              />
              <button
                onClick={() => removeFromWishlist(product.id)}
                className="remove-from-wishlist"
                title="Remove from wishlist"
              >
                ✕
              </button>
            </div>

            <div className="wishlist-item-info">
              <h3>{product.name}</h3>
              <p className="wishlist-item-category">{product.category}</p>
              <p className="wishlist-item-price">${parseFloat(product.price).toFixed(2)}</p>

              <div className="wishlist-item-rating">
                {renderStars(4.5)} <span>(4.5)</span>
              </div>

              <div className="wishlist-item-stock">
                <span className={product.stock > 0 ? 'in-stock' : 'out-of-stock'}>
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </span>
              </div>
            </div>

            <div className="wishlist-item-actions">
              <button
                onClick={() => handleAddToCart(product)}
                disabled={product.stock <= 0}
                className="add-to-cart-btn"
              >
                Add to Cart
              </button>
              <Link to={`/products/${product.id}`} className="view-details-btn">
                View Details
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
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

export default Wishlist;