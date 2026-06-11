from rest_framework import serializers
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    total_price = serializers.ReadOnlyField()

    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'product_name', 'product_image',
                  'price', 'quantity', 'size', 'total_price']


class OrderReturnSummarySerializer(serializers.ModelSerializer):
    """Minimal return info embedded in order response."""
    class Meta:
        from .models import Return
        model = Return
        fields = ['id', 'status', 'reason', 'admin_note', 'refund_amount', 'created_at']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    returns = OrderReturnSummarySerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'user_email', 'status', 'payment_method', 'payment_id', 'is_paid',
            'full_name', 'phone', 'address', 'city', 'pincode',
            'subtotal', 'shipping_cost', 'discount_amount', 'coupon_code', 'total',
            'items', 'returns', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'user_email', 'created_at', 'updated_at']


class CreateOrderSerializer(serializers.ModelSerializer):
    """Used for POST /api/orders/ from frontend checkout."""
    coupon_code = serializers.CharField(max_length=50, required=False, allow_blank=True, default='')
    discount_amount = serializers.DecimalField(max_digits=10, decimal_places=2, required=False, default=0)
    shipping_cost = serializers.DecimalField(max_digits=8, decimal_places=2, required=False, default=0)

    class Meta:
        model = Order
        fields = [
            'payment_method', 'payment_id',
            'full_name', 'phone', 'address', 'city', 'pincode',
            'coupon_code', 'discount_amount', 'shipping_cost',
        ]


class ReturnSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source='user.email', read_only=True)
    user_username = serializers.CharField(source='user.username', read_only=True)
    user_phone = serializers.CharField(source='user.phone', read_only=True)
    order_total = serializers.DecimalField(
        source='order.total', max_digits=10, decimal_places=2, read_only=True
    )

    class Meta:
        from .models import Return
        model = Return
        fields = [
            'id', 'order', 'user_email', 'user_username', 'user_phone', 'order_total',
            'reason', 'description', 'status', 'admin_note',
            'refund_amount', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'user_email', 'user_username', 'user_phone',
                            'order_total', 'created_at', 'updated_at']


class ReturnCreateSerializer(serializers.ModelSerializer):
    class Meta:
        from .models import Return
        model = Return
        fields = ['order', 'reason', 'description']
