from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter
from .models import InventoryLog, Warehouse
from .serializers import (
    InventoryLogSerializer, StockUpdateSerializer,
    LowStockProductSerializer, WarehouseSerializer,
)
from apps.products.models import Product
from apps.products.permissions import IsAdminOrReadOnly


class WarehouseListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/inventory/warehouses/ — admin: list all warehouses
    POST /api/inventory/warehouses/ — admin: create warehouse
    """
    queryset = Warehouse.objects.all().order_by('name')
    serializer_class = WarehouseSerializer
    permission_classes = [IsAdminOrReadOnly]


class WarehouseDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET / PATCH / DELETE /api/inventory/warehouses/{id}/"""
    queryset = Warehouse.objects.all()
    serializer_class = WarehouseSerializer
    permission_classes = [IsAdminOrReadOnly]


class InventoryLogListView(generics.ListAPIView):
    """GET /api/inventory/ — admin only."""
    queryset = InventoryLog.objects.select_related('product').all()
    serializer_class = InventoryLogSerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, SearchFilter]
    filterset_fields = ['action', 'product']
    search_fields = ['product__name']


class StockUpdateView(APIView):
    """POST /api/inventory/update/ — admin only."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not (request.user.is_staff or getattr(request.user, 'role', '') == 'admin'):
            return Response({'error': 'Admin only'}, status=status.HTTP_403_FORBIDDEN)

        serializer = StockUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        product = serializer.validated_data['product_id']
        action = serializer.validated_data['action']
        qty = serializer.validated_data['quantity']
        note = serializer.validated_data.get('note', '')

        product.stock = max(0, product.stock + qty)
        product.save(update_fields=['stock'])

        log = InventoryLog.objects.create(
            product=product,
            action=action,
            quantity_change=qty,
            stock_after=product.stock,
            note=note,
        )
        return Response(InventoryLogSerializer(log).data, status=status.HTTP_201_CREATED)


class LowStockView(generics.ListAPIView):
    """GET /api/inventory/low-stock/ — products with stock < 30."""
    permission_classes = [IsAdminOrReadOnly]
    serializer_class = LowStockProductSerializer

    def get_queryset(self):
        return Product.objects.filter(stock__lt=30).order_by('stock')
