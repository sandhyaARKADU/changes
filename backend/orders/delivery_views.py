from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from users.permissions import IsDeliveryPartnerOrAdmin, IsAssignedDeliveryPartnerOrAdmin
from .models import Order
from .tracking_models import OrderTracking
from .serializers import OrderSerializer
from .tracking_serializers import OrderTrackingSerializer


class DeliveryDashboardViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for delivery partner dashboard operations"""
    serializer_class = OrderSerializer
    permission_classes = [IsDeliveryPartnerOrAdmin]

    def get_queryset(self):
        """Return orders based on user role"""
        user = self.request.user
        if (hasattr(user, 'profile') and
            user.profile.role and
            user.profile.role.name == 'admin'):
            # Admin can see all orders
            return Order.objects.all()
        # Delivery partners can only see their assigned orders
        return Order.objects.filter(delivery_partner=user)

    @action(detail=False, methods=['get'])
    def assigned_orders(self, request):
        """Get all orders assigned to the delivery partner"""
        orders = self.get_queryset()
        serializer = self.get_serializer(orders, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['patch'])
    def update_status(self, request, pk=None):
        """Update order status and create tracking entry"""
        order = self.get_object()

        # Check if user is assigned to this order
        if not IsAssignedDeliveryPartnerOrAdmin().has_object_permission(request, self, order):
            return Response(
                {'error': 'You are not assigned to this order'},
                status=status.HTTP_403_FORBIDDEN
            )

        new_status = request.data.get('status')
        location = request.data.get('location', '')
        description = request.data.get('description', '')

        # Validate status
        valid_statuses = ['picked_up', 'out_for_delivery', 'delivered']
        if new_status not in valid_statuses:
            return Response(
                {'error': f'Invalid status. Must be one of: {", ".join(valid_statuses)}'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Update order status if it's a final status
        if new_status == 'delivered':
            order.status = 'delivered'
            order.save()

        # Create tracking entry
        tracking = OrderTracking.objects.create(
            order=order,
            status=new_status,
            location=location,
            description=description
        )

        serializer = OrderTrackingSerializer(tracking)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['get'])
    def delivery_history(self, request, pk=None):
        """Get delivery history for a specific order"""
        order = self.get_object()

        # Check if user is assigned to this order
        if not IsAssignedDeliveryPartnerOrAdmin().has_object_permission(request, self, order):
            return Response(
                {'error': 'You are not assigned to this order'},
                status=status.HTTP_403_FORBIDDEN
            )

        tracking_history = OrderTracking.objects.filter(order=order)
        serializer = OrderTrackingSerializer(tracking_history, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['patch'])
    def update_location(self, request, pk=None):
        """Update delivery location and notes for an order"""
        order = self.get_object()

        # Check if user is assigned to this order
        if not IsAssignedDeliveryPartnerOrAdmin().has_object_permission(request, self, order):
            return Response(
                {'error': 'You are not assigned to this order'},
                status=status.HTTP_403_FORBIDDEN
            )

        location = request.data.get('location', '')
        description = request.data.get('description', '')

        if not location and not description:
            return Response(
                {'error': 'Either location or description must be provided'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Create tracking entry with current status
        current_tracking = OrderTracking.objects.filter(order=order).last()
        current_status = current_tracking.status if current_tracking else 'processing'

        tracking = OrderTracking.objects.create(
            order=order,
            status=current_status,
            location=location,
            description=description
        )

        serializer = OrderTrackingSerializer(tracking)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
