from django.urls import path
from .views import CouponListCreateView, CouponDetailView, ApplyCouponView

urlpatterns = [
    path('', CouponListCreateView.as_view(), name='coupon-list'),
    path('apply/', ApplyCouponView.as_view(), name='coupon-apply'),
    path('<int:pk>/', CouponDetailView.as_view(), name='coupon-detail'),
]
