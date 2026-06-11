from django.urls import path
from .views import (
    InventoryLogListView, StockUpdateView, LowStockView,
    WarehouseListCreateView, WarehouseDetailView,
)

urlpatterns = [
    path('', InventoryLogListView.as_view(), name='inventory-list'),
    path('update/', StockUpdateView.as_view(), name='inventory-update'),
    path('low-stock/', LowStockView.as_view(), name='inventory-low-stock'),
    path('warehouses/', WarehouseListCreateView.as_view(), name='warehouse-list'),
    path('warehouses/<int:pk>/', WarehouseDetailView.as_view(), name='warehouse-detail'),
]
