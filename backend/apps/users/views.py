from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework import status, serializers as drf_serializers, generics, filters
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import extend_schema, OpenApiResponse, inline_serializer
from .models import User
from .serializers import (
    RegisterSerializer, LoginSerializer, ProfileSerializer,
    CustomerSerializer, AdminStaffSerializer,
)
from apps.products.permissions import IsAdminOrReadOnly


# ── Inline schemas for Swagger docs ──────────────────────────────────────────

class LoginRequestSerializer(drf_serializers.Serializer):
    username = drf_serializers.CharField(help_text="Username or email address")
    password = drf_serializers.CharField(help_text="Password")


class LoginResponseSerializer(drf_serializers.Serializer):
    access  = drf_serializers.CharField(help_text="JWT access token")
    refresh = drf_serializers.CharField(help_text="JWT refresh token")
    user    = inline_serializer(name="UserInfo", fields={
        "id":       drf_serializers.IntegerField(),
        "username": drf_serializers.CharField(),
        "name":     drf_serializers.CharField(),
        "email":    drf_serializers.EmailField(),
        "role":     drf_serializers.CharField(),
    })


# ── Views ─────────────────────────────────────────────────────────────────────

@extend_schema(
    summary="Register a new user",
    request=RegisterSerializer,
    responses={201: OpenApiResponse(description="User registered successfully")},
    tags=["Auth"],
)
@api_view(['POST'])
def register_user(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "User registered successfully"}, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@extend_schema(
    summary="Login — get JWT tokens",
    request=LoginRequestSerializer,
    responses={
        200: LoginResponseSerializer,
        400: OpenApiResponse(description="Invalid credentials"),
    },
    tags=["Auth"],
)
@api_view(['POST'])
def login_user(request):
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        return Response(serializer.validated_data, status=status.HTTP_200_OK)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@extend_schema(
    summary="Get or update current user profile",
    responses={200: ProfileSerializer},
    tags=["Auth"],
)
@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def current_user(request):
    user = request.user
    is_admin = user.is_staff or user.is_superuser or user.role == 'admin'

    if request.method == 'GET':
        return Response({
            "id":                    user.id,
            "username":              user.username,
            "name":                  f"{user.first_name} {user.last_name}".strip() or user.username,
            "email":                 user.email,
            "phone":                 user.phone or '',
            "role":                  'admin' if is_admin else user.role,
            "avatar":                user.avatar or '',
            "is_blocked":            user.is_blocked,
            "block_reason":          user.block_reason or '',
            "notification_settings": user.notification_settings or {},
        })

    serializer = ProfileSerializer(user, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        updated = serializer.instance
        return Response({
            "id":                    updated.id,
            "username":              updated.username,
            "name":                  f"{updated.first_name} {updated.last_name}".strip() or updated.username,
            "email":                 updated.email,
            "phone":                 updated.phone or '',
            "role":                  'admin' if is_admin else updated.role,
            "avatar":                updated.avatar or '',
            "is_blocked":            updated.is_blocked,
            "block_reason":          updated.block_reason or '',
            "notification_settings": updated.notification_settings or {},
        })
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class IsAdminUser(IsAuthenticated):
    def has_permission(self, request, view):
        return (
            super().has_permission(request, view)
            and (
                request.user.is_superuser 
                or request.user.is_staff 
                or getattr(request.user, 'role', '') == 'admin'
            )
        )


class CustomerListView(generics.ListAPIView):
    """GET /api/users/ — admin: list all customers with order count."""
    serializer_class = CustomerSerializer
    permission_classes = [IsAdminUser]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['is_active', 'role']
    search_fields = ['username', 'email', 'first_name', 'last_name', 'phone']
    ordering_fields = ['date_joined', 'username']
    ordering = ['-date_joined']

    def get_queryset(self):
        return User.objects.prefetch_related('orders').filter(role='customer')


class CustomerDetailView(generics.RetrieveUpdateAPIView):
    """
    GET   /api/users/{id}/  — admin: customer detail + purchase history
    PATCH /api/users/{id}/  — admin: update customer (e.g. deactivate)
    """
    serializer_class = CustomerSerializer
    permission_classes = [IsAdminUser]
    queryset = User.objects.prefetch_related('orders__items').all()

    def retrieve(self, request, *args, **kwargs):
        user = self.get_object()
        data = CustomerSerializer(user).data
        # Attach purchase history inline
        from apps.orders.serializers import OrderSerializer
        data['orders'] = OrderSerializer(
            user.orders.prefetch_related('items').all(), many=True
        ).data
        return Response(data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def block_user(request, pk):
    """POST /api/users/{id}/block/ — Admin: block or unblock a customer."""
    if not (request.user.is_staff or getattr(request.user, 'role', '') == 'admin'):
        return Response({'error': 'Admin only'}, status=status.HTTP_403_FORBIDDEN)

    try:
        target = User.objects.get(pk=pk)
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

    action = request.data.get('action')  # 'block' or 'unblock'
    reason = request.data.get('reason', '')

    if action == 'block':
        target.is_blocked = True
        target.block_reason = reason
        target.is_active = False
        target.save()
        return Response({'status': 'blocked', 'reason': reason})
    elif action == 'unblock':
        target.is_blocked = False
        target.block_reason = ''
        target.is_active = True
        target.save()
        return Response({'status': 'unblocked'})
    else:
        return Response({'error': 'action must be block or unblock'}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
def forgot_password_request(request):
    """
    POST /api/users/forgot-password/
    Body: { identifier: "email or username" }
    Returns: { channels: ["email", "phone"] } — which channels are available
    Dummy: always returns success.
    """
    identifier = request.data.get('identifier', '').strip()
    if not identifier:
        return Response({'error': 'identifier required'}, status=status.HTTP_400_BAD_REQUEST)

    # Try to find user
    try:
        if '@' in identifier:
            user = User.objects.get(email=identifier)
        else:
            user = User.objects.get(username=identifier)
    except User.DoesNotExist:
        # Don't reveal whether user exists — return success anyway
        return Response({'channels': []})

    channels = ['email']
    if user.phone:
        channels.append('phone')

    return Response({'channels': channels, 'email': user.email, 'phone': user.phone or ''})


@api_view(['POST'])
def forgot_password_reset(request):
    """
    POST /api/users/forgot-password/reset/
    Body: { identifier, new_password }
    Dummy: always succeeds if user found.
    """
    identifier = request.data.get('identifier', '').strip()
    new_password = request.data.get('new_password', '').strip()

    if not identifier or not new_password:
        return Response({'error': 'identifier and new_password required'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        if '@' in identifier:
            user = User.objects.get(email=identifier)
        else:
            user = User.objects.get(username=identifier)
    except User.DoesNotExist:
        return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

    user.set_password(new_password)
    # Re-activate if was blocked/inactive
    user.is_active = True
    user.save()
    return Response({'message': 'Password reset successful'})


class AdminStaffListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/admins/ — list all admin/staff accounts (excluding superusers)
    POST /api/admins/ — create a new admin staff account
    """
    serializer_class = AdminStaffSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        # Exclude superusers from the list
        return (User.objects.filter(role='admin', is_superuser=False) | 
                User.objects.filter(is_staff=True, is_superuser=False))


class AdminStaffDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET / PATCH / DELETE /api/admins/{id}/ (excluding superusers)"""
    serializer_class = AdminStaffSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        # Exclude superusers from the list
        return (User.objects.filter(role='admin', is_superuser=False) | 
                User.objects.filter(is_staff=True, is_superuser=False))
