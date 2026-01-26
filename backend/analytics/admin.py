from django.contrib import admin
from .models import ProductView, SalesAnalytics

@admin.register(ProductView)
class ProductViewAdmin(admin.ModelAdmin):
    list_display = ('product', 'user', 'viewed_at', 'ip_address')
    list_filter = ('viewed_at',)
    search_fields = ('product__name', 'user__username', 'ip_address')
    readonly_fields = ('viewed_at',)

@admin.register(SalesAnalytics)
class SalesAnalyticsAdmin(admin.ModelAdmin):
    list_display = ('date', 'total_orders', 'total_revenue', 'total_items_sold', 'average_order_value')
    list_filter = ('date',)
    readonly_fields = ('created_at', 'updated_at')
