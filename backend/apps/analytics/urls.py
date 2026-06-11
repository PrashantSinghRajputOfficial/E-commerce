from django.urls import path
from .views import (
    DashboardKPIView, MonthlyRevenueView, CategorySalesView,
    TrackVisitorView, VisitorAnalyticsView,
)

urlpatterns = [
    path('kpis/', DashboardKPIView.as_view(), name='analytics-kpis'),
    path('revenue/', MonthlyRevenueView.as_view(), name='analytics-revenue'),
    path('categories/', CategorySalesView.as_view(), name='analytics-categories'),
    path('track/', TrackVisitorView.as_view(), name='analytics-track'),
    path('visitors/', VisitorAnalyticsView.as_view(), name='analytics-visitors'),
]
