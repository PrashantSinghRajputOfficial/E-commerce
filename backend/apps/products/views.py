from rest_framework import generics, filters
from rest_framework.permissions import AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from .models import Product
from .serializers import ProductSerializer
from .permissions import IsAdminOrReadOnly


class ProductListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/products/        — public, supports filtering & pagination
    POST /api/products/        — admin only
    
    Filter params:
      ?category=<id>
      ?category__slug=<slug>
      ?category__name=<name>
      ?is_featured=true
      ?in_stock=true
      ?search=<name>
      ?ordering=price / -price / created_at
    """
    serializer_class = ProductSerializer
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = {
        'category': ['exact'],
        'category__slug': ['exact'],
        'category__name': ['exact'],
        'is_featured': ['exact'],
        'display_section': ['exact'],
    }
    search_fields = ['name', 'description']
    ordering_fields = ['price', 'created_at', 'name', 'stock', 'category__name', 'display_section']
    ordering = ['-created_at']

    def get_queryset(self):
        qs = Product.objects.select_related('category').all()

        # ?in_stock=true  →  only products with stock > 0
        in_stock = self.request.query_params.get('in_stock')
        if in_stock and in_stock.lower() == 'true':
            qs = qs.filter(stock__gt=0)

        return qs


class ProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET    /api/products/<id>/  — public
    PUT    /api/products/<id>/  — admin only
    PATCH  /api/products/<id>/  — admin only
    DELETE /api/products/<id>/  — admin only
    """
    queryset = Product.objects.select_related('category').all()
    serializer_class = ProductSerializer
    permission_classes = [IsAdminOrReadOnly]
