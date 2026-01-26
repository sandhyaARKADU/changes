from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.db.models import Q, Count, Sum, F
from django.utils import timezone
from datetime import timedelta, datetime
from .models import UserProfile, Role
from .permissions import IsAdmin, IsSeller
from .serializers import (
    UserSerializer, UserRegistrationSerializer, UserLoginSerializer, UserProfileSerializer,
    SellerProductSerializer, SellerOrderSerializer, SellerEarningsSerializer,
    SellerAnalyticsSerializer, ProductPerformanceSerializer
)
from products.models import Product
from orders.models import Order, OrderItem
from analytics.models import ProductView

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    
    def get_permissions(self):
        """Set permissions based on action"""
        if self.action in ['register', 'login', 'dashboard_stats']:
            permission_classes = [permissions.AllowAny]
        elif self.action in ['list', 'retrieve', 'update', 'partial_update', 'destroy']:
            # Only admins can manage users
            permission_classes = [IsAdmin]
        else:
            permission_classes = [permissions.IsAuthenticated]

        return [permission() for permission in permission_classes]
    
    @action(detail=False, methods=['post'])
    def register(self, request):
        """Register a new user with role"""
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()

            # Get role from request or default to buyer
            role_name = request.data.get('role', 'buyer')

            # Normalize role name (delivery_boy -> delivery)
            if role_name == 'delivery_boy':
                role_name = 'delivery'

            # Create or get role
            role, created = Role.objects.get_or_create(
                name=role_name,
                defaults={'description': f'{role_name.title()} role'}
            )

            # Create user profile with role
            UserProfile.objects.create(user=user, role=role)

            # Generate JWT tokens
            refresh = RefreshToken.for_user(user)
            access_token = refresh.access_token

            # Add role to token
            access_token['role'] = role_name
            refresh['role'] = role_name

            return Response({
                'user': UserSerializer(user).data,
                'role': role_name,
                'access': str(access_token),
                'refresh': str(refresh),
                'message': 'Registration successful'
            }, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['post'])
    def login(self, request):
        """User login with role support"""
        serializer = UserLoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']

            # Get role from user profile
            role_name = 'buyer'  # Default role
            if hasattr(user, 'profile') and user.profile.role:
                role_name = user.profile.role.name

            # Normalize role name (delivery_boy -> delivery)
            if role_name == 'delivery_boy':
                role_name = 'delivery'

            # Generate JWT tokens
            refresh = RefreshToken.for_user(user)
            access_token = refresh.access_token

            # Add role to token
            access_token['role'] = role_name
            refresh['role'] = role_name

            # Update last login
            user.last_login = timezone.now()
            user.save()

            return Response({
                'user': UserSerializer(user).data,
                'role': role_name,
                'access': str(access_token),
                'refresh': str(refresh),
                'message': 'Login successful'
            })

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['post'])
    def logout(self, request):
        """User logout"""
        try:
            refresh_token = request.data.get('refresh_token')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            return Response({'message': 'Logout successful'})
        except Exception as e:
            return Response({'message': 'Logout successful'})  # Always return success
    
    @action(detail=False, methods=['get'])
    def me(self, request):
        """Get current user info with role"""
        user_data = UserSerializer(request.user).data

        # Get role from user profile
        role_name = 'buyer'  # Default role
        if hasattr(request.user, 'profile') and request.user.profile.role:
            role_name = request.user.profile.role.name

        user_data['role'] = role_name

        return Response(user_data)
    
    @action(detail=False, methods=['get', 'put'])
    def profile(self, request):
        """Get or update user profile"""
        profile, created = UserProfile.objects.get_or_create(user=request.user)
        
        if request.method == 'GET':
            serializer = UserProfileSerializer(profile)
            return Response(serializer.data)
        
        elif request.method == 'PUT':
            serializer = UserProfileSerializer(profile, data=request.data, partial=True)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=False, methods=['post'], permission_classes=[IsAdmin])
    def switch_role(self, request):
        """Switch user role (admin only)"""
        user_id = request.data.get('user_id')
        new_role = request.data.get('role')

        if not user_id or new_role not in ['buyer', 'seller', 'admin', 'delivery', 'support']:
            return Response({'error': 'Invalid user_id or role'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            target_user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

        role, created = Role.objects.get_or_create(
            name=new_role,
            defaults={'description': f'{new_role.title()} role'}
        )

        profile, created = UserProfile.objects.get_or_create(user=target_user)
        profile.role = role
        profile.save()

        return Response({
            'user': UserSerializer(target_user).data,
            'role': new_role,
            'message': f'Role switched to {new_role}'
        })
    
    @action(detail=False, methods=['get'])
    def dashboard_stats(self, request):
        """Get dashboard statistics"""
        # Calculate date ranges
        today = timezone.now().date()
        week_ago = today - timedelta(days=7)
        month_ago = today - timedelta(days=30)
        
        # User statistics
        total_users = User.objects.count()
        active_users = User.objects.filter(is_active=True).count()
        new_users_today = User.objects.filter(date_joined__date=today).count()
        
        stats = {
            'total_users': total_users,
            'active_users': active_users,
            'new_users_today': new_users_today,
        }
        
        return Response(stats)

# Seller Dashboard Views

class SellerViewSet(viewsets.ViewSet):
    """ViewSet for seller dashboard operations"""

    def get_permissions(self):
        """All seller actions require seller permission"""
        return [IsSeller()]

    @action(detail=False, methods=['get'])
    def products(self, request):
        """Get seller's products with management capabilities"""
        products = Product.objects.filter(seller=request.user)
        serializer = SellerProductSerializer(products, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def create_product(self, request):
        """Create a new product for the seller"""
        data = request.data.copy()
        data['seller'] = request.user.id
        serializer = SellerProductSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['get', 'put', 'patch', 'delete'])
    def manage_product(self, request, pk=None):
        """Manage individual product (get, update, delete)"""
        try:
            product = Product.objects.get(id=pk, seller=request.user)
        except Product.DoesNotExist:
            return Response({'error': 'Product not found'}, status=status.HTTP_404_NOT_FOUND)

        if request.method == 'GET':
            serializer = SellerProductSerializer(product)
            return Response(serializer.data)

        elif request.method in ['PUT', 'PATCH']:
            serializer = SellerProductSerializer(product, data=request.data, partial=(request.method == 'PATCH'))
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        elif request.method == 'DELETE':
            product.delete()
            return Response({'message': 'Product deleted successfully'})

    @action(detail=False, methods=['get'])
    def orders(self, request):
        """Get orders containing seller's products"""
        # Get orders that have items from this seller
        orders = Order.objects.filter(
            items__product__seller=request.user
        ).distinct().order_by('-created_at')

        serializer = SellerOrderSerializer(orders, many=True, context={'seller': request.user})
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def earnings(self, request):
        """Get seller earnings with optional date filtering"""
        start_date = request.query_params.get('start_date')
        end_date = request.query_params.get('end_date')

        # Base queryset for seller's order items
        order_items = OrderItem.objects.filter(
            product__seller=request.user,
            order__status__in=['delivered', 'shipped']  # Only completed orders
        )

        if start_date:
            order_items = order_items.filter(order__created_at__gte=start_date)
        if end_date:
            order_items = order_items.filter(order__created_at__lte=end_date)

        # Calculate totals
        total_earnings = order_items.aggregate(total=Sum('seller_earnings'))['total'] or 0
        total_sales = order_items.aggregate(total=Sum(F('price') * F('quantity')))['total'] or 0
        total_commission = total_sales - total_earnings

        period = f"{start_date or 'All time'} to {end_date or 'Now'}"

        serializer = SellerEarningsSerializer({
            'total_earnings': total_earnings,
            'total_sales': total_sales,
            'total_commission': total_commission,
            'period': period
        })

        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def analytics(self, request):
        """Get seller sales analytics"""
        # All completed orders with seller's products
        order_items = OrderItem.objects.filter(
            product__seller=request.user,
            order__status__in=['delivered', 'shipped']
        )

        # Calculate metrics
        total_sales = order_items.aggregate(total=Sum(F('price') * F('quantity')))['total'] or 0
        commission_amount = order_items.aggregate(total=Sum(F('price') * F('quantity') * F('commission_rate') / 100))['total'] or 0
        net_earnings = total_sales - commission_amount
        total_orders = Order.objects.filter(
            items__product__seller=request.user,
            status__in=['delivered', 'shipped']
        ).distinct().count()
        total_products = Product.objects.filter(seller=request.user).count()
        average_order_value = total_sales / total_orders if total_orders > 0 else 0

        serializer = SellerAnalyticsSerializer({
            'total_sales': total_sales,
            'commission_amount': commission_amount,
            'net_earnings': net_earnings,
            'total_orders': total_orders,
            'total_products': total_products,
            'average_order_value': average_order_value
        })

        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def product_performance(self, request):
        """Get performance metrics for seller's products"""
        products = Product.objects.filter(seller=request.user).annotate(
            total_views=Count('views'),
            total_sales=Count('orderitem'),
            total_revenue=Sum(F('orderitem__price') * F('orderitem__quantity'))
        )

        performance_data = []
        for product in products:
            performance_data.append({
                'product_id': product.id,
                'product_name': product.name,
                'total_views': product.total_views,
                'total_sales': product.total_sales,
                'total_revenue': product.total_revenue or 0,
                'average_rating': product.average_rating,
                'total_ratings': product.total_ratings
            })

        serializer = ProductPerformanceSerializer(performance_data, many=True)
        return Response(serializer.data)