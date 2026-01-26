from rest_framework import serializers
from .models import Payment, Refund

class PaymentSerializer(serializers.ModelSerializer):
    order_id = serializers.IntegerField(source='order.id', read_only=True)
    user_name = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = Payment
        fields = [
            'id', 'order', 'order_id', 'user', 'user_name',
            'payment_method', 'amount', 'currency', 'status',
            'gateway_payment_id', 'gateway_order_id', 'gateway_signature',
            'transaction_id', 'payment_date', 'payment_details',
            'error_message', 'created_at', 'updated_at'
        ]
        read_only_fields = ['user', 'transaction_id', 'created_at', 'updated_at']

class RefundSerializer(serializers.ModelSerializer):
    payment_transaction_id = serializers.CharField(source='payment.transaction_id', read_only=True)
    user_name = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = Refund
        fields = [
            'id', 'payment', 'payment_transaction_id', 'user', 'user_name',
            'amount', 'reason', 'status', 'gateway_refund_id',
            'refund_date', 'created_at', 'updated_at'
        ]
        read_only_fields = ['user', 'created_at', 'updated_at']
