from rest_framework import serializers
from .tracking_models import OrderTracking, ShippingProvider, Address

class OrderTrackingSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = OrderTracking
        fields = ['id', 'order', 'status', 'status_display', 'location', 'description', 'created_at']
        read_only_fields = ['created_at']

class ShippingProviderSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShippingProvider
        fields = ['id', 'name', 'code', 'tracking_url_template', 'is_active']

class AddressSerializer(serializers.ModelSerializer):
    full_address = serializers.SerializerMethodField()
    
    class Meta:
        model = Address
        fields = [
            'id', 'user', 'address_type', 'first_name', 'last_name', 'phone',
            'address_line_1', 'address_line_2', 'city', 'state', 'postal_code',
            'country', 'is_default', 'full_address', 'created_at', 'updated_at'
        ]
        read_only_fields = ['user', 'created_at', 'updated_at']
    
    def get_full_address(self, obj):
        address_parts = [
            obj.address_line_1,
            obj.address_line_2,
            obj.city,
            obj.state,
            obj.postal_code,
            obj.country
        ]
        return ', '.join([part for part in address_parts if part])
