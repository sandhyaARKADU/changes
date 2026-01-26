from django.test import TestCase
from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from users.models import UserProfile, Role
from products.models import Product
from .models import Order, OrderItem
from .tracking_models import OrderTracking


class DeliveryAPITestCase(APITestCase):
    def setUp(self):
        """Set up test users with different roles"""
        # Create roles
        self.buyer_role = Role.objects.create(name='buyer', description='Buyer role')
        self.delivery_role = Role.objects.create(name='delivery', description='Delivery role')
        self.admin_role = Role.objects.create(name='admin', description='Admin role')

        # Create users
        self.buyer = User.objects.create_user(username='buyer_test', password='test123', email='buyer@test.com')
        UserProfile.objects.create(user=self.buyer, role=self.buyer_role)

        self.delivery_partner = User.objects.create_user(username='delivery_test', password='test123', email='delivery@test.com')
        UserProfile.objects.create(user=self.delivery_partner, role=self.delivery_role)

        self.other_delivery = User.objects.create_user(username='other_delivery', password='test123', email='other@test.com')
        UserProfile.objects.create(user=self.other_delivery, role=self.delivery_role)

        self.admin = User.objects.create_user(username='admin_test', password='test123', email='admin@test.com')
        UserProfile.objects.create(user=self.admin, role=self.admin_role)

        # Create a test product
        self.product = Product.objects.create(
            name='Test Product',
            description='Test Description',
            price=100.00,
            stock=10,
            seller=self.buyer  # Using buyer as seller for simplicity
        )

        # Create an order assigned to delivery_partner
        self.order = Order.objects.create(
            user=self.buyer,
            delivery_partner=self.delivery_partner,
            total_price=100.00,
            status='shipped'
        )

        # Create order item
        OrderItem.objects.create(
            order=self.order,
            product=self.product,
            quantity=1,
            price=100.00
        )

        # Create another order assigned to other_delivery
        self.other_order = Order.objects.create(
            user=self.buyer,
            delivery_partner=self.other_delivery,
            total_price=200.00,
            status='shipped'
        )

    def get_token_for_user(self, user):
        """Get JWT token for a user"""
        refresh = RefreshToken.for_user(user)
        return str(refresh.access_token)

    def authenticate_as(self, user):
        """Authenticate the test client as a specific user"""
        token = self.get_token_for_user(user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

    def test_delivery_partner_can_view_assigned_orders(self):
        """Test that delivery partner can view only their assigned orders"""
        self.authenticate_as(self.delivery_partner)
        url = reverse('delivery-assigned-orders')
        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['id'], self.order.id)

    def test_delivery_partner_cannot_view_unassigned_orders(self):
        """Test that delivery partner cannot view orders assigned to others"""
        self.authenticate_as(self.delivery_partner)
        url = reverse('delivery-detail', kwargs={'pk': self.other_order.id})
        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_update_order_status_success(self):
        """Test updating order status successfully"""
        self.authenticate_as(self.delivery_partner)
        url = reverse('delivery-update-status', kwargs={'pk': self.order.id})
        data = {
            'status': 'picked_up',
            'location': 'Warehouse A',
            'description': 'Order picked up from warehouse'
        }
        response = self.client.patch(url, data)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['status'], 'picked_up')
        self.assertEqual(response.data['location'], 'Warehouse A')

        # Check that tracking entry was created
        tracking = OrderTracking.objects.filter(order=self.order, status='picked_up').first()
        self.assertIsNotNone(tracking)

    def test_update_order_status_delivered(self):
        """Test updating order status to delivered updates order status"""
        self.authenticate_as(self.delivery_partner)
        url = reverse('delivery-update-status', kwargs={'pk': self.order.id})
        data = {
            'status': 'delivered',
            'location': 'Customer Address',
            'description': 'Delivered successfully'
        }
        response = self.client.patch(url, data)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        # Refresh order from database
        self.order.refresh_from_db()
        self.assertEqual(self.order.status, 'delivered')

    def test_update_order_status_invalid(self):
        """Test updating order status with invalid status"""
        self.authenticate_as(self.delivery_partner)
        url = reverse('delivery-update-status', kwargs={'pk': self.order.id})
        data = {
            'status': 'invalid_status',
            'location': 'Test Location'
        }
        response = self.client.patch(url, data)

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_delivery_partner_cannot_update_unassigned_order(self):
        """Test that delivery partner cannot update status of unassigned order"""
        self.authenticate_as(self.delivery_partner)
        url = reverse('delivery-update-status', kwargs={'pk': self.other_order.id})
        data = {
            'status': 'picked_up',
            'location': 'Test Location'
        }
        response = self.client.patch(url, data)

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_view_delivery_history(self):
        """Test viewing delivery history for assigned order"""
        # Create some tracking history
        OrderTracking.objects.create(
            order=self.order,
            status='shipped',
            location='Distribution Center',
            description='Ready for pickup'
        )

        self.authenticate_as(self.delivery_partner)
        url = reverse('delivery-delivery-history', kwargs={'pk': self.order.id})
        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(response.data), 1)

    def test_update_location(self):
        """Test updating delivery location and notes"""
        self.authenticate_as(self.delivery_partner)
        url = reverse('delivery-update-location', kwargs={'pk': self.order.id})
        data = {
            'location': 'En route to customer',
            'description': 'Currently 5km away'
        }
        response = self.client.patch(url, data)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['location'], 'En route to customer')

    def test_admin_can_access_all_delivery_endpoints(self):
        """Test that admin can access all delivery endpoints"""
        self.authenticate_as(self.admin)

        # Test assigned orders (should return empty for admin)
        url = reverse('delivery-assigned-orders')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        # Test updating any order
        url = reverse('delivery-update-status', kwargs={'pk': self.order.id})
        data = {'status': 'out_for_delivery', 'location': 'Test'}
        response = self.client.patch(url, data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
