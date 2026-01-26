from django.urls import path
from . import views

urlpatterns = [
    path('dashboard-stats/', views.dashboard_stats, name='dashboard-stats'),
    path('sales-report/', views.sales_report, name='sales-report'),
    # Recommendation endpoints
    path('recommendations/', views.get_recommendations, name='get-recommendations'),
    path('track-interaction/', views.track_interaction, name='track-interaction'),
    path('compute-similarities/', views.compute_product_similarities, name='compute-similarities'),
]
