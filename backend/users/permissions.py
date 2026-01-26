from rest_framework import permissions
from rest_framework.exceptions import PermissionDenied


class IsAdmin(permissions.BasePermission):
    """Permission class for admin users"""

    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            hasattr(request.user, 'profile') and
            request.user.profile.role and
            request.user.profile.role.name == 'admin'
        )


class IsSeller(permissions.BasePermission):
    """Permission class for seller users"""

    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            hasattr(request.user, 'profile') and
            request.user.profile.role and
            request.user.profile.role.name == 'seller'
        )


class IsBuyer(permissions.BasePermission):
    """Permission class for buyer users"""

    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            hasattr(request.user, 'profile') and
            request.user.profile.role and
            request.user.profile.role.name == 'buyer'
        )


class IsDeliveryPartner(permissions.BasePermission):
    """Permission class for delivery partner users"""

    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            hasattr(request.user, 'profile') and
            request.user.profile.role and
            request.user.profile.role.name == 'delivery'
        )


class IsSellerOrAdmin(permissions.BasePermission):
    """Permission class for seller or admin users"""

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False

        if not (hasattr(request.user, 'profile') and request.user.profile.role):
            return False

        role_name = request.user.profile.role.name
        return role_name in ['seller', 'admin']


class IsBuyerOrAdmin(permissions.BasePermission):
    """Permission class for buyer or admin users"""

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False

        if not (hasattr(request.user, 'profile') and request.user.profile.role):
            return False

        role_name = request.user.profile.role.name
        return role_name in ['buyer', 'admin']


class IsDeliveryPartnerOrAdmin(permissions.BasePermission):
    """Permission class for delivery partner or admin users"""

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False

        if not (hasattr(request.user, 'profile') and request.user.profile.role):
            return False

        role_name = request.user.profile.role.name
        return role_name in ['delivery', 'admin']


class IsOwnerOrAdmin(permissions.BasePermission):
    """
    Custom permission to only allow owners of an object or admins to access it.
    Assumes the model has a 'user' field or similar owner field.
    """

    def has_object_permission(self, request, view, obj):
        # Allow admin full access
        if (hasattr(request.user, 'profile') and
            request.user.profile.role and
            request.user.profile.role.name == 'admin'):
            return True

        # Check if user owns the object
        if hasattr(obj, 'user'):
            return obj.user == request.user
        elif hasattr(obj, 'seller'):
            return obj.seller == request.user

        return False


class IsProductSellerOrAdmin(permissions.BasePermission):
    """Permission to allow only product sellers or admins to manage products"""

    def has_object_permission(self, request, view, obj):
        # Allow admin full access
        if (hasattr(request.user, 'profile') and
            request.user.profile.role and
            request.user.profile.role.name == 'admin'):
            return True

        # For products, check if user is the seller
        if hasattr(obj, 'seller'):
            return obj.seller == request.user

        return False


class IsOrderBuyerOrAdmin(permissions.BasePermission):
    """Permission to allow only order buyers or admins to access orders"""

    def has_object_permission(self, request, view, obj):
        # Allow admin full access
        if (hasattr(request.user, 'profile') and
            request.user.profile.role and
            request.user.profile.role.name == 'admin'):
            return True

        # For orders, check if user is the buyer
        if hasattr(obj, 'user'):
            return obj.user == request.user

        return False


class IsAssignedDeliveryPartnerOrAdmin(permissions.BasePermission):
    """Permission to allow only assigned delivery partners or admins to update orders"""

    def has_object_permission(self, request, view, obj):
        # Allow admin full access
        if (hasattr(request.user, 'profile') and
            request.user.profile.role and
            request.user.profile.role.name == 'admin'):
            return True

        # For orders, check if user is the assigned delivery partner
        if hasattr(obj, 'delivery_partner') and obj.delivery_partner:
            return obj.delivery_partner == request.user

        return False


class IsCartOwnerOrAdmin(permissions.BasePermission):
    """Permission to allow only cart owners or admins to access cart"""

    def has_object_permission(self, request, view, obj):
        # Allow admin full access
        if (hasattr(request.user, 'profile') and
            request.user.profile.role and
            request.user.profile.role.name == 'admin'):
            return True

        # For cart, check if user owns the cart
        if hasattr(obj, 'user'):
            return obj.user == request.user

        return False