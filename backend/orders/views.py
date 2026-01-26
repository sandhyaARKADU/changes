from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from decimal import Decimal
from users.permissions import IsBuyerOrAdmin, IsCartOwnerOrAdmin, IsOrderBuyerOrAdmin, IsAssignedDeliveryPartnerOrAdmin
from .models import Order, OrderItem
from .cart_models import Cart, CartItem, Wishlist
from .serializers import OrderSerializer, OrderItemSerializer
from .cart_serializers import CartSerializer, CartItemSerializer as CartItemSerializerNew, WishlistSerializer
from products.models import Product
from payments.models import Payment
from .tracking_models import OrderTracking
import uuid
from django.utils import timezone
from users.email_service import send_order_status_update_email

class CartViewSet(viewsets.ModelViewSet):
    serializer_class = CartSerializer

    def get_permissions(self):
        """Set permissions based on action"""
        if self.action in ['list', 'retrieve']:
            # Only buyers and admins can view carts
            permission_classes = [IsBuyerOrAdmin]
        elif self.action in ['create', 'update', 'partial_update', 'destroy']:
            # Only cart owners and admins can modify carts
            permission_classes = [IsCartOwnerOrAdmin]
        else:
            # For cart actions like add_item, update_item, etc.
            permission_classes = [IsBuyerOrAdmin]

        return [permission() for permission in permission_classes]
    
    def get_queryset(self):
        cart, created = Cart.objects.get_or_create(user=self.request.user)
        return Cart.objects.filter(user=self.request.user)
    
    def list(self, request):
        cart, created = Cart.objects.get_or_create(user=request.user)
        serializer = CartSerializer(cart)
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'])
    def add_item(self, request):
        cart, created = Cart.objects.get_or_create(user=request.user)
        product_id = request.data.get('product_id')
        quantity = int(request.data.get('quantity', 1))
        
        try:
            product = Product.objects.get(id=product_id)
        except Product.DoesNotExist:
            return Response({'error': 'Product not found'}, status=status.HTTP_404_NOT_FOUND)
        
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart, product=product,
            defaults={'quantity': quantity}
        )
        
        if not created:
            cart_item.quantity += quantity
            cart_item.save()
        
        return Response(CartItemSerializerNew(cart_item).data, status=status.HTTP_201_CREATED)
    
    @action(detail=False, methods=['post'])
    def update_item(self, request):
        cart, created = Cart.objects.get_or_create(user=request.user)
        product_id = request.data.get('product_id')
        quantity = int(request.data.get('quantity', 1))
        
        try:
            cart_item = CartItem.objects.get(cart=cart, product_id=product_id)
            if quantity <= 0:
                cart_item.delete()
                return Response({'message': 'Item removed from cart'})
            else:
                cart_item.quantity = quantity
                cart_item.save()
                return Response(CartItemSerializerNew(cart_item).data)
        except CartItem.DoesNotExist:
            return Response({'error': 'Item not in cart'}, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=False, methods=['post'])
    def remove_item(self, request):
        cart, created = Cart.objects.get_or_create(user=request.user)
        product_id = request.data.get('product_id')
        
        try:
            cart_item = CartItem.objects.get(cart=cart, product_id=product_id)
            cart_item.delete()
            return Response({'message': 'Item removed from cart'})
        except CartItem.DoesNotExist:
            return Response({'error': 'Item not in cart'}, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=False, methods=['post'])
    def clear(self, request):
        cart, created = Cart.objects.get_or_create(user=request.user)
        cart.items.all().delete()
        return Response({'message': 'Cart cleared'})

class WishlistViewSet(viewsets.ModelViewSet):
    serializer_class = WishlistSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Return queryset containing only the current user's wishlist
        return Wishlist.objects.filter(user=self.request.user)

    def list(self, request):
        """Get user's wishlist"""
        wishlist, created = Wishlist.objects.get_or_create(user=request.user)
        serializer = WishlistSerializer(wishlist)
        return Response(serializer.data)
    
    def list(self, request):
        wishlist, created = Wishlist.objects.get_or_create(user=request.user)
        serializer = WishlistSerializer(wishlist)
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'])
    def add_product(self, request):
        wishlist, created = Wishlist.objects.get_or_create(user=request.user)
        product_id = request.data.get('product_id')
        
        try:
            product = Product.objects.get(id=product_id)
            wishlist.products.add(product)
            return Response({'message': 'Product added to wishlist'})
        except Product.DoesNotExist:
            return Response({'error': 'Product not found'}, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=False, methods=['post'])
    def remove_product(self, request):
        wishlist, created = Wishlist.objects.get_or_create(user=request.user)
        product_id = request.data.get('product_id')
        
        try:
            product = Product.objects.get(id=product_id)
            wishlist.products.remove(product)
            return Response({'message': 'Product removed from wishlist'})
        except Product.DoesNotExist:
            return Response({'error': 'Product not found'}, status=status.HTTP_404_NOT_FOUND)

