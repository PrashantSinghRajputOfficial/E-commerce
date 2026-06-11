from rest_framework import generics
from rest_framework.permissions import AllowAny
from apps.products.permissions import IsAdminOrReadOnly
from .models import Category
from .serializers import CategorySerializer


class CategoryListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/categories/ — public
    POST /api/categories/ — admin only
    """
    queryset = Category.objects.all().order_by('name')
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]


class CategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET    /api/categories/{id}/ — public
    PUT    /api/categories/{id}/ — admin only
    PATCH  /api/categories/{id}/ — admin only
    DELETE /api/categories/{id}/ — admin only
    """
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAdminOrReadOnly]
