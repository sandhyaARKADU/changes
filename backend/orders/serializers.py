from rest_framework import serializers
from .models import Order, OrderItem

class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'quantity', 'price']

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    delivery_partner_name = serializers.CharField(source='delivery_partner.get_full_name', read_only=True)
    can_cancel = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = ['id', 'user', 'delivery_partner', 'delivery_partner_name', 'status', 'total_price', 'tracking_number', 'created_at', 'updated_at', 'items', 'can_cancel']
        read_only_fields = ['user', 'created_at', 'updated_at']

    def get_can_cancel(self, obj):
        return obj.can_cancel()