from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum, Count
from .models import Order
from .serializers import OrderSerializer

class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def dashboard_stats(self, request):
        """Get dashboard statistics for orders"""
        total_orders = Order.objects.count()
        total_revenue = Order.objects.aggregate(Sum('total_amount'))['total_amount__sum'] or 0
        
        return Response({
            'total_orders': total_orders,
            'total_revenue': total_revenue,
        })

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def recent_orders(self, request):
        """Get recent orders for dashboard"""
        limit = request.query_params.get('limit', 5)
        recent = Order.objects.all().order_by('-created_at')[:int(limit)]
        serializer = OrderSerializer(recent, many=True)
        return Response(serializer.data)
