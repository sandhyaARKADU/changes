from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import OrderViewSet, OrderItemViewSet, WishlistViewSet
from .cart_views import CartViewSet
from .simple_views import get_cart, get_wishlist
from .simple_views import create_order, get_orders, create_order_from_cart
from .quick_views import create_simple_order
from .tracking_views import OrderTrackingViewSet, AddressViewSet
from .coupon_views import CouponViewSet, CouponUsageViewSet
from .delivery_views import DeliveryDashboardViewSet

router = DefaultRouter()
router.register(r'', OrderViewSet, basename='order')
router.register(r'items', OrderItemViewSet, basename='orderitem')
router.register(r'tracking', OrderTrackingViewSet, basename='tracking')
router.register(r'addresses', AddressViewSet, basename='address')
router.register(r'coupons', CouponViewSet, basename='coupon')
router.register(r'coupon-usage', CouponUsageViewSet, basename='coupon-usage')
router.register(r'delivery', DeliveryDashboardViewSet, basename='delivery')

urlpatterns = [
    path('cart/', get_cart, name='get-cart'),
    path('cart/add_item/', CartViewSet.as_view({'post': 'add_item'}), name='cart-add-item'),
    path('cart/update_item/', CartViewSet.as_view({'post': 'update_item'}), name='cart-update-item'),
    path('cart/remove_item/', CartViewSet.as_view({'post': 'remove_item'}), name='cart-remove-item'),
    path('cart/clear/', CartViewSet.as_view({'post': 'clear'}), name='cart-clear'),
    path('wishlist/', get_wishlist, name='get-wishlist'),
    path('wishlist/add_product/', WishlistViewSet.as_view({'post': 'add_product'}), name='wishlist-add'),
    path('wishlist/remove_product/', WishlistViewSet.as_view({'post': 'remove_product'}), name='wishlist-remove'),
    path('', include(router.urls)),
    path('create-order/', create_order, name='create-order'),
    path('my-orders/', get_orders, name='get-orders'),
    path('quick-order/', create_simple_order, name='quick-order'),
]