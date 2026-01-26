from django.test import TestCase
from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from .models import UserProfile, Role
from products.models import Product
from orders.models import Order, OrderItem


class PermissionTestCase(APITestCase):
    def setUp(self):
        """Set up test users with different roles"""
        # Create roles
        self.buyer_role = Role.objects.create(name='buyer', description='Buyer role')
        self.seller_role = Role.objects.create(name='seller', description='Seller role')
        self.admin_role = Role.objects.create(name='admin', description='Admin role')
        self.delivery_role = Role.objects.create(name='delivery', description='Delivery role')

        # Create users
        self.buyer = User.objects.create_user(username='buyer_test', password='test123', email='buyer@test.com')
        UserProfile.objects.create(user=self.buyer, role=self.buyer_role)

        self.seller = User.objects.create_user(username='seller_test', password='test123', email='seller@test.com')
        UserProfile.objects.create(user=self.seller, role=self.seller_role)

        self.admin = User.objects.create_user(username='admin_test', password='test123', email='admin@test.com')
        UserProfile.objects.create(user=self.admin, role=self.admin_role)

        self.delivery = User.objects.create_user(username='delivery_test', password='test123', email='delivery@test.com')
        UserProfile.objects.create(user=self.delivery, role=self.delivery_role)

        # Create a test product by seller
        self.product = Product.objects.create(
            name='Test Product',
            description='Test Description',
            price=100.00,
            stock=10,
            seller=self.seller
        )

    def get_token_for_user(self, user):
        """Get JWT token for a user"""
        refresh = RefreshToken.for_user(user)
        return str(refresh.access_token)

    def authenticate_as(self, user):
        """Authenticate the test client as a specific user"""
        token = self.get_token_for_user(user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

    def test_buyer_cannot_create_product(self):
        """Test that buyers cannot create products"""
        self.authenticate_as(self.buyer)
        url = reverse('product-list')
        data = {
            'name': 'Buyer Product',
            'description': 'Should fail',
            'price': '50.00',
            'stock': 5
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_seller_can_create_product(self):
        """Test that sellers can create products"""
        self.authenticate_as(self.seller)
        url = reverse('product-list')
        data = {
            'name': 'Seller Product',
            'description': 'Should succeed',
            'price': '75.00',
            'stock': 8
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_buyer_cannot_update_sellers_product(self):
        """Test that buyers cannot update other sellers' products"""
        self.authenticate_as(self.buyer)
        url = reverse('product-detail', kwargs={'pk': self.product.pk})
        data = {
            'name': 'Modified by Buyer',
            'description': 'Should fail',
            'price': '200.00',
            'stock': 20
        }
        response = self.client.put(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_seller_can_update_own_product(self):
        """Test that sellers can update their own products"""
        self.authenticate_as(self.seller)
        url = reverse('product-detail', kwargs={'pk': self.product.pk})
        data = {
            'name': 'Modified by Seller',
            'description': 'Should succeed',
            'price': '150.00',
            'stock': 15
        }
        response = self.client.put(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_buyer_cannot_list_users(self):
        """Test that buyers cannot list users"""
        self.authenticate_as(self.buyer)
        url = reverse('user-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_can_list_users(self):
        """Test that admins can list users"""
        self.authenticate_as(self.admin)
        url = reverse('user-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_anonymous_can_view_products(self):
        """Test that anonymous users can view products"""
        url = reverse('product-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)


class SellerDashboardTestCase(APITestCase):
    def setUp(self):
        """Set up test data for seller dashboard"""
        # Create roles
        self.seller_role = Role.objects.create(name='seller', description='Seller role')
        self.buyer_role = Role.objects.create(name='buyer', description='Buyer role')

        # Create seller and buyer
        self.seller = User.objects.create_user(username='seller_dashboard', password='test123', email='seller@test.com')
        UserProfile.objects.create(user=self.seller, role=self.seller_role)

        self.buyer = User.objects.create_user(username='buyer_dashboard', password='test123', email='buyer@test.com')
        UserProfile.objects.create(user=self.buyer, role=self.buyer_role)

        # Create products for seller
        self.product1 = Product.objects.create(
            name='Product 1',
            description='Description 1',
            price=100.00,
            stock=10,
            seller=self.seller
        )
        self.product2 = Product.objects.create(
            name='Product 2',
            description='Description 2',
            price=200.00,
            stock=5,
            seller=self.seller
        )

        # Create an order with seller's products
        self.order = Order.objects.create(
            user=self.buyer,
            status='delivered',
            total_price=300.00
        )
        OrderItem.objects.create(
            order=self.order,
            product=self.product1,
            quantity=2,
            price=100.00,
            commission_rate=10.00
        )
        OrderItem.objects.create(
            order=self.order,
            product=self.product2,
            quantity=1,
            price=200.00,
            commission_rate=10.00
        )

    def get_token_for_user(self, user):
        """Get JWT token for a user"""
        refresh = RefreshToken.for_user(user)
        return str(refresh.access_token)

    def authenticate_as_seller(self):
        """Authenticate as seller"""
        token = self.get_token_for_user(self.seller)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

    def test_seller_can_view_own_products(self):
        """Test that seller can view their own products"""
        self.authenticate_as_seller()
        url = reverse('seller-products')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)

    def test_seller_can_create_product(self):
        """Test that seller can create a new product"""
        self.authenticate_as_seller()
        url = reverse('seller-create-product')
        data = {
            'name': 'New Product',
            'description': 'New Description',
            'price': '150.00',
            'stock': 20,
            'category': 'Test'
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['name'], 'New Product')

    def test_seller_can_update_own_product(self):
        """Test that seller can update their own product"""
        self.authenticate_as_seller()
        url = reverse('seller-manage-product', kwargs={'pk': self.product1.pk})
        data = {
            'name': 'Updated Product 1',
            'description': 'Updated Description',
            'price': '120.00',
            'stock': 15
        }
        response = self.client.put(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['name'], 'Updated Product 1')

    def test_seller_can_view_orders(self):
        """Test that seller can view orders containing their products"""
        self.authenticate_as_seller()
        url = reverse('seller-orders')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_seller_can_view_earnings(self):
        """Test that seller can view earnings"""
        self.authenticate_as_seller()
        url = reverse('seller-earnings')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('total_earnings', response.data)
        self.assertIn('total_sales', response.data)
        self.assertIn('total_commission', response.data)

    def test_seller_can_view_analytics(self):
        """Test that seller can view sales analytics"""
        self.authenticate_as_seller()
        url = reverse('seller-analytics')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('total_sales', response.data)
        self.assertIn('commission_amount', response.data)
        self.assertIn('net_earnings', response.data)

    def test_seller_can_view_product_performance(self):
        """Test that seller can view product performance metrics"""
        self.authenticate_as_seller()
        url = reverse('seller-product-performance')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)  # Two products

    def test_buyer_cannot_access_seller_dashboard(self):
        """Test that buyers cannot access seller dashboard endpoints"""
        # Authenticate as buyer
        token = self.get_token_for_user(self.buyer)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

        urls = [
            reverse('seller-products'),
            reverse('seller-orders'),
            reverse('seller-earnings'),
            reverse('seller-analytics'),
            reverse('seller-product-performance')
        ]

        for url in urls:
            response = self.client.get(url)
            self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)