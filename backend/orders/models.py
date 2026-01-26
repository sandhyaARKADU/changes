from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import timedelta
from decimal import Decimal
from products.models import Product

class Order(models.Model):
    STATUS_CHOICES = [
        ('order_placed', 'Order Placed'),
        ('confirmed', 'Order Confirmed'),
        ('processing', 'Processing'),
        ('packed', 'Packed'),
        ('shipped', 'Shipped'),
        ('picked_up', 'Picked Up'),
        ('out_for_delivery', 'Out for Delivery'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
        ('returned', 'Returned'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='orders')
    delivery_partner = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_orders')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    total_price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    tracking_number = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def can_cancel(self):
        """Check if order can be cancelled (within 24 hours and not delivered/cancelled)"""
        if self.status in ['delivered', 'cancelled', 'returned']:
            return False

        # Allow cancellation within 24 hours of order creation
        time_window = timedelta(hours=24)
        return timezone.now() - self.created_at <= time_window

    def __str__(self):
        return f"Order {self.id} - {self.user.username}"

class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.IntegerField(default=1)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    commission_rate = models.DecimalField(max_digits=5, decimal_places=2, default=10.00)  # Platform commission percentage
    seller_earnings = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)  # Amount seller receives after commission

    def save(self, *args, **kwargs):
        # Calculate seller earnings: price * quantity * (1 - commission_rate/100)
        total_amount = self.price * Decimal(self.quantity)
        commission_rate_decimal = Decimal(str(self.commission_rate)) / Decimal(100)
        commission_amount = total_amount * commission_rate_decimal
        self.seller_earnings = total_amount - commission_amount
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.product.name} x {self.quantity}"