class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer

    def get_permissions(self):
        """Set permissions based on action"""
        if self.action in ['list', 'retrieve']:
            # Buyers can view their own orders, delivery partners can view assigned orders, admins can view all
            permission_classes = [IsAuthenticated]  # We'll filter in get_queryset
        elif self.action in ['create', 'create_from_cart']:
            # Only buyers can create orders
            permission_classes = [IsBuyerOrAdmin]
        elif self.action in ['update', 'partial_update']:
            # Buyers can update their own orders, delivery partners can update assigned orders, admins can update all
            permission_classes = [IsAuthenticated]  # We'll check in has_object_permission
        elif self.action == 'destroy':
            # Only admins can delete orders
            permission_classes = [IsBuyerOrAdmin]  # Buyers can cancel their orders
        else:
            permission_classes = [IsAuthenticated]

        return [permission() for permission in permission_classes]

    def get_queryset(self):
        user = self.request.user
        if not hasattr(user, 'profile') or not user.profile.role:
            return Order.objects.none()

        role_name = user.profile.role.name

        if role_name == 'admin':
            # Admins can see all orders
            return Order.objects.all()
        elif role_name == 'buyer':
            # Buyers can see their own orders
            return Order.objects.filter(user=user)
        elif role_name == 'delivery':
            # Delivery partners can see assigned orders
            return Order.objects.filter(delivery_partner=user)
        elif role_name == 'seller':
            # Sellers can see orders for their products
            from django.db.models import Exists, OuterRef
            from .models import OrderItem
            return Order.objects.filter(
                Exists(OrderItem.objects.filter(
                    order=OuterRef('pk'),
                    product__seller=user
                ))
            )
        else:
            return Order.objects.none()

    def has_object_permission(self, request, view, obj):
        """Check object-level permissions"""
        user = request.user
        if not hasattr(user, 'profile') or not user.profile.role:
            return False

        role_name = user.profile.role.name

        if role_name == 'admin':
            return True
        elif role_name == 'buyer':
            # Buyers can only access their own orders
            return obj.user == user
        elif role_name == 'delivery':
            # Delivery partners can only update assigned orders
            if request.method in ['PUT', 'PATCH']:
                return obj.delivery_partner == user
            # They can view assigned orders
            return obj.delivery_partner == user
        elif role_name == 'seller':
            # Sellers can view orders containing their products
            return obj.items.filter(product__seller=user).exists()

        return False
    
    @action(detail=False, methods=['post'])
    def create_from_cart(self, request):
        """Create order from cart items"""
        payment_method = request.data.get('payment_method', 'cod')

        try:
            cart = Cart.objects.get(user=request.user)

            if not cart.items.exists():
                return Response({'error': 'Cart is empty'}, status=status.HTTP_400_BAD_REQUEST)

            # Create order
            order = Order.objects.create(
                user=request.user,
                total_price=cart.total_price,
                status='order_placed'
            )

            # Create payment
            transaction_id = f"TXN{uuid.uuid4().hex[:12].upper()}"
            payment_status = 'pending' if payment_method == 'cod' else 'completed'  # Simulate online payment success
            Payment.objects.create(
                order=order,
                user=request.user,
                payment_method=payment_method,
                amount=order.total_price,
                transaction_id=transaction_id,
                status=payment_status,
                payment_date=timezone.now() if payment_status == 'completed' else None
            )

            # Create order items and update stock
            for cart_item in cart.items.all():
                product = cart_item.product
                if product.stock >= cart_item.quantity:
                    OrderItem.objects.create(
                        order=order,
                        product=product,
                        quantity=cart_item.quantity,
                        price=Decimal(str(product.price))
                    )
                    product.stock -= cart_item.quantity
                    product.save()
                else:
                    order.delete()
                    return Response(
                        {'error': f'Not enough stock for {product.name}'}, 
                        status=status.HTTP_400_BAD_REQUEST
                    )
            
            # Clear cart
            cart.items.all().delete()
            
            serializer = OrderSerializer(order)
            return Response({
                'message': 'Order created successfully',
                'order': serializer.data
            }, status=status.HTTP_201_CREATED)
            
        except Cart.DoesNotExist:
            return Response({'error': 'No cart found'}, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Cancel an order"""
        order = self.get_object()

        if not order.can_cancel():
            return Response(
                {'error': 'Cannot cancel this order. Orders can only be cancelled within 24 hours of placement and before delivery.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Restore product stock
        for item in order.items.all():
            product = item.product
            product.stock += item.quantity
            product.save()

        # Process refund if payment was completed
        if hasattr(order, 'payment') and order.payment.status == 'completed':
            from payments.models import Refund
            refund = Refund.objects.create(
                payment=order.payment,
                user=request.user,
                amount=order.total_price,
                reason='Order cancelled by buyer',
                status='completed'  # For demo, mark as completed immediately
            )
            # Update payment status
            order.payment.status = 'refunded'
            order.payment.save()

        order.status = 'cancelled'
        order.save()

        # Create tracking entry
        from .tracking_models import OrderTracking
        OrderTracking.objects.create(
            order=order,
            status='cancelled',
            description='Order cancelled by buyer'
        )

        return Response({'message': 'Order cancelled successfully. Refund has been processed.'})

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        """Update order status and create tracking entry"""
        order = self.get_object()
        new_status = request.data.get('status')
        location = request.data.get('location', '')
        description = request.data.get('description', '')

        if new_status not in dict(Order.STATUS_CHOICES):
            return Response({'error': 'Invalid status'}, status=status.HTTP_400_BAD_REQUEST)

        # Update order status
        old_status = order.status
        order.status = new_status
        order.save()

        # Create tracking entry
        OrderTracking.objects.create(
            order=order,
            status=new_status,
            location=location,
            description=description
        )

        # Send notification email
        send_order_status_update_email(order, order.user)

        # For COD orders, mark payment as completed on delivery
        if new_status == 'delivered' and hasattr(order, 'payment') and order.payment.payment_method == 'cod':
            order.payment.status = 'completed'
            order.payment.payment_date = timezone.now()
            order.payment.save()

        return Response({
            'message': f'Order status updated to {order.get_status_display()}',
            'order': OrderSerializer(order).data
        })

class OrderItemViewSet(viewsets.ModelViewSet):
    serializer_class = OrderItemSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return OrderItem.objects.filter(order__user=self.request.user)