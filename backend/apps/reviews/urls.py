from django.urls import path
from .views import ReviewListCreateView, ReviewDetailView, MyReviewsView

urlpatterns = [
    path('', ReviewListCreateView.as_view(), name='review-list'),
    path('my/', MyReviewsView.as_view(), name='my-reviews'),
    path('<int:pk>/', ReviewDetailView.as_view(), name='review-detail'),
]
