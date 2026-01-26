from django.db import models
from django.contrib.auth.models import User
from products.models import Product

class UserInteraction(models.Model):
    """Tracks user interactions for recommendation engine"""
    INTERACTION_TYPES = [
        ('view', 'Product View'),
        ('cart', 'Added to Cart'),
        ('wishlist', 'Added to Wishlist'),
        ('purchase', 'Purchase'),
        ('search', 'Search Query'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='interactions')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='interactions', null=True, blank=True)
    interaction_type = models.CharField(max_length=20, choices=INTERACTION_TYPES)
    weight = models.FloatField(default=1.0)  # Weight for recommendation scoring
    metadata = models.JSONField(default=dict)  # Store additional data like search terms, timestamps
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'interaction_type', 'created_at']),
            models.Index(fields=['product', 'interaction_type']),
        ]

    def __str__(self):
        return f"{self.user.username} - {self.interaction_type} - {self.product.name if self.product else 'N/A'}"

class ProductSimilarity(models.Model):
    """Pre-computed product similarities for content-based recommendations"""
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='similarities')
    similar_product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='reverse_similarities')
    similarity_score = models.FloatField()  # 0-1 score
    similarity_type = models.CharField(max_length=50, default='content')  # content, collaborative, etc.

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('product', 'similar_product', 'similarity_type')
        indexes = [
            models.Index(fields=['product', 'similarity_score']),
        ]

    def __str__(self):
        return f"{self.product.name} -> {self.similar_product.name} ({self.similarity_score:.2f})"

class ProductView(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='views')
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='product_views')
    
    # Session tracking for anonymous users
    session_key = models.CharField(max_length=100, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    
    # Referrer tracking
    referrer = models.URLField(blank=True)
    
    viewed_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-viewed_at']
        indexes = [
            models.Index(fields=['product', 'viewed_at']),
            models.Index(fields=['user', 'viewed_at']),
        ]
    
    def __str__(self):
        return f"{self.product.name} viewed at {self.viewed_at}"

class SalesAnalytics(models.Model):
    """Aggregated sales data by date"""
    date = models.DateField(unique=True)
    
    total_orders = models.IntegerField(default=0)
    total_revenue = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total_items_sold = models.IntegerField(default=0)
    
    new_customers = models.IntegerField(default=0)
    returning_customers = models.IntegerField(default=0)
    
    average_order_value = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-date']
        verbose_name_plural = 'Sales Analytics'
    
    def __str__(self):
        return f"Sales for {self.date}"
