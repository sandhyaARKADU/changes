from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from django.utils import timezone
from .coupon_models import Coupon, CouponUsage
from .coupon_serializers import CouponSerializer, CouponUsageSerializer

class CouponViewSet(viewsets.ModelViewSet):
    serializer_class = CouponSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        if self.request.user.is_staff:
            return Coupon.objects.all()
        return Coupon.objects.filter(is_active=True)
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAdminUser()]
        return [IsAuthenticated()]
    
    @action(detail=False, methods=['post'])
    def validate_coupon(self, request):
        """Validate a coupon code"""
        code = request.data.get('code', '').upper()
        order_amount = float(request.data.get('order_amount', 0))
        
        try:
            coupon = Coupon.objects.get(code=code)
        except Coupon.DoesNotExist:
            return Response({'error': 'Invalid coupon code'}, status=status.HTTP_404_NOT_FOUND)
        
        can_use, message = coupon.can_use(request.user, order_amount)
        
        if not can_use:
            return Response({'error': message}, status=status.HTTP_400_BAD_REQUEST)
        
        # Calculate discount
        discount_amount = 0
        if coupon.discount_type == 'percentage':
            discount_amount = (order_amount * coupon.discount_value) / 100
            if coupon.max_discount_amount:
                discount_amount = min(discount_amount, float(coupon.max_discount_amount))
        elif coupon.discount_type == 'fixed':
            discount_amount = float(coupon.discount_value)
        
        return Response({
            'valid': True,
            'message': message,
            'coupon': CouponSerializer(coupon).data,
            'discount_amount': discount_amount
        })
    
    @action(detail=True, methods=['post'])
    def apply_coupon(self, request, pk=None):
        """Apply coupon to an order"""
        coupon = self.get_object()
        order_id = request.data.get('order_id')
        order_amount = float(request.data.get('order_amount', 0))
        
        can_use, message = coupon.can_use(request.user, order_amount)
        if not can_use:
            return Response({'error': message}, status=status.HTTP_400_BAD_REQUEST)
        
        # Calculate discount
        discount_amount = 0
        if coupon.discount_type == 'percentage':
            discount_amount = (order_amount * coupon.discount_value) / 100
            if coupon.max_discount_amount:
                discount_amount = min(discount_amount, float(coupon.max_discount_amount))
        elif coupon.discount_type == 'fixed':
            discount_amount = float(coupon.discount_value)
        
        # Record usage
        if order_id:
            CouponUsage.objects.create(
                coupon=coupon,
                user=request.user,
                order_id=order_id,
                discount_amount=discount_amount
            )
            coupon.times_used += 1
            coupon.save()
        
        return Response({
            'message': 'Coupon applied successfully',
            'discount_amount': discount_amount
        })

class CouponUsageViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = CouponUsageSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        if self.request.user.is_staff:
            return CouponUsage.objects.all()
        return CouponUsage.objects.filter(user=self.request.user)
