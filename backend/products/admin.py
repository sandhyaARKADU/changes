from django.contrib import admin
from .models import Product, Review

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'price', 'stock', 'category', 'average_rating', 'total_ratings', 'created_at']
    search_fields = ['name', 'category', 'description']
    list_filter = ['category', 'created_at']
    readonly_fields = ['average_rating', 'total_ratings', 'created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'description', 'category')
        }),
        ('Pricing & Inventory', {
            'fields': ('price', 'stock')
        }),
        ('Images', {
            'fields': ('image',)
        }),
        ('Ratings & Reviews', {
            'fields': ('average_rating', 'total_ratings')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at')
        }),
    )

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ['product', 'user_name', 'rating', 'approved', 'created_at']
    search_fields = ['product__name', 'user_name', 'user_email', 'comment']
    list_filter = ['rating', 'approved', 'created_at']
    readonly_fields = ['created_at', 'updated_at']
    
    actions = ['approve_reviews', 'unapprove_reviews']
    
    def approve_reviews(self, request, queryset):
        updated = queryset.update(approved=True)
        self.message_user(request, f'{updated} reviews approved.')
    
    def unapprove_reviews(self, request, queryset):
        updated = queryset.update(approved=False)
        self.message_user(request, f'{updated} reviews unapproved.')
