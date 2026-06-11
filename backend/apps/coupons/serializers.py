from rest_framework import serializers
from .models import Coupon


class CouponSerializer(serializers.ModelSerializer):
    is_valid = serializers.ReadOnlyField()

    class Meta:
        model = Coupon
        fields = [
            'id', 'code', 'coupon_type', 'value', 'min_order_amount',
            'max_uses', 'used_count', 'is_active', 'is_public', 'expiry_date', 'is_valid', 'created_at',
        ]
        read_only_fields = ['id', 'used_count', 'created_at']


class ApplyCouponSerializer(serializers.Serializer):
    code = serializers.CharField()
    order_total = serializers.DecimalField(max_digits=10, decimal_places=2)
