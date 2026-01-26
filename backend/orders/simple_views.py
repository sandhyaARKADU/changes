from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.db import connection
from .models import Order
import json

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_order(request):
    """Create order directly in MySQL database"""
    try:
        user_id = request.user.id
        cart_items = request.data.get('items', [])
        
        if not cart_items:
            return Response({'error': 'No items in cart'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Calculate total price
        total_price = sum(float(item.get('price', 0)) * int(item.get('quantity', 1)) for item in cart_items)
        
        with connection.cursor() as cursor:
            # Create order
            cursor.execute("""
                INSERT INTO orders_order (user_id, status, total_price, created_at, updated_at)
                VALUES (%s, %s, %s, NOW(), NOW())
            """, [user_id, 'confirmed', total_price])
            
            order_id = cursor.lastrowid
            
            # Create order items
            for item in cart_items:
                cursor.execute("""
                    INSERT INTO orders_orderitem (order_id, product_id, quantity, price)
                    VALUES (%s, %s, %s, %s)
                """, [order_id, item.get('product_id'), item.get('quantity', 1), item.get('price')])
        
        return Response({
            'message': 'Order created successfully',
            'order_id': order_id,
            'total_price': total_price
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_order_from_cart(request):
    """Create order from user's cart"""
    try:
        user = request.user

        # Get user's pending cart
        try:
            cart = Order.objects.get(user=user, status='pending')
        except Order.DoesNotExist:
            return Response({'error': 'No cart found'}, status=status.HTTP_400_BAD_REQUEST)

        # Check if cart has items
        cart_items = cart.items.all()
        if not cart_items:
            return Response({'error': 'Cart is empty'}, status=status.HTTP_400_BAD_REQUEST)

        # Update cart status to confirmed
        cart.status = 'confirmed'
        cart.save()

        return Response({
            'message': 'Order created successfully',
            'order_id': cart.id,
            'total_price': cart.total_price
        }, status=status.HTTP_201_CREATED)

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_cart(request):
    """Get user's cart"""
    try:
        from .cart_models import Cart
        from .cart_serializers import CartSerializer

        cart, created = Cart.objects.get_or_create(user=request.user)
        serializer = CartSerializer(cart)
        return Response(serializer.data)

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_wishlist(request):
    """Get user's wishlist"""
    try:
        from .cart_models import Wishlist
        from .cart_serializers import WishlistSerializer

        wishlist, created = Wishlist.objects.get_or_create(user=request.user)
        serializer = WishlistSerializer(wishlist)
        return Response(serializer.data)

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_orders(request):
    """Get user orders from MySQL database"""
    try:
        user_id = request.user.id

        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT o.id, o.status, o.total_price, o.created_at,
                        GROUP_CONCAT(CONCAT(oi.product_id, ':', oi.quantity, ':', oi.price)) as items
                FROM orders_order o
                LEFT JOIN orders_orderitem oi ON o.id = oi.order_id
                WHERE o.user_id = %s
                GROUP BY o.id
                ORDER BY o.created_at DESC
            """, [user_id])

            orders = []
            for row in cursor.fetchall():
                order = {
                    'id': row[0],
                    'status': row[1],
                    'total_price': float(row[2]),
                    'created_at': row[3],
                    'items': []
                }

                if row[4]:  # items exist
                    items_data = row[4].split(',')
                    for item_data in items_data:
                        product_id, quantity, price = item_data.split(':')
                        order['items'].append({
                            'product_id': int(product_id),
                            'quantity': int(quantity),
                            'price': float(price)
                        })

                orders.append(order)

        return Response({'orders': orders})

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)