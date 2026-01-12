from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum, Count, Avg
from .models import Product
from .serializers import ProductSerializer

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer

    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def dashboard_stats(self, request):
        """Get dashboard statistics for products"""
        total_products = Product.objects.count()
        total_sales = Product.objects.aggregate(Sum('sales'))['sales__sum'] or 0
        avg_rating = Product.objects.aggregate(Avg('average_rating'))['average_rating__avg'] or 0
        
        return Response({
            'total_products': total_products,
            'total_sales': total_sales,
            'avg_rating': round(avg_rating, 2),
        })
