from django.urls import path
from .views import ProductImageUploadView, ProfileImageUploadView

urlpatterns = [
    path('product-image/', ProductImageUploadView.as_view(), name='upload-product-image'),
    path('profile-image/', ProfileImageUploadView.as_view(), name='upload-profile-image'),
]
