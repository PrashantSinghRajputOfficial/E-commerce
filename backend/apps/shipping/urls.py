from django.urls import path
from .views import ShippingMethodListView, ShippingMethodDetailView, ShippingCostView

urlpatterns = [
    path('', ShippingMethodListView.as_view(), name='shipping-list'),
    path('<int:pk>/', ShippingMethodDetailView.as_view(), name='shipping-detail'),
    path('calculate/', ShippingCostView.as_view(), name='shipping-calculate'),
]
