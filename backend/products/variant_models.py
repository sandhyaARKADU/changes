from django.db import models
from .models import Product

class ProductVariant(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='variants')
    
    # Variant Attributes
    sku = models.CharField(max_length=100, unique=True)
    name = models.CharField(max_length=200)  # e.g., "Red - Large"
    
    # Pricing
    price = models.DecimalField(max_digits=10, decimal_places=2)
    compare_at_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    
    # Inventory
    stock = models.IntegerField(default=0)
    weight = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)
    
    # Images
    image = models.URLField(blank=True)
    
    # Status
    is_active = models.BooleanField(default=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['name']
    
    def __str__(self):
        return f"{self.product.name} - {self.name}"

class VariantOption(models.Model):
    """Options like Color, Size, Material, etc."""
    name = models.CharField(max_length=50)  # e.g., "Color", "Size"
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['name']
    
    def __str__(self):
        return self.name

class VariantOptionValue(models.Model):
    """Values for options like Red, Blue, Small, Large, etc."""
    option = models.ForeignKey(VariantOption, on_delete=models.CASCADE, related_name='values')
    value = models.CharField(max_length=100)  # e.g., "Red", "Small"
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['value']
        unique_together = ('option', 'value')
    
    def __str__(self):
        return f"{self.option.name}: {self.value}"

class ProductVariantAttribute(models.Model):
    """Links variant to option values"""
    variant = models.ForeignKey(ProductVariant, on_delete=models.CASCADE, related_name='attributes')
    option_value = models.ForeignKey(VariantOptionValue, on_delete=models.CASCADE)
    
    class Meta:
        unique_together = ('variant', 'option_value')
    
    def __str__(self):
        return f"{self.variant.name} - {self.option_value}"
