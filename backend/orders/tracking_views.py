from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .tracking_models import OrderTracking, Address
from .tracking_serializers import OrderTrackingSerializer, AddressSerializer
from .models import Order

class OrderTrackingViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = OrderTrackingSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return OrderTracking.objects.filter(order__user=self.request.user)
    
    @action(detail=False, methods=['get'])
    def by_order(self, request):
        """Get tracking history for a specific order"""
        order_id = request.query_params.get('order_id')
        if not order_id:
            return Response({'error': 'order_id is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        tracking_history = OrderTracking.objects.filter(
            order_id=order_id,
            order__user=request.user
        )
        serializer = self.get_serializer(tracking_history, many=True)
        return Response(serializer.data)

class AddressViewSet(viewsets.ModelViewSet):
    serializer_class = AddressSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    @action(detail=True, methods=['post'])
    def set_default(self, request, pk=None):
        """Set an address as default"""
        address = self.get_object()
        Address.objects.filter(user=request.user, is_default=True).update(is_default=False)
        address.is_default = True
        address.save()
        return Response({'message': 'Address set as default'})
