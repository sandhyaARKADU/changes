from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django.contrib.auth.models import User
from django.utils import timezone
from datetime import timedelta
from .models import PasswordResetToken
from .email_service import send_password_reset_email
import uuid

@api_view(['POST'])
@permission_classes([AllowAny])
def request_password_reset(request):
    """Request password reset email"""
    email = request.data.get('email')
    
    if not email:
        return Response({'error': 'Email is required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        # Don't reveal if user exists or not
        return Response({'message': 'If this email exists, a reset link has been sent'})
    
    # Invalidate old tokens
    PasswordResetToken.objects.filter(user=user, is_used=False).update(is_used=True)
    
    # Create new token
    reset_token = PasswordResetToken.objects.create(
        user=user,
        token=uuid.uuid4().hex,
        expires_at=timezone.now() + timedelta(hours=24)
    )
    
    # Send email
    send_password_reset_email(user, reset_token)
    
    return Response({'message': 'If this email exists, a reset link has been sent'})

@api_view(['POST'])
@permission_classes([AllowAny])
def reset_password(request):
    """Reset password with token"""
    token = request.data.get('token')
    new_password = request.data.get('new_password')
    
    if not token or not new_password:
        return Response({'error': 'Token and new password are required'}, 
                       status=status.HTTP_400_BAD_REQUEST)
    
    try:
        reset_token = PasswordResetToken.objects.get(token=token)
    except PasswordResetToken.DoesNotExist:
        return Response({'error': 'Invalid or expired token'}, 
                       status=status.HTTP_400_BAD_REQUEST)
    
    if not reset_token.is_valid:
        return Response({'error': 'Invalid or expired token'}, 
                       status=status.HTTP_400_BAD_REQUEST)
    
    # Reset password
    user = reset_token.user
    user.set_password(new_password)
    user.save()
    
    # Mark token as used
    reset_token.is_used = True
    reset_token.save()
    
    return Response({'message': 'Password reset successfully'})

@api_view(['GET'])
@permission_classes([AllowAny])
def verify_reset_token(request, token):
    """Verify if reset token is valid"""
    try:
        reset_token = PasswordResetToken.objects.get(token=token)
        if reset_token.is_valid:
            return Response({'valid': True})
        else:
            return Response({'valid': False, 'error': 'Token expired'})
    except PasswordResetToken.DoesNotExist:
        return Response({'valid': False, 'error': 'Invalid token'})
