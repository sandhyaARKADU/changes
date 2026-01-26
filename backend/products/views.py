from rest_framework import viewsets, permissions, status, parsers
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Avg, Q
from users.permissions import IsSellerOrAdmin, IsProductSellerOrAdmin
from .models import Product, Review
from .serializers import ProductSerializer, ReviewSerializer

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]

    def get_queryset(self):
        """Override to apply filters to list view"""
        queryset = Product.objects.filter(is_active=True)

        # Search term
        query = self.request.query_params.get('q', '')
        if query:
            queryset = queryset.filter(
                Q(name__icontains=query) |
                Q(description__icontains=query) |
                Q(category__icontains=query)
            )

        # Category filter
        category = self.request.query_params.get('category', '')
        if category:
            queryset = queryset.filter(category=category)

        # Price range filters
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        if min_price:
            queryset = queryset.filter(price__gte=min_price)
        if max_price:
            queryset = queryset.filter(price__lte=max_price)

        # Rating filter
        min_rating = self.request.query_params.get('min_rating')
        if min_rating:
            queryset = queryset.filter(average_rating__gte=min_rating)

        # Sorting
        sort_by = self.request.query_params.get('sort', 'created_at')
        sort_order = self.request.query_params.get('order', 'desc')

        if sort_by == 'price':
            if sort_order == 'asc':
                queryset = queryset.order_by('price')
            else:
                queryset = queryset.order_by('-price')
        elif sort_by == 'rating':
            if sort_order == 'asc':
                queryset = queryset.order_by('average_rating')
            else:
                queryset = queryset.order_by('-average_rating')
        elif sort_by == 'name':
            if sort_order == 'asc':
                queryset = queryset.order_by('name')
            else:
                queryset = queryset.order_by('-name')
        else:  # created_at or default
            if sort_order == 'asc':
                queryset = queryset.order_by('created_at')
            else:
                queryset = queryset.order_by('-created_at')

        return queryset

    def get_permissions(self):
        """Set permissions based on action"""
        if self.action in ['list', 'retrieve', 'categories', 'search']:
            # Anyone can view products
            permission_classes = [permissions.AllowAny]
        elif self.action in ['create']:
            # Temporarily allow authenticated users to create products for testing
            permission_classes = [permissions.IsAuthenticated]
        elif self.action in ['update', 'partial_update', 'destroy']:
            # Only product sellers and admins can modify/delete products
            permission_classes = [IsProductSellerOrAdmin]
        else:
            permission_classes = [permissions.IsAuthenticated]

        return [permission() for permission in permission_classes]

    def perform_create(self, serializer):
        """Automatically set the seller to the current user when creating a product"""
        serializer.save(seller=self.request.user)
    
    @action(detail=False, methods=['get'])
    def categories(self, request):
        """Get all product categories"""
        categories = Product.objects.values_list('category', flat=True).distinct()
        return Response(list(categories))
    
    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def add_review(self, request, pk=None):
        """Add review to product"""
        product = self.get_object()
        
        # Check if user already reviewed this product
        if Review.objects.filter(product=product, user=request.user).exists():
            return Response({'error': 'You have already reviewed this product'}, 
                          status=status.HTTP_400_BAD_REQUEST)
        
        serializer = ReviewSerializer(data=request.data)
        if serializer.is_valid():
            review = serializer.save(user=request.user, product=product)
            
            # Update product rating
            reviews = Review.objects.filter(product=product)
            avg_rating = reviews.aggregate(Avg('rating'))['rating__avg']
            product.average_rating = round(avg_rating, 2) if avg_rating else 0
            product.total_ratings = reviews.count()
            product.save()
            
            return Response(ReviewSerializer(review).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def get_queryset(self):
        """Override to apply filters to list view"""
        queryset = Product.objects.filter(is_active=True)

        # Search term
        query = self.request.query_params.get('q', '')
        if query:
            queryset = queryset.filter(
                models.Q(name__icontains=query) |
                models.Q(description__icontains=query) |
                models.Q(category__icontains=query)
            )

        # Category filter
        category = self.request.query_params.get('category', '')
        if category:
            queryset = queryset.filter(category=category)

        # Price range filters
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        if min_price:
            queryset = queryset.filter(price__gte=min_price)
        if max_price:
            queryset = queryset.filter(price__lte=max_price)

        # Rating filter
        min_rating = self.request.query_params.get('min_rating')
        if min_rating:
            queryset = queryset.filter(average_rating__gte=min_rating)

        # Sorting
        sort_by = self.request.query_params.get('sort', 'created_at')
        sort_order = self.request.query_params.get('order', 'desc')

        if sort_by == 'price':
            if sort_order == 'asc':
                queryset = queryset.order_by('price')
            else:
                queryset = queryset.order_by('-price')
        elif sort_by == 'rating':
            if sort_order == 'asc':
                queryset = queryset.order_by('average_rating')
            else:
                queryset = queryset.order_by('-average_rating')
        elif sort_by == 'name':
            if sort_order == 'asc':
                queryset = queryset.order_by('name')
            else:
                queryset = queryset.order_by('-name')
        else:  # created_at or default
            if sort_order == 'asc':
                queryset = queryset.order_by('created_at')
            else:
                queryset = queryset.order_by('-created_at')

        return queryset

    @action(detail=False, methods=['get'])
    def search(self, request):
        """Search products with advanced filters"""
        products = self.get_queryset()
        serializer = self.get_serializer(products, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def trending(self, request):
        """Get trending products based on total ratings"""
        trending_products = Product.objects.filter(
            is_active=True,
            total_ratings__gt=0
        ).order_by('-total_ratings')[:10]

        serializer = self.get_serializer(trending_products, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def recommendations(self, request):
        """Get recommended products based on high ratings"""
        recommended_products = Product.objects.filter(
            is_active=True,
            average_rating__gte=4.0
        ).order_by('-average_rating', '-total_ratings')[:10]

        serializer = self.get_serializer(recommended_products, many=True)
        return Response(serializer.data)