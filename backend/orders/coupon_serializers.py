from rest_framework import serializers
from .coupon_models import Coupon, CouponUsage

class CouponSerializer(serializers.ModelSerializer):
    discount_type_display = serializers.CharField(source='get_discount_type_display', read_only=True)
    is_valid_now = serializers.SerializerMethodField()
    usage_percentage = serializers.SerializerMethodField()
    
    class Meta:
        model = Coupon
        fields = [
            'id', 'code', 'description', 'discount_type', 'discount_type_display',
            'discount_value', 'min_order_amount', 'max_discount_amount',
            'usage_limit', 'usage_limit_per_user', 'times_used',
            'valid_from', 'valid_until', 'is_active', 'is_valid_now',
            'usage_percentage', 'created_at', 'updated_at'
        ]
        read_only_fields = ['times_used', 'created_at', 'updated_at']
    
    def get_is_valid_now(self, obj):
        is_valid, _ = obj.is_valid()
        return is_valid
    
    def get_usage_percentage(self, obj):
        if obj.usage_limit:
            return (obj.times_used / obj.usage_limit) * 100
        return 0

class CouponUsageSerializer(serializers.ModelSerializer):
    coupon_code = serializers.CharField(source='coupon.code', read_only=True)
    user_name = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = CouponUsage
        fields = ['id', 'coupon', 'coupon_code', 'user', 'user_name', 'order', 'discount_amount', 'used_at']
        read_only_fields = ['used_at']
