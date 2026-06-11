from django.urls import path

from .views import (
    register_user,
    login_user,
    current_user,
    block_user,
    forgot_password_request,
    forgot_password_reset,
    CustomerListView,
    CustomerDetailView,
    AdminStaffListCreateView,
    AdminStaffDetailView,
)

urlpatterns = [
    path('register/', register_user),
    path('login/', login_user),
    path('me/', current_user),
    path('forgot-password/', forgot_password_request),
    path('forgot-password/reset/', forgot_password_reset),

    # Admin: customer management
    path('', CustomerListView.as_view(), name='customer-list'),
    path('<int:pk>/', CustomerDetailView.as_view(), name='customer-detail'),
    path('<int:pk>/block/', block_user, name='customer-block'),

    # Admin: staff management
    path('admins/', AdminStaffListCreateView.as_view(), name='admin-list'),
    path('admins/<int:pk>/', AdminStaffDetailView.as_view(), name='admin-detail'),
]