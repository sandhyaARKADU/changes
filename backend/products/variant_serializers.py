from rest_framework import serializers
from .variant_models import ProductVariant, VariantOption, VariantOptionValue, ProductVariantAttribute

class VariantOptionValueSerializer(serializers.ModelSerializer):
    option_name = serializers.CharField(source='option.name', read_only=True)
    
    class Meta:
        model = VariantOptionValue
        fields = ['id', 'option', 'option_name', 'value']

class ProductVariantAttributeSerializer(serializers.ModelSerializer):
    option_value_detail = VariantOptionValueSerializer(source='option_value', read_only=True)
    
    class Meta:
        model = ProductVariantAttribute
        fields = ['id', 'option_value', 'option_value_detail']

class ProductVariantSerializer(serializers.ModelSerializer):
    attributes = ProductVariantAttributeSerializer(many=True, read_only=True)
    discount_percentage = serializers.SerializerMethodField()
    
    class Meta:
        model = ProductVariant
        fields = [
            'id', 'product', 'sku', 'name', 'price', 'compare_at_price',
            'stock', 'weight', 'image', 'is_active', 'attributes',
            'discount_percentage', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']
    
    def get_discount_percentage(self, obj):
        if obj.compare_at_price and obj.compare_at_price > obj.price:
            return round(((obj.compare_at_price - obj.price) / obj.compare_at_price) * 100, 2)
        return 0

class VariantOptionSerializer(serializers.ModelSerializer):
    values = VariantOptionValueSerializer(many=True, read_only=True)
    
    class Meta:
        model = VariantOption
        fields = ['id', 'name', 'values', 'created_at']
        read_only_fields = ['created_at']
