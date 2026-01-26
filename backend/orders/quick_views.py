from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth.models import User
from datetime import datetime

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_simple_order(request):
    """Create order without complex models"""
    try:
        items = request.data.get('items', [])
        if not items:
            return Response({'error': 'No items'}, status=status.HTTP_400_BAD_REQUEST)
        
        total = sum(float(item.get('price', 0)) * int(item.get('quantity', 1)) for item in items)
        
        # Simple response - just acknowledge order
        return Response({
            'success': True,
            'message': 'Order received',
            'total_price': total,
            'items_count': len(items),
            'user': request.user.username
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)