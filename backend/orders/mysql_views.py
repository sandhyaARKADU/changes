from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
import mysql.connector
from django.conf import settings
import json
from datetime import datetime

def get_mysql_connection():
    """Get MySQL database connection"""
    return mysql.connector.connect(
        host='localhost',
        user='root',
        password='Test1234',  # Update with your MySQL password
        database='ecommerce_db'
    )

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_order_mysql(request):
    """Create order directly in MySQL"""
    try:
        user_id = request.user.id
        items = request.data.get('items', [])
        
        if not items:
            return Response({'error': 'No items provided'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Calculate total
        total_price = sum(float(item.get('price', 0)) * int(item.get('quantity', 1)) for item in items)
        
        # Connect to MySQL
        conn = get_mysql_connection()
        cursor = conn.cursor()
        
        # Create order
        insert_order = """
        INSERT INTO orders_order (user_id, status, total_price, created_at, updated_at)
        VALUES (%s, %s, %s, %s, %s)
        """
        now = datetime.now()
        cursor.execute(insert_order, (user_id, 'confirmed', total_price, now, now))
        order_id = cursor.lastrowid
        
        # Create order items
        for item in items:
            insert_item = """
            INSERT INTO orders_orderitem (order_id, product_id, quantity, price)
            VALUES (%s, %s, %s, %s)
            """
            cursor.execute(insert_item, (
                order_id,
                item.get('product_id'),
                item.get('quantity', 1),
                item.get('price')
            ))
        
        conn.commit()
        cursor.close()
        conn.close()
        
        return Response({
            'success': True,
            'order_id': order_id,
            'total_price': total_price,
            'message': 'Order created successfully'
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response({
            'error': str(e),
            'message': 'Failed to create order'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user_orders(request):
    """Get user orders from MySQL"""
    try:
        user_id = request.user.id
        
        conn = get_mysql_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Get orders with items
        query = """
        SELECT o.id, o.status, o.total_price, o.created_at,
               oi.product_id, oi.quantity, oi.price as item_price
        FROM orders_order o
        LEFT JOIN orders_orderitem oi ON o.id = oi.order_id
        WHERE o.user_id = %s
        ORDER BY o.created_at DESC
        """
        
        cursor.execute(query, (user_id,))
        results = cursor.fetchall()
        
        # Group by order
        orders = {}
        for row in results:
            order_id = row['id']
            if order_id not in orders:
                orders[order_id] = {
                    'id': order_id,
                    'status': row['status'],
                    'total_price': float(row['total_price']),
                    'created_at': row['created_at'].isoformat(),
                    'items': []
                }
            
            if row['product_id']:
                orders[order_id]['items'].append({
                    'product_id': row['product_id'],
                    'quantity': row['quantity'],
                    'price': float(row['item_price'])
                })
        
        cursor.close()
        conn.close()
        
        return Response({
            'orders': list(orders.values())
        })
        
    except Exception as e:
        return Response({
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)