from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView, SpectacularRedocView

urlpatterns = [
    path('secure-panel-9922/', admin.site.urls),

    # Swagger / OpenAPI
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('swagger/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),

    # Auth & Users
    path('api/users/', include('apps.users.urls')),
    path('api/users/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # Catalog
    path('api/categories/', include('apps.categories.urls')),
    path('api/products/', include('apps.products.urls')),

    # Shopping
    path('api/cart/', include('apps.cart.urls')),
    path('api/wishlist/', include('apps.wishlist.urls')),
    path('api/orders/', include('apps.orders.urls')),

    # Promotions
    path('api/coupons/', include('apps.coupons.urls')),

    # Logistics
    path('api/shipping/', include('apps.shipping.urls')),
    path('api/inventory/', include('apps.inventory.urls')),

    # Engagement
    path('api/reviews/', include('apps.reviews.urls')),
    path('api/notifications/', include('apps.notifications.urls')),

    # Analytics
    path('api/analytics/', include('apps.analytics.urls')),

    # Addresses
    path('api/addresses/', include('apps.addresses.urls')),

    # Uploads (Cloudinary)
    path('api/upload/', include('apps.uploads.urls')),
]
