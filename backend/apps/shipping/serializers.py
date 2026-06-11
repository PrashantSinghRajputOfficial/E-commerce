from rest_framework import serializers
from .models import ShippingMethod


class ShippingMethodSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShippingMethod
        fields = [
            'id', 'name', 'carrier', 'estimated_days_min',
            'estimated_days_max', 'cost', 'free_above', 'is_active',
        ]


class ShippingCostSerializer(serializers.Serializer):
    order_total = serializers.DecimalField(max_digits=10, decimal_places=2)
    shipping_method_id = serializers.IntegerField()
