from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from django.db.models import Count, Sum, Avg, F, Q
from django.utils import timezone
from datetime import timedelta
from orders.models import Order, OrderItem
from products.models import Product
from django.contrib.auth.models import User
from .models import SalesAnalytics, ProductView, UserInteraction, ProductSimilarity
from .serializers import RecommendationsResponseSerializer
from products.serializers import ProductSerializer
import random
import math

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard_stats(request):
    """Get dashboard statistics"""
    # Date ranges
    today = timezone.now().date()
    last_30_days = today - timedelta(days=30)
    last_7_days = today - timedelta(days=7)
    
    # Basic counts
    total_orders = Order.objects.count()
    total_products = Product.objects.count()
    total_users = User.objects.count()
    
    # Revenue stats
    total_revenue = Order.objects.exclude(status='cancelled').aggregate(
        total=Sum('total_price')
    )['total'] or 0
    
    # Recent orders
    recent_orders = Order.objects.filter(created_at__gte=last_7_days).count()
    recent_revenue = Order.objects.filter(
        created_at__gte=last_7_days
    ).exclude(status='cancelled').aggregate(
        total=Sum('total_price')
    )['total'] or 0
    
    # Average order value
    avg_order_value = Order.objects.exclude(status='cancelled').aggregate(
        avg=Avg('total_price')
    )['avg'] or 0
    
    # Top selling products
    top_products = Product.objects.annotate(
        total_sold=Count('orderitem')
    ).order_by('-total_sold')[:5]
    
    # Order status breakdown
    order_status = Order.objects.values('status').annotate(
        count=Count('id')
    ).order_by('-count')
    
    # Monthly revenue
    monthly_revenue = []
    for i in range(12):
        month_start = today.replace(day=1) - timedelta(days=30*i)
        month_end = (month_start + timedelta(days=32)).replace(day=1)
        revenue = Order.objects.filter(
            created_at__gte=month_start,
            created_at__lt=month_end
        ).exclude(status='cancelled').aggregate(
            total=Sum('total_price')
        )['total'] or 0
        monthly_revenue.append({
            'month': month_start.strftime('%b %Y'),
            'revenue': float(revenue)
        })
    
    return Response({
        'total_orders': total_orders,
        'total_products': total_products,
        'total_users': total_users,
        'total_revenue': float(total_revenue),
        'recent_orders': recent_orders,
        'recent_revenue': float(recent_revenue),
        'avg_order_value': float(avg_order_value),
        'top_products': [{
            'id': p.id,
            'name': p.name,
            'total_sold': p.total_sold
        } for p in top_products],
        'order_status': list(order_status),
        'monthly_revenue': list(reversed(monthly_revenue))
    })

@api_view(['GET'])
@permission_classes([IsAdminUser])
def sales_report(request):
    """Get detailed sales report"""
    start_date = request.query_params.get('start_date')
    end_date = request.query_params.get('end_date')
    
    orders = Order.objects.exclude(status='cancelled')
    
    if start_date:
        orders = orders.filter(created_at__gte=start_date)
    if end_date:
        orders = orders.filter(created_at__lte=end_date)
    
    # Daily sales
    daily_sales = orders.extra(
        select={'day': 'date(created_at)'}
    ).values('day').annotate(
        total_orders=Count('id'),
        total_revenue=Sum('total_price')
    ).order_by('-day')
    
    return Response({
        'daily_sales': list(daily_sales)
    })

