from django.core.mail import send_mail, EmailMultiAlternatives
from django.template.loader import render_to_string
from django.conf import settings
from django.utils.html import strip_tags

def send_welcome_email(user):
    """Send welcome email to new user"""
    subject = 'Welcome to Our E-Commerce Platform!'
    html_message = f"""
    <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #4CAF50;">Welcome {user.first_name or user.username}!</h1>
                <p>Thank you for registering on our platform.</p>
                <p>You can now start shopping and explore our wide range of products.</p>
                <div style="margin: 30px 0;">
                    <a href="http://localhost:3000/products" style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Start Shopping</a>
                </div>
                <p>If you have any questions, feel free to contact our support team.</p>
                <p style="margin-top: 30px; color: #666; font-size: 12px;">
                    This is an automated email, please do not reply.
                </p>
            </div>
        </body>
    </html>
    """
    plain_message = strip_tags(html_message)
    
    send_mail(
        subject,
        plain_message,
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
        html_message=html_message,
        fail_silently=True,
    )

def send_order_confirmation_email(order, user):
    """Send order confirmation email"""
    subject = f'Order Confirmation #{order.id}'
    html_message = f"""
    <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #4CAF50;">Order Confirmed!</h1>
                <p>Hi {user.first_name or user.username},</p>
                <p>Your order has been confirmed and is being processed.</p>
                
                <div style="background-color: #f5f5f5; padding: 20px; margin: 20px 0; border-radius: 8px;">
                    <h2 style="margin-top: 0;">Order Details</h2>
                    <p><strong>Order ID:</strong> #{order.id}</p>
                    <p><strong>Order Date:</strong> {order.created_at.strftime('%B %d, %Y')}</p>
                    <p><strong>Total Amount:</strong> ₹{order.total_price}</p>
                    <p><strong>Status:</strong> {order.get_status_display()}</p>
                    {f'<p><strong>Tracking Number:</strong> {order.tracking_number}</p>' if order.tracking_number else ''}
                </div>
                
                <h3>Order Items:</h3>
                <table style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr style="background-color: #f0f0f0;">
                            <th style="padding: 10px; text-align: left;">Product</th>
                            <th style="padding: 10px; text-align: center;">Quantity</th>
                            <th style="padding: 10px; text-align: right;">Price</th>
                        </tr>
                    </thead>
                    <tbody>
                        {''.join([f'''
                        <tr style="border-bottom: 1px solid #ddd;">
                            <td style="padding: 10px;">{item.product.name}</td>
                            <td style="padding: 10px; text-align: center;">{item.quantity}</td>
                            <td style="padding: 10px; text-align: right;">₹{item.price}</td>
                        </tr>
                        ''' for item in order.items.all()])}
                    </tbody>
                </table>
                
                <div style="margin: 30px 0;">
                    <a href="http://localhost:3000/orders/{order.id}" style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Track Order</a>
                </div>
                
                <p style="margin-top: 30px; color: #666; font-size: 12px;">
                    This is an automated email, please do not reply.
                </p>
            </div>
        </body>
    </html>
    """
    plain_message = strip_tags(html_message)
    
    send_mail(
        subject,
        plain_message,
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
        html_message=html_message,
        fail_silently=True,
    )

def send_order_status_update_email(order, user):
    """Send order status update email"""
    subject = f'Order #{order.id} Status Updated: {order.get_status_display()}'
    html_message = f"""
    <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #4CAF50;">Order Status Updated</h1>
                <p>Hi {user.first_name or user.username},</p>
                <p>Your order status has been updated.</p>
                
                <div style="background-color: #f5f5f5; padding: 20px; margin: 20px 0; border-radius: 8px;">
                    <h2 style="margin-top: 0;">Order Details</h2>
                    <p><strong>Order ID:</strong> #{order.id}</p>
                    <p><strong>New Status:</strong> <span style="color: #4CAF50; font-weight: bold;">{order.get_status_display()}</span></p>
                    {f'<p><strong>Tracking Number:</strong> {order.tracking_number}</p>' if order.tracking_number else ''}
                </div>
                
                <div style="margin: 30px 0;">
                    <a href="http://localhost:3000/orders/{order.id}" style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">View Order Details</a>
                </div>
                
                <p style="margin-top: 30px; color: #666; font-size: 12px;">
                    This is an automated email, please do not reply.
                </p>
            </div>
        </body>
    </html>
    """
    plain_message = strip_tags(html_message)
    
    send_mail(
        subject,
        plain_message,
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
        html_message=html_message,
        fail_silently=True,
    )

def send_password_reset_email(user, reset_token):
    """Send password reset email"""
    reset_link = f"http://localhost:3000/reset-password/{reset_token.token}"
    subject = 'Password Reset Request'
    html_message = f"""
    <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                <h1 style="color: #4CAF50;">Password Reset Request</h1>
                <p>Hi {user.first_name or user.username},</p>
                <p>We received a request to reset your password. Click the button below to reset it:</p>
                
                <div style="margin: 30px 0;">
                    <a href="{reset_link}" style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">Reset Password</a>
                </div>
                
                <p>If you didn't request this, please ignore this email.</p>
                <p>This link will expire in 24 hours.</p>
                
                <p style="margin-top: 30px; color: #666; font-size: 12px;">
                    This is an automated email, please do not reply.
                </p>
            </div>
        </body>
    </html>
    """
    plain_message = strip_tags(html_message)
    
    send_mail(
        subject,
        plain_message,
        settings.DEFAULT_FROM_EMAIL,
        [user.email],
        html_message=html_message,
        fail_silently=True,
    )
