from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import UserViewSet, SellerViewSet
from .password_reset_views import request_password_reset, reset_password, verify_reset_token

router = DefaultRouter()
router.register(r'', UserViewSet, basename='user')
router.register(r'seller', SellerViewSet, basename='seller')

urlpatterns = [
    path('', include(router.urls)),
    path('request-password-reset/', request_password_reset, name='request-password-reset'),
    path('reset-password/', reset_password, name='reset-password'),
    path('verify-reset-token/<str:token>/', verify_reset_token, name='verify-reset-token'),
]