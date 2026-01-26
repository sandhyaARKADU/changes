from rest_framework import serializers
from .models import UserInteraction, ProductSimilarity, ProductView, SalesAnalytics
from products.models import Product
from products.serializers import ProductSerializer

class UserInteractionSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)

    class Meta:
        model = UserInteraction
        fields = ['id', 'user', 'product', 'product_name', 'interaction_type', 'weight', 'metadata', 'created_at']
        read_only_fields = ['id', 'created_at']

class ProductSimilaritySerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    similar_product_name = serializers.CharField(source='similar_product.name', read_only=True)

    class Meta:
        model = ProductSimilarity
        fields = ['id', 'product', 'product_name', 'similar_product', 'similar_product_name', 'similarity_score', 'similarity_type', 'created_at']

class ProductViewSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = ProductView
        fields = ['id', 'product', 'product_name', 'user', 'username', 'session_key', 'ip_address', 'user_agent', 'referrer', 'viewed_at']

class SalesAnalyticsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SalesAnalytics
        fields = ['id', 'date', 'total_orders', 'total_revenue', 'total_items_sold', 'new_customers', 'returning_customers', 'average_order_value', 'created_at', 'updated_at']

class RecommendationSerializer(serializers.Serializer):
    """Serializer for recommendation responses"""
    product = ProductSerializer()
    score = serializers.FloatField()
    reason = serializers.CharField()

class RecommendationsResponseSerializer(serializers.Serializer):
    """Serializer for recommendation API responses"""
    recommendations = RecommendationSerializer(many=True)
    total_count = serializers.IntegerField()
    algorithm = serializers.CharField()