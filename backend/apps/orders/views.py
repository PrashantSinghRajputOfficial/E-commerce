from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from decimal import Decimal
from .models import Order, OrderItem
from .serializers import OrderSerializer, CreateOrderSerializer
from apps.products.permissions import IsAdminOrReadOnly
from apps.cart.models import Cart


class OrderListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/orders/  — admin sees all, user sees own
    POST /api/orders/  — create order from cart
    """
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['status', 'payment_method', 'is_paid']
    search_fields = ['user__email', 'full_name', 'id']
    ordering_fields = ['created_at', 'total']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return CreateOrderSerializer
        return OrderSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_staff or getattr(user, 'role', '') == 'admin':
            return Order.objects.prefetch_related('items', 'returns').all()
        return Order.objects.prefetch_related('items', 'returns').filter(user=user)

    def create(self, request, *args, **kwargs):
        serializer = CreateOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            cart = Cart.objects.prefetch_related('items__product').get(user=request.user)
        except Cart.DoesNotExist:
            return Response({'error': 'Cart is empty'}, status=status.HTTP_400_BAD_REQUEST)

        if not cart.items.exists():
            return Response({'error': 'Cart is empty'}, status=status.HTTP_400_BAD_REQUEST)

        subtotal = cart.subtotal

        # Extract coupon/discount/shipping from validated data
        coupon_code = serializer.validated_data.pop('coupon_code', '') or ''
        discount_amount = Decimal(str(serializer.validated_data.pop('discount_amount', 0) or 0))
        frontend_shipping = Decimal(str(serializer.validated_data.pop('shipping_cost', 0) or 0))

        # Use frontend-provided shipping cost; fallback to basic rule if not sent
        shipping_cost = frontend_shipping if frontend_shipping >= 0 else (
            Decimal('0') if subtotal >= 5000 else Decimal('250')
        )

        # Validate discount_amount doesn't exceed subtotal + shipping
        max_discount = subtotal + shipping_cost
        if discount_amount > max_discount:
            discount_amount = max_discount

        total = max(Decimal('0'), subtotal + shipping_cost - discount_amount)

        order = Order.objects.create(
            user=request.user,
            subtotal=subtotal,
            shipping_cost=shipping_cost,
            discount_amount=discount_amount,
            coupon_code=coupon_code,
            total=total,
            **serializer.validated_data,
        )

        for item in cart.items.all():
            OrderItem.objects.create(
                order=order,
                product=item.product,
                product_name=item.product.name,
                product_image=item.product.image or '',
                price=item.product.discount_price or item.product.price,
                quantity=item.quantity,
                size=item.size,
            )
            # Decrement stock
            item.product.stock = max(0, item.product.stock - item.quantity)
            item.product.save(update_fields=['stock'])

        cart.items.all().delete()

        # ── Conversion tracking ───────────────────────────────────────────────
        session_id = request.headers.get('X-Session-ID') or request.data.get('session_id')
        if session_id:
            from apps.analytics.models import VisitorSession
            VisitorSession.objects.filter(session_id=session_id, is_converted=False).update(
                is_converted=True,
                converted_order=order,
            )

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class OrderDetailView(generics.RetrieveUpdateAPIView):
    """
    GET   /api/orders/<id>/  — owner or admin
    PATCH /api/orders/<id>/  — admin only (status update)
    """
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff or getattr(user, 'role', '') == 'admin':
            return Order.objects.prefetch_related('items', 'returns').all()
        return Order.objects.prefetch_related('items', 'returns').filter(user=user)

    def update(self, request, *args, **kwargs):
        if not (request.user.is_staff or getattr(request.user, 'role', '') == 'admin'):
            return Response({'error': 'Admin only'}, status=status.HTTP_403_FORBIDDEN)
        return super().update(request, *args, **kwargs)


class RecentOrdersView(generics.ListAPIView):
    """GET /api/orders/recent/ — admin dashboard widget."""
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.prefetch_related('items', 'returns').order_by('-created_at')[:10]


class ReturnListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/orders/returns/ — admin sees all, customer sees own
    POST /api/orders/returns/ — customer submits a return request
    """
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['status', 'reason']
    search_fields = ['user__email', 'order__id']
    ordering = ['-created_at']

    def get_serializer_class(self):
        from .serializers import ReturnSerializer, ReturnCreateSerializer
        if self.request.method == 'POST':
            return ReturnCreateSerializer
        return ReturnSerializer

    def get_queryset(self):
        from .models import Return
        user = self.request.user
        if user.is_staff or getattr(user, 'role', '') == 'admin':
            return Return.objects.select_related('order', 'user').all()
        return Return.objects.select_related('order', 'user').filter(user=user)

    def perform_create(self, serializer):
        from .models import Return
        order = serializer.validated_data['order']
        # Ensure the order belongs to the requesting user (unless admin)
        user = self.request.user
        if not (user.is_staff or getattr(user, 'role', '') == 'admin'):
            if order.user != user:
                from rest_framework.exceptions import PermissionDenied
                raise PermissionDenied("You can only return your own orders.")
        serializer.save(user=user)


class ReturnDetailView(generics.RetrieveUpdateAPIView):
    """
    GET   /api/orders/returns/{id}/ — owner or admin
    PATCH /api/orders/returns/{id}/ — admin: update status, refund_amount, admin_note
    """
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        from .serializers import ReturnSerializer
        return ReturnSerializer

    def get_queryset(self):
        from .models import Return
        user = self.request.user
        if user.is_staff or getattr(user, 'role', '') == 'admin':
            return Return.objects.select_related('order', 'user').all()
        return Return.objects.select_related('order', 'user').filter(user=user)

    def update(self, request, *args, **kwargs):
        if not (request.user.is_staff or getattr(request.user, 'role', '') == 'admin'):
            return Response({'error': 'Admin only'}, status=status.HTTP_403_FORBIDDEN)
        return super().update(request, *args, **kwargs)
