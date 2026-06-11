from django.urls import path
from .views import OrderListCreateView, OrderDetailView, RecentOrdersView, ReturnListCreateView, ReturnDetailView

urlpatterns = [
    path('', OrderListCreateView.as_view(), name='order-list'),
    path('recent/', RecentOrdersView.as_view(), name='order-recent'),
    path('<int:pk>/', OrderDetailView.as_view(), name='order-detail'),
    path('returns/', ReturnListCreateView.as_view(), name='return-list'),
    path('returns/<int:pk>/', ReturnDetailView.as_view(), name='return-detail'),
]