# Recommendation System Views

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_recommendations(request):
    """Get personalized product recommendations for the authenticated user"""
    user = request.user
    limit = int(request.query_params.get('limit', 10))
    algorithm = request.query_params.get('algorithm', 'hybrid')

    recommendations = []

    if algorithm == 'collaborative':
        recommendations = get_collaborative_recommendations(user, limit)
    elif algorithm == 'content':
        recommendations = get_content_based_recommendations(user, limit)
    elif algorithm == 'popular':
        recommendations = get_popular_recommendations(limit)
    else:  # hybrid
        recommendations = get_hybrid_recommendations(user, limit)

    serializer = RecommendationsResponseSerializer({
        'recommendations': recommendations,
        'total_count': len(recommendations),
        'algorithm': algorithm
    })

    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def track_interaction(request):
    """Track user interaction for recommendation engine"""
    user = request.user
    product_id = request.data.get('product_id')
    interaction_type = request.data.get('interaction_type')
    weight = request.data.get('weight', 1.0)
    metadata = request.data.get('metadata', {})

    if not product_id or not interaction_type:
        return Response({'error': 'product_id and interaction_type are required'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        product = Product.objects.get(id=product_id)
    except Product.DoesNotExist:
        return Response({'error': 'Product not found'}, status=status.HTTP_404_NOT_FOUND)

    # Create interaction record
    interaction = UserInteraction.objects.create(
        user=user,
        product=product,
        interaction_type=interaction_type,
        weight=weight,
        metadata=metadata
    )

    # Also create ProductView for backward compatibility
    if interaction_type == 'view':
        ProductView.objects.create(
            product=product,
            user=user,
            session_key=request.session.session_key or '',
            ip_address=request.META.get('REMOTE_ADDR'),
            user_agent=request.META.get('HTTP_USER_AGENT'),
            referrer=request.META.get('HTTP_REFERER')
        )

    return Response({'success': True, 'interaction_id': interaction.id})

def get_collaborative_recommendations(user, limit=10):
    """Collaborative filtering based recommendations"""
    # Find users with similar behavior
    user_interactions = UserInteraction.objects.filter(user=user).values_list('product_id', flat=True)

    # Find other users who interacted with similar products
    similar_users = UserInteraction.objects.filter(
        product_id__in=user_interactions
    ).exclude(user=user).values('user').annotate(
        similarity=Count('product_id')
    ).order_by('-similarity')[:50]

    similar_user_ids = [u['user'] for u in similar_users]

    # Get products that similar users interacted with but user hasn't
    recommended_products = UserInteraction.objects.filter(
        user_id__in=similar_user_ids
    ).exclude(product_id__in=user_interactions).values(
        'product'
    ).annotate(
        score=Sum('weight')
    ).order_by('-score')[:limit]

    recommendations = []
    for rec in recommended_products:
        try:
            product = Product.objects.get(id=rec['product'])
            recommendations.append({
                'product': ProductSerializer(product).data,
                'score': rec['score'],
                'reason': 'Users with similar interests also viewed'
            })
        except Product.DoesNotExist:
            continue

    return recommendations

def get_content_based_recommendations(user, limit=10):
    """Content-based recommendations using product similarities"""
    # Get user's recently viewed/interacted products
    user_products = UserInteraction.objects.filter(
        user=user,
        interaction_type__in=['view', 'cart', 'purchase']
    ).values_list('product_id', flat=True).distinct()[:5]

    recommendations = []

    # Find similar products for each user product
    for product_id in user_products:
        similar_products = ProductSimilarity.objects.filter(
            product_id=product_id
        ).order_by('-similarity_score')[:5]

        for sim in similar_products:
            if sim.similar_product.id not in user_products:
                recommendations.append({
                    'product': ProductSerializer(sim.similar_product).data,
                    'score': sim.similarity_score,
                    'reason': f'Similar to {sim.product.name}'
                })

    # Remove duplicates and sort by score
    seen_products = set()
    unique_recommendations = []
    for rec in sorted(recommendations, key=lambda x: x['score'], reverse=True):
        product_id = rec['product']['id']
        if product_id not in seen_products:
            seen_products.add(product_id)
            unique_recommendations.append(rec)
            if len(unique_recommendations) >= limit:
                break

    return unique_recommendations

def get_popular_recommendations(limit=10):
    """Popular products recommendations"""
    # Get most viewed/purchased products
    popular_products = Product.objects.annotate(
        view_count=Count('views'),
        purchase_count=Count('orderitem')
    ).order_by('-view_count', '-purchase_count')[:limit]

    recommendations = []
    for product in popular_products:
        score = product.view_count * 0.3 + product.purchase_count * 0.7
        recommendations.append({
            'product': ProductSerializer(product).data,
            'score': score,
            'reason': 'Popular product'
        })

    return recommendations

def get_hybrid_recommendations(user, limit=10):
    """Hybrid recommendation combining multiple algorithms"""
    collaborative = get_collaborative_recommendations(user, limit//2)
    content_based = get_content_based_recommendations(user, limit//2)
    popular = get_popular_recommendations(limit//2)

    # Combine and deduplicate
    all_recommendations = collaborative + content_based + popular

    seen_products = set()
    unique_recommendations = []
    for rec in sorted(all_recommendations, key=lambda x: x['score'], reverse=True):
        product_id = rec['product']['id']
        if product_id not in seen_products:
            seen_products.add(product_id)
            unique_recommendations.append(rec)
            if len(unique_recommendations) >= limit:
                break

    return unique_recommendations

@api_view(['POST'])
@permission_classes([IsAdminUser])
def compute_product_similarities(request):
    """Compute and store product similarities (admin only)"""
    # Simple content-based similarity based on category and name keywords
    products = Product.objects.all()
    similarities_created = 0

    for product in products:
        # Find similar products by category
        similar_by_category = Product.objects.filter(
            category=product.category
        ).exclude(id=product.id)[:10]

        for similar_product in similar_by_category:
            # Calculate similarity score based on name overlap and other factors
            name_words = set(product.name.lower().split())
            similar_name_words = set(similar_product.name.lower().split())
            name_similarity = len(name_words.intersection(similar_name_words)) / max(len(name_words), len(similar_name_words)) if name_words and similar_name_words else 0

            # Price similarity (inverse of price difference)
            price_diff = abs(product.price - similar_product.price)
            max_price = max(product.price, similar_product.price)
            price_similarity = 1 - (price_diff / max_price) if max_price > 0 else 0

            # Combined similarity score
            similarity_score = (name_similarity * 0.6) + (price_similarity * 0.4)

            if similarity_score > 0.1:  # Only store meaningful similarities
                ProductSimilarity.objects.update_or_create(
                    product=product,
                    similar_product=similar_product,
                    similarity_type='content',
                    defaults={'similarity_score': similarity_score}
                )
                similarities_created += 1

    return Response({
        'message': f'Created {similarities_created} product similarities',
        'total_products': products.count()
    })
