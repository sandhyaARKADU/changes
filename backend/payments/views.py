from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from django.conf import settings
import uuid
import hashlib
import hmac

from .models import Payment, Refund
from .serializers import PaymentSerializer, RefundSerializer
from orders.models import Order

class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Payment.objects.filter(user=self.request.user)
    
    @action(detail=False, methods=['post'])
    def create_payment(self, request):
        """Create a payment for an order"""
        order_id = request.data.get('order_id')
        payment_method = request.data.get('payment_method', 'razorpay')
        
        try:
            order = Order.objects.get(id=order_id, user=request.user)
        except Order.DoesNotExist:
            return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)
        
        # Check if payment already exists
        if hasattr(order, 'payment'):
            return Response({'error': 'Payment already exists for this order'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        # Generate transaction ID
        transaction_id = f"TXN{uuid.uuid4().hex[:12].upper()}"
        
        # Create payment
        payment = Payment.objects.create(
            order=order,
            user=request.user,
            payment_method=payment_method,
            amount=order.total_price,
            transaction_id=transaction_id,
            status='pending'
        )
        
        # For Razorpay, create order
        if payment_method == 'razorpay':
            # In production, integrate with Razorpay SDK
            payment.gateway_order_id = f"order_{uuid.uuid4().hex[:16]}"
            payment.save()
        
        # For COD, mark as completed immediately
        if payment_method == 'cod':
            payment.status = 'completed'
            payment.payment_date = timezone.now()
            payment.save()
            order.status = 'confirmed'
            order.save()
        
        serializer = PaymentSerializer(payment)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    @action(detail=True, methods=['post'])
    def verify_payment(self, request, pk=None):
        """Verify payment from gateway"""
        payment = self.get_object()
        
        razorpay_payment_id = request.data.get('razorpay_payment_id')
        razorpay_order_id = request.data.get('razorpay_order_id')
        razorpay_signature = request.data.get('razorpay_signature')
        
        # Verify signature (in production, use actual Razorpay secret)
        # For demo, we'll just mark as completed
        
        payment.gateway_payment_id = razorpay_payment_id
        payment.gateway_order_id = razorpay_order_id
        payment.gateway_signature = razorpay_signature
        payment.status = 'completed'
        payment.payment_date = timezone.now()
        payment.save()
        
        # Update order status
        order = payment.order
        order.status = 'confirmed'
        order.save()
        
        return Response({
            'message': 'Payment verified successfully',
            'payment': PaymentSerializer(payment).data
        })
    
    @action(detail=True, methods=['post'])
    def request_refund(self, request, pk=None):
        """Request a refund for a payment"""
        payment = self.get_object()
        
        if payment.status != 'completed':
            return Response({'error': 'Can only refund completed payments'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        reason = request.data.get('reason', '')
        amount = request.data.get('amount', payment.amount)
        
        refund = Refund.objects.create(
            payment=payment,
            user=request.user,
            amount=amount,
            reason=reason,
            status='pending'
        )
        
        return Response(RefundSerializer(refund).data, status=status.HTTP_201_CREATED)

class RefundViewSet(viewsets.ModelViewSet):
    serializer_class = RefundSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Refund.objects.filter(user=self.request.user)
