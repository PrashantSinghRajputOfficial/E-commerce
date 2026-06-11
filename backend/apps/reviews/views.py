from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import OrderingFilter
from .models import Review
from .serializers import ReviewSerializer
from apps.products.permissions import IsAdminOrReadOnly


class ReviewListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/reviews/?product=<id>  — public, approved only
    POST /api/reviews/               — authenticated users
    """
    serializer_class = ReviewSerializer
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_fields = ['product', 'rating']
    ordering_fields = ['created_at', 'rating']
    ordering = ['-created_at']

    def get_permissions(self):
        if self.request.method == 'GET':
            return [AllowAny()]
        return [IsAuthenticated()]

    def get_queryset(self):
        if self.request.user.is_authenticated and (
            self.request.user.is_staff or getattr(self.request.user, 'role', '') == 'admin'
        ):
            return Review.objects.select_related('user', 'product').all()
        return Review.objects.filter(status='approved').select_related('user', 'product')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class MyReviewsView(generics.ListAPIView):
    """GET /api/reviews/my/ — returns only the logged-in user's own reviews (all statuses)."""
    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticated]
    ordering = ['-created_at']

    def get_queryset(self):
        return Review.objects.filter(user=self.request.user).select_related('user', 'product')


class ReviewDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Admin can update status (approve/reject)."""
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer
    permission_classes = [IsAdminOrReadOnly]